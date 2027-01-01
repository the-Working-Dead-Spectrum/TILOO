package com.example.tiloo_app

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONArray
import org.json.JSONObject
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import com.example.tiloo_app.database.ChildProfileRepositoryImpl
import com.example.tiloo_app.database.ChildProfileEntity
import com.example.tiloo_app.database.DeviceEntity
import com.example.tiloo_app.database.DeviceProfileEntity
import com.example.tiloo_app.database.DeviceRepositoryImpl
import com.example.tiloo_app.database.TilooDatabase
import com.example.tiloo_app.keystore.KeystoreHelper
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

class MainActivity : FlutterActivity() {

    private val launcherChannelName = "com.tiloo.app/launcher"
    private val profileChannelName = "com.tiloo.app/profile"
    private val deviceChannelName = "com.tiloo.app/device"
    private val baseUrl = BuildConfig.API_BASE_URL

    private lateinit var profileRepository: ChildProfileRepositoryImpl
    private lateinit var deviceRepository: DeviceRepositoryImpl

    private val mainHandler = Handler(Looper.getMainLooper())

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        val context = applicationContext
        profileRepository = ChildProfileRepositoryImpl(context)
        deviceRepository = DeviceRepositoryImpl(context, KeystoreHelper(context))

        // === Canal contrôle parental ===
        val control = DeviceControl(context, deviceRepository, profileRepository, baseUrl)
        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            "com.tiloo.app/control"
        ).setMethodCallHandler { call, result ->
            when (call.method) {
                "tick" -> CoroutineScope(Job() + Dispatchers.IO).launch {
                    try {
                        val status = control.tick(forUi = true)
                        mainHandler.post {
                            if (status["paired"] == true) ControlService.start(context)
                            result.success(status)
                        }
                    } catch (e: Exception) {
                        Log.e("TILOO_CONTROL", "Tick failed", e)
                        mainHandler.post { result.error("CONTROL_ERROR", e.message, null) }
                    }
                }
                "chooseAvatar" -> {
                    val childId = call.argument<String>("childId")
                    val avatar = call.argument<String>("avatar")
                    if (childId.isNullOrBlank() || avatar.isNullOrBlank()) {
                        result.error("INVALID_ARGS", "childId et avatar requis.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                control.chooseAvatar(childId, avatar)
                                mainHandler.post { result.success(null) }
                            } catch (e: Exception) {
                                mainHandler.post { result.error("CONTROL_ERROR", e.message, null) }
                            }
                        }
                    }
                }
                "openUsageSettings" -> {
                    startActivity(Intent(android.provider.Settings.ACTION_USAGE_ACCESS_SETTINGS))
                    result.success(null)
                }
                "openOverlaySettings" -> {
                    startActivity(
                        Intent(
                            android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                            android.net.Uri.parse("package:$packageName")
                        )
                    )
                    result.success(null)
                }
                "openDialer" -> {
                    startActivity(Intent(Intent.ACTION_DIAL))
                    result.success(null)
                }
                else -> result.notImplemented()
            }
        }

        // === Canal launcher (applications) ===
        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            launcherChannelName
        ).setMethodCallHandler { call, result ->

            when (call.method) {
                "getLaunchableApps" -> {
                    try {
                        result.success(getLaunchableApps())
                    } catch (exception: Exception) {
                        result.error(
                            "APP_DISCOVERY_ERROR",
                            exception.message,
                            null
                        )
                    }
                }

                "launchApp" -> {
                    val packageName = call.argument<String>("packageName")

                    if (packageName.isNullOrBlank()) {
                        result.error(
                            "INVALID_PACKAGE",
                            "Identifiant de package manquant.",
                            null
                        )
                    } else {
                        launchApp(packageName, result)
                    }
                }

                else -> result.notImplemented()
            }
        }

        // === Canal profils (Room) ===
        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            profileChannelName
        ).setMethodCallHandler { call, result ->

            when (call.method) {
                "getAllProfiles" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val profiles = profileRepository.getAllProfiles()
                            mainHandler.post {
                                result.success(profiles.map { it.toMap() })
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("PROFILE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "getProfileById" -> {
                    val id = call.argument<String>("id")
                    if (id.isNullOrBlank()) {
                        result.error("INVALID_ID", "ID de profil manquant.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                val profile = profileRepository.getProfileById(id)
                                mainHandler.post {
                                    result.success(profile?.toMap())
                                }
                            } catch (e: Exception) {
                                mainHandler.post {
                                    result.error("PROFILE_ERROR", e.message, null)
                                }
                            }
                        }
                    }
                }

                "getActiveProfile" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val profile = profileRepository.getActiveProfile()
                            mainHandler.post {
                                result.success(profile?.toMap())
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("PROFILE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "saveProfile" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val map = call.arguments as Map<*, *>
                            val profile = mapToEntity(map)
                            profileRepository.saveProfile(profile)
                            mainHandler.post {
                                result.success(null)
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("PROFILE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "deleteProfile" -> {
                    val id = call.argument<String>("id")
                    if (id.isNullOrBlank()) {
                        result.error("INVALID_ID", "ID de profil manquant.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                profileRepository.deleteProfile(id)
                                mainHandler.post {
                                    result.success(null)
                                }
                            } catch (e: Exception) {
                                mainHandler.post {
                                    result.error("PROFILE_ERROR", e.message, null)
                                }
                            }
                        }
                    }
                }

                "setActiveProfile" -> {
                    val id = call.argument<String>("id")
                    if (id.isNullOrBlank()) {
                        result.error("INVALID_ID", "ID de profil manquant.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                profileRepository.setActiveProfile(id)
                                mainHandler.post {
                                    result.success(null)
                                }
                            } catch (e: Exception) {
                                mainHandler.post {
                                    result.error("PROFILE_ERROR", e.message, null)
                                }
                            }
                        }
                    }
                }

                "hasAnyProfile" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val hasProfile = profileRepository.hasAnyProfile()
                            mainHandler.post {
                                result.success(hasProfile)
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("PROFILE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                else -> result.notImplemented()
            }
        }

        // === Canal device (association, keystore, sync) ===
        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            deviceChannelName
        ).setMethodCallHandler { call, result ->

            when (call.method) {
                "validatePairingCode" -> {
                    val code = call.argument<String>("code")
                    if (code.isNullOrBlank()) {
                        result.error("INVALID_CODE", "Code d'association manquant.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                val token = deviceRepository.validatePairingCode(code)
                                mainHandler.post {
                                    result.success(token)
                                }
                            } catch (e: Exception) {
                                mainHandler.post {
                                    result.error("PAIRING_ERROR", e.message, null)
                                }
                            }
                        }
                    }
                }

                "getStoredDeviceToken" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val token = deviceRepository.getStoredDeviceToken()
                            mainHandler.post {
                                result.success(token)
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("DEVICE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "hasDeviceToken" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val has = deviceRepository.hasDeviceToken()
                            mainHandler.post {
                                result.success(has)
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("DEVICE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "clearDeviceAssociation" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            deviceRepository.clearDeviceAssociation()
                            mainHandler.post {
                                result.success(null)
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("DEVICE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "getCurrentDevice" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val device = deviceRepository.getCurrentDevice()
                            mainHandler.post {
                                result.success(device?.toMap())
                            }
                        } catch (e: Exception) {
                            mainHandler.post {
                                result.error("DEVICE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "linkProfileToDevice" -> {
                    val deviceId = call.argument<String>("deviceId")
                    val childId = call.argument<String>("childId")
                    val isActive = call.argument<Boolean>("isActive") ?: false
                    if (deviceId.isNullOrBlank() || childId.isNullOrBlank()) {
                        result.error("INVALID_ARGS", "deviceId et childId requis.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                deviceRepository.linkProfileToDevice(deviceId, childId, isActive)
                                mainHandler.post {
                                    result.success(null)
                                }
                            } catch (e: Exception) {
                                mainHandler.post {
                                    result.error("DEVICE_ERROR", e.message, null)
                                }
                            }
                        }
                    }
                }

                "getLinkedProfiles" -> {
                    val deviceId = call.argument<String>("deviceId")
                    if (deviceId.isNullOrBlank()) {
                        result.error("INVALID_ARGS", "deviceId requis.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                val links = deviceRepository.getLinkedProfiles(deviceId)
                                mainHandler.post {
                                    result.success(links.map { it.toMap() })
                                }
                            } catch (e: Exception) {
                                mainHandler.post {
                                    result.error("DEVICE_ERROR", e.message, null)
                                }
                            }
                        }
                    }
                }

                "syncProfiles" -> {
                    val deviceId = call.argument<String>("deviceId")
                    if (deviceId.isNullOrBlank()) {
                        result.error("INVALID_ARGS", "deviceId requis.", null)
                    } else {
                        CoroutineScope(Job() + Dispatchers.IO).launch {
                            try {
                                val token = deviceRepository.getStoredDeviceToken()
                                if (token.isNullOrBlank()) {
                                    mainHandler.post {
                                        result.error("NO_DEVICE_TOKEN", "Aucun device token stocké.", null)
                                    }
                                    return@launch
                                }

                                val url = URL("$baseUrl/api/v1/devices/$deviceId/profiles")
                                val connection = url.openConnection() as HttpURLConnection
                                connection.requestMethod = "GET"
                                connection.setRequestProperty("X-Device-Token", token)
                                connection.connectTimeout = 15000
                                connection.readTimeout = 15000

                                val responseCode = connection.responseCode
                                val body = connection.inputStream.bufferedReader().use { it.readText() }

                                if (responseCode !in 200..299) {
                                    Log.e(
                                        "TILOO_SYNC",
                                        "Sync profiles HTTP $responseCode: $body"
                                    )
                                    mainHandler.post {
                                        result.error("SYNC_ERROR", "Échec sync profils (HTTP $responseCode)", null)
                                    }
                                    return@launch
                                }

                                val jsonArray = JSONArray(body)
                                val profiles = mutableListOf<Map<String, Any?>>()
                                for (i in 0 until jsonArray.length()) {
                                    val obj = jsonArray.getJSONObject(i)
                                    profiles.add(mapOf(
                                        "id" to obj.getString("id"),
                                        "nickname" to obj.getString("pseudonym"),
                                        "ageGroupIndex" to when (obj.getString("ageBand")) {
                                            "3-5" -> 0
                                            "6-9" -> 1
                                            "10-13" -> 2
                                            else -> 1
                                        },
                                        "avatarId" to obj.optString("avatar", "otter"),
                                        "languageCode" to obj.optString("language", "fr"),
                                        "isActive" to (if (obj.getBoolean("isActive")) 1 else 0),
                                        "createdAt" to obj.optString("createdAt"),
                                        "updatedAt" to obj.optString("updatedAt"),
                                    ))
                                }

                                // Insère chaque profil dans Room
                                for (profileMap in profiles) {
                                    profileRepository.saveProfile(mapToEntity(profileMap))
                                }

                                mainHandler.post {
                                    result.success(profiles)
                                }
                            } catch (e: Exception) {
                                Log.e("TILOO_SYNC", "Sync profiles exception: ${e.message}", e)
                                mainHandler.post {
                                    result.error("SYNC_ERROR", e.message, null)
                                }
                            }
                        }
                    }
                }

                else -> result.notImplemented()
            }
        }
    }

    private fun getLaunchableApps(): List<Map<String, Any>> {
        val intent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }

        val packageManager = packageManager

        val activities = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            packageManager.queryIntentActivities(
                intent,
                android.content.pm.PackageManager.ResolveInfoFlags.of(0)
            )
        } else {
            @Suppress("DEPRECATION")
            packageManager.queryIntentActivities(intent, 0)
        }

        return activities
            .filter { it.activityInfo.packageName != applicationContext.packageName }
            .mapNotNull { resolveInfo ->
                try {
                    val appInfo = resolveInfo.activityInfo.applicationInfo
                    val packageName = resolveInfo.activityInfo.packageName
                    val launchIntent =
                        packageManager.getLaunchIntentForPackage(packageName)

                    if (launchIntent == null) {
                        return@mapNotNull null
                    }

                    mapOf(
                        "name" to resolveInfo.loadLabel(packageManager).toString(),
                        "packageName" to packageName,
                        "icon" to drawableToBytes(
                            resolveInfo.loadIcon(packageManager)
                        )
                    )
                } catch (exception: Exception) {
                    null
                }
            }
            .distinctBy { it["packageName"] }
            .sortedBy { (it["name"] as String).lowercase() }
    }

    private fun drawableToBytes(drawable: Drawable): ByteArray {
        val width = if (drawable.intrinsicWidth > 0) {
            drawable.intrinsicWidth
        } else {
            96
        }

        val height = if (drawable.intrinsicHeight > 0) {
            drawable.intrinsicHeight
        } else {
            96
        }

        val bitmap = Bitmap.createBitmap(
            width.coerceAtMost(256),
            height.coerceAtMost(256),
            Bitmap.Config.ARGB_8888
        )

        val canvas = Canvas(bitmap)
        drawable.setBounds(0, 0, canvas.width, canvas.height)
        drawable.draw(canvas)

        val output = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, output)

        bitmap.recycle()

        return output.toByteArray()
    }

    private fun launchApp(
        packageName: String,
        result: MethodChannel.Result
    ) {
        try {
            val launchIntent =
                packageManager.getLaunchIntentForPackage(packageName)

            if (launchIntent == null) {
                result.error(
                    "APP_NOT_LAUNCHABLE",
                    "Cette application ne possède pas d'activité lançable.",
                    null
                )
                return
            }

            startActivity(launchIntent)
            result.success(true)

        } catch (exception: Exception) {
            result.error(
                "APP_LAUNCH_ERROR",
                exception.message,
                null
            )
        }
    }

    private fun mapToEntity(map: Map<*, *>): ChildProfileEntity {
        return ChildProfileEntity(
            id = map["id"] as String,
            nickname = map["nickname"] as String,
            ageGroupIndex = (map["ageGroupIndex"] as Int?) ?: 0,
            avatarId = map["avatarId"] as String,
            languageCode = (map["languageCode"] as String?) ?: "fr",
            isActive = (map["isActive"] as Int?) == 1,
            createdAt = map["createdAt"] as String?,
            updatedAt = map["updatedAt"] as String?,
        )
    }
}

private fun ChildProfileEntity.toMap(): Map<String, Any?> {
    return mapOf(
        "id" to id,
        "nickname" to nickname,
        "ageGroupIndex" to ageGroupIndex,
        "avatarId" to avatarId,
        "languageCode" to languageCode,
        "isActive" to (if (isActive) 1 else 0),
        "createdAt" to createdAt,
        "updatedAt" to updatedAt,
    )
}

private fun DeviceEntity.toMap(): Map<String, Any?> {
    return mapOf(
        "id" to id,
        "familyId" to familyId,
        "name" to name,
        "deviceToken" to deviceToken,
        "isActive" to (if (isActive) 1 else 0),
        "lastSyncAt" to lastSyncAt,
        "createdAt" to createdAt,
        "updatedAt" to updatedAt,
    )
}

private fun DeviceProfileEntity.toMap(): Map<String, Any?> {
    return mapOf(
        "deviceId" to deviceId,
        "childId" to childId,
        "isActive" to (if (isActive) 1 else 0),
        "createdAt" to createdAt,
    )
}
