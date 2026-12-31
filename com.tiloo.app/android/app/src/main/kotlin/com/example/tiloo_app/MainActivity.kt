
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

class MainActivity : FlutterActivity() {

    private val channelName = "com.tiloo.app/launcher"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            channelName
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
}
