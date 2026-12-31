package com.example.tiloo_app

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.os.Build
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.io.ByteArrayOutputStream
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

    private lateinit var profileRepository: ChildProfileRepositoryImpl
    private lateinit var deviceRepository: DeviceRepositoryImpl

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        val context = applicationContext
        profileRepository = ChildProfileRepositoryImpl(context)
        deviceRepository = DeviceRepositoryImpl(context, KeystoreHelper(context))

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
                            result.success(profiles.map { it.toMap() })
                        } catch (e: Exception) {
                            result.error("PROFILE_ERROR", e.message, null)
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
                                result.success(profile?.toMap())
                            } catch (e: Exception) {
                                result.error("PROFILE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "getActiveProfile" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val profile = profileRepository.getActiveProfile()
                            result.success(profile?.toMap())
                        } catch (e: Exception) {
                            result.error("PROFILE_ERROR", e.message, null)
                        }
                    }
                }

                "saveProfile" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val map = call.arguments as Map<*, *>
                            val profile = mapToEntity(map)
                            profileRepository.saveProfile(profile)
                            result.success(null)
                        } catch (e: Exception) {
                            result.error("PROFILE_ERROR", e.message, null)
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
                                result.success(null)
                            } catch (e: Exception) {
                                result.error("PROFILE_ERROR", e.message, null)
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
                                result.success(null)
                            } catch (e: Exception) {
                                result.error("PROFILE_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "hasAnyProfile" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val hasProfile = profileRepository.hasAnyProfile()
                            result.success(hasProfile)
                        } catch (e: Exception) {
                            result.error("PROFILE_ERROR", e.message, null)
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
                                result.success(token)
                            } catch (e: Exception) {
                                result.error("PAIRING_ERROR", e.message, null)
                            }
                        }
                    }
                }

                "getStoredDeviceToken" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val token = deviceRepository.getStoredDeviceToken()
                            result.success(token)
                        } catch (e: Exception) {
                            result.error("DEVICE_ERROR", e.message, null)
                        }
                    }
                }

                "hasDeviceToken" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val has = deviceRepository.hasDeviceToken()
                            result.success(has)
                        } catch (e: Exception) {
                            result.error("DEVICE_ERROR", e.message, null)
                        }
                    }
                }

                "clearDeviceAssociation" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            deviceRepository.clearDeviceAssociation()
                            result.success(null)
                        } catch (e: Exception) {
                            result.error("DEVICE_ERROR", e.message, null)
                        }
                    }
                }

                "getCurrentDevice" -> {
                    CoroutineScope(Job() + Dispatchers.IO).launch {
                        try {
                            val device = deviceRepository.getCurrentDevice()
                            result.success(device?.toMap())
                        } catch (e: Exception) {
                            result.error("DEVICE_ERROR", e.message, null)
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
                                result.success(null)
                            } catch (e: Exception) {
                                result.error("DEVICE_ERROR", e.message, null)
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
                                result.success(links.map { it.toMap() })
                            } catch (e: Exception) {
                                result.error("DEVICE_ERROR", e.message, null)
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
