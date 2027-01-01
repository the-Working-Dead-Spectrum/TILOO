package com.example.tiloo_app

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.os.Process
import android.provider.Settings
import android.util.Log
import com.example.tiloo_app.database.ChildProfileEntity
import com.example.tiloo_app.database.ChildProfileRepositoryImpl
import com.example.tiloo_app.database.DeviceRepositoryImpl
import java.net.HttpURLConnection
import java.net.URL
import java.time.LocalDate
import java.time.ZoneOffset
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONObject

/** One "tick": fetch the parent's rules, measure screen time, report it, say whether to block. */
class DeviceControl(
    private val context: Context,
    private val devices: DeviceRepositoryImpl,
    private val profiles: ChildProfileRepositoryImpl,
    private val baseUrl: String,
) {
    private val prefs = context.getSharedPreferences("tiloo_control", Context.MODE_PRIVATE)
    // Kept apart from "tiloo_control", which is cleared every day.
    private val pendingAvatars = context.getSharedPreferences("tiloo_avatars", Context.MODE_PRIVATE)

    private companion object {
        // Shared by the activity and the service: one tick at a time.
        val mutex = Mutex()
        // Set when profiles changed and the Flutter UI has not been told yet.
        var uiRefreshPending = false
    }

    /** [forUi] is true when Flutter asks: only then is a profile change consumed. */
    suspend fun tick(forUi: Boolean = false): Map<String, Any> = mutex.withLock {
        val result = runTick()
        if (result["profilesChanged"] == true) uiRefreshPending = true
        val changed = forUi && uiRefreshPending
        if (changed) uiRefreshPending = false
        result + ("profilesChanged" to changed)
    }

    /** Stores the child's pet on the tablet; the next tick sends it to the server. */
    suspend fun chooseAvatar(childId: String, avatar: String) = mutex.withLock {
        val profile = profiles.getProfileById(childId) ?: return@withLock
        pendingAvatars.edit().putString(childId, avatar).apply()
        profiles.saveProfile(profile.copy(avatarId = avatar))
    }

    private fun sendPendingAvatars(token: String) {
        for ((childId, avatar) in pendingAvatars.all) {
            val body = JSONObject().put("avatar", avatar as String).toString()
            val (code, _) = request("PUT", "/api/v1/device/children/$childId/avatar", token, body)
            // 400 and 404 will never succeed: drop them too.
            if (code in 200..299 || code == 400 || code == 404) {
                pendingAvatars.edit().remove(childId).apply()
            }
        }
    }

    private suspend fun runTick(): Map<String, Any> {
        val token = devices.getStoredDeviceToken()
        if (token.isNullOrBlank() || devices.getCurrentDevice()?.isActive != true) {
            return status(paired = false)
        }

        var changed = false
        try {
            sendPendingAvatars(token)
        } catch (e: Exception) {
            Log.w("TILOO_SYNC", "Avatar upload failed: ${e.message}")
        }
        try {
            val (code, body) = request("GET", "/api/v1/device/sync", token, null)
            if (code == 401) {
                // The parent removed this device.
                devices.clearDeviceAssociation()
                profiles.getAllProfiles().forEach { profiles.deleteProfile(it.id) }
                prefs.edit().clear().apply()
                pendingAvatars.edit().clear().apply()
                return status(paired = false, changed = true)
            }
            if (code in 200..299) {
                changed = applyProfiles(JSONObject(body))
                prefs.edit().putString("rules", body).apply()
            } else {
                Log.w("TILOO_SYNC", "Sync HTTP $code: $body")
            }
        } catch (e: Exception) {
            // Offline: the last known rules still apply.
            Log.w("TILOO_SYNC", "Sync failed: ${e.message}")
        }

        if (!hasUsageAccess()) return status(true, changed, needsPermission = true)

        val rules = JSONObject(prefs.getString("rules", null) ?: "{}")
        val child = profiles.getActiveProfile()
        val today = LocalDate.now(ZoneOffset.UTC).toString()
        val used = countUsage(today, child?.id)

        if (child != null) {
            try {
                val payload = JSONObject()
                    .put("childId", child.id)
                    .put("date", today)
                    .put("minutes", (used / 60).toInt())
                request("POST", "/api/v1/device/usage", token, payload.toString())
            } catch (e: Exception) {
                Log.w("TILOO_SYNC", "Usage upload failed: ${e.message}")
            }
        }

        var reason = if (rules.optBoolean("locked")) "LOCKED" else ""
        val list = rules.optJSONArray("profiles")
        if (reason.isEmpty() && child != null && list != null) {
            for (i in 0 until list.length()) {
                val rule = list.getJSONObject(i)
                if (rule.getString("id") != child.id) continue
                val allowed = rule.getInt("dailyLimitMinutes") + rule.optInt("grantedMinutes")
                val total = used / 60 + rule.optInt("usedElsewhereMinutes")
                if (total >= allowed) reason = "TIME_UP"
            }
        }
        return status(true, changed, reason = reason)
    }

    /** Mirrors the server list, unlinked children included. The local active choice is kept. */
    private suspend fun applyProfiles(rules: JSONObject): Boolean {
        val array = rules.getJSONArray("profiles")
        val before = profiles.getAllProfiles()
        val activeId = before.firstOrNull { it.isActive }?.id
        val remote = (0 until array.length()).map { array.getJSONObject(it) }
        val ids = remote.map { it.getString("id") }
        val keptActive = if (activeId in ids) activeId else ids.firstOrNull()

        val after = remote.map { p ->
            val old = before.firstOrNull { it.id == p.getString("id") }
            ChildProfileEntity(
                id = p.getString("id"),
                nickname = p.getString("pseudonym"),
                ageGroupIndex = when (p.getString("ageBand")) { "3-5" -> 0; "10-13" -> 2; else -> 1 },
                // A choice not yet sent wins over the server. Empty: not chosen yet.
                avatarId = pendingAvatars.getString(p.getString("id"), null)
                    ?: if (p.isNull("avatar")) "" else p.getString("avatar"),
                languageCode = p.optString("language", "fr"),
                isActive = p.getString("id") == keptActive,
                createdAt = old?.createdAt,
                updatedAt = old?.updatedAt,
            )
        }
        val removed = before.filter { it.id !in ids }
        removed.forEach { profiles.deleteProfile(it.id) }
        // Only write what differs: replacing a row cascades to its device links.
        val updated = after.filter { it !in before }
        updated.forEach { profiles.saveProfile(it) }
        return removed.isNotEmpty() || updated.isNotEmpty()
    }

    /** Adds the screen time elapsed since the last tick to the active child. Returns seconds. */
    private fun countUsage(today: String, childId: String?): Long {
        if (prefs.getString("day", null) != today) {
            val rules = prefs.getString("rules", null)
            val since = prefs.getLong("trackingSince", 0L)
            prefs.edit().clear()
                .putString("rules", rules)
                .putString("day", today)
                .putLong("trackingSince", since)
                .apply()
        }
        if (childId == null) {
            prefs.edit().remove("trackingSince").remove("lastTotal").apply()
            return 0L
        }
        // Nothing used before a child was first seen on this device is charged to them.
        var since = prefs.getLong("trackingSince", 0L)
        if (since == 0L) {
            since = System.currentTimeMillis()
            prefs.edit().putLong("trackingSince", since).remove("lastTotal").apply()
        }
        val total = foregroundSeconds(since)
        val delta = maxOf(0L, total - prefs.getLong("lastTotal", 0L))
        val edit = prefs.edit().putLong("lastTotal", total)
        val used = prefs.getLong("used_$childId", 0L) + delta
        edit.putLong("used_$childId", used)
        edit.apply()
        return used
    }

    /** Time spent today (UTC), from [since] on, in apps other than TILOO. */
    private fun foregroundSeconds(since: Long): Long {
        val manager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val start = LocalDate.now(ZoneOffset.UTC).atStartOfDay().toInstant(ZoneOffset.UTC).toEpochMilli()
        val now = System.currentTimeMillis()
        val from = maxOf(start, since)
        val events = manager.queryEvents(start, now)
        val event = UsageEvents.Event()
        val open = mutableMapOf<String, Long>()
        var total = 0L
        while (events.hasNextEvent()) {
            events.getNextEvent(event)
            if (event.packageName == context.packageName) continue
            val key = "${event.packageName}/${event.className}"
            @Suppress("DEPRECATION")
            when (event.eventType) {
                UsageEvents.Event.MOVE_TO_FOREGROUND -> open[key] = event.timeStamp
                UsageEvents.Event.MOVE_TO_BACKGROUND -> open.remove(key)?.let {
                    total += maxOf(0L, event.timeStamp - maxOf(it, from))
                }
            }
        }
        open.values.forEach { total += maxOf(0L, now - maxOf(it, from)) }
        return total / 1000
    }

    fun hasUsageAccess(): Boolean {
        val ops = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        @Suppress("DEPRECATION")
        val mode = ops.checkOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.packageName
        )
        return mode == AppOpsManager.MODE_ALLOWED
    }

    private fun request(method: String, path: String, token: String, body: String?): Pair<Int, String> {
        val connection = URL("$baseUrl$path").openConnection() as HttpURLConnection
        try {
            connection.requestMethod = method
            connection.connectTimeout = 10000
            connection.readTimeout = 10000
            connection.setRequestProperty("X-Device-Token", token)
            if (body != null) {
                connection.doOutput = true
                connection.setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            }
            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            return code to (stream?.bufferedReader()?.use { it.readText() } ?: "")
        } finally {
            connection.disconnect()
        }
    }

    private fun status(
        paired: Boolean,
        changed: Boolean = false,
        needsPermission: Boolean = false,
        reason: String = "",
    ): Map<String, Any> = mapOf(
        "paired" to paired,
        "profilesChanged" to changed,
        "needsPermission" to needsPermission,
        "needsOverlay" to (paired && !Settings.canDrawOverlays(context)),
        "reason" to reason,
    )
}
