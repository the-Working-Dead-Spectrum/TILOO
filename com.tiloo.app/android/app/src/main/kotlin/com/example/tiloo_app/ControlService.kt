package com.example.tiloo_app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.provider.Settings
import android.telecom.TelecomManager
import android.util.Log
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import com.example.tiloo_app.database.ChildProfileRepositoryImpl
import com.example.tiloo_app.database.DeviceRepositoryImpl
import com.example.tiloo_app.keystore.KeystoreHelper
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

/**
 * Keeps the parental rules applied while the child is in another app: synchronises
 * regularly and covers the screen when the device is locked or the time is up.
 * The phone stays reachable so the child can always call.
 */
class ControlService : Service() {

    companion object {
        private const val CHANNEL_ID = "tiloo_control"
        private const val NOTIFICATION_ID = 1
        private const val SYNC_MILLIS = 15_000L
        private const val WATCH_MILLIS = 1_000L
        private val PHONE_PACKAGES = setOf(
            "com.android.phone",
            "com.android.server.telecom",
            "com.android.incallui",
            "com.android.emergency",
        )

        fun start(context: Context) {
            val intent = Intent(context, ControlService::class.java)
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    context.startForegroundService(intent)
                } else {
                    context.startService(intent)
                }
            } catch (e: Exception) {
                Log.e("TILOO_CONTROL", "Cannot start the control service", e)
            }
        }
    }

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private var overlay: View? = null
    private var overlayReason = ""
    private var reason = ""
    private var foreground: String? = null
    private var lastEventQuery = 0L

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int = START_STICKY

    override fun onCreate() {
        super.onCreate()
        showNotification()

        val devices = DeviceRepositoryImpl(applicationContext, KeystoreHelper(applicationContext))
        val control = DeviceControl(
            applicationContext,
            devices,
            ChildProfileRepositoryImpl(applicationContext),
            BuildConfig.API_BASE_URL,
        )

        scope.launch(Dispatchers.IO) {
            while (isActive) {
                try {
                    val status = control.tick()
                    launch(Dispatchers.Main) {
                        if (status["paired"] == true) {
                            reason = status["reason"] as String
                        } else {
                            reason = ""
                            stopSelf()
                        }
                    }
                } catch (e: Exception) {
                    Log.w("TILOO_CONTROL", "Tick failed: ${e.message}")
                }
                delay(SYNC_MILLIS)
            }
        }

        scope.launch {
            while (isActive) {
                updateOverlay()
                delay(WATCH_MILLIS)
            }
        }
    }

    override fun onDestroy() {
        scope.cancel()
        hideOverlay()
        super.onDestroy()
    }

    private fun showNotification() {
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getSystemService(NotificationManager::class.java).createNotificationChannel(
                NotificationChannel(CHANNEL_ID, "Contrôle parental", NotificationManager.IMPORTANCE_LOW)
            )
            Notification.Builder(this, CHANNEL_ID)
        } else {
            @Suppress("DEPRECATION")
            Notification.Builder(this)
        }
        val notification = builder
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setContentTitle("TILOO est actif")
            .setContentText("Les règles de tes parents sont appliquées.")
            .setOngoing(true)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    /** Package currently on screen, from the usage events since the last call. */
    private fun foregroundPackage(): String? {
        val manager = getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val now = System.currentTimeMillis()
        val from = if (lastEventQuery == 0L) now - 3_600_000L else lastEventQuery - WATCH_MILLIS
        val events = manager.queryEvents(from, now)
        val event = UsageEvents.Event()
        while (events.hasNextEvent()) {
            events.getNextEvent(event)
            @Suppress("DEPRECATION")
            if (event.eventType == UsageEvents.Event.MOVE_TO_FOREGROUND) foreground = event.packageName
        }
        lastEventQuery = now
        return foreground
    }

    /** TILOO draws its own block screen; the phone must stay usable. */
    private fun isExempt(name: String?): Boolean {
        if (name == null) return false
        val dialer = (getSystemService(Context.TELECOM_SERVICE) as TelecomManager).defaultDialerPackage
        return name == packageName || name == dialer || name in PHONE_PACKAGES
    }

    private fun updateOverlay() {
        val current = foregroundPackage()
        if (reason.isEmpty() || isExempt(current) || !Settings.canDrawOverlays(this)) {
            hideOverlay()
        } else if (overlay == null || overlayReason != reason) {
            hideOverlay()
            showOverlay()
        }
    }

    private fun showOverlay() {
        val (title, message) = if (reason == "LOCKED") {
            "Appareil verrouillé" to "Demande à tes parents de le réactiver."
        } else {
            "C’est fini pour aujourd’hui" to "Ton temps d’écran est écoulé."
        }
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.WHITE)
            setPadding(64, 64, 64, 64)
            addView(label(title, 24f))
            addView(label(message, 16f))
            addView(Button(context).apply {
                text = "Téléphoner"
                setOnClickListener {
                    startActivity(
                        Intent(Intent.ACTION_DIAL, Uri.parse("tel:"))
                            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    )
                }
            })
        }
        val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.OPAQUE,
        )
        (getSystemService(Context.WINDOW_SERVICE) as WindowManager).addView(layout, params)
        overlay = layout
        overlayReason = reason
    }

    private fun label(value: String, size: Float) = TextView(this).apply {
        text = value
        textSize = size
        gravity = Gravity.CENTER
        setTextColor(Color.BLACK)
        setPadding(0, 0, 0, 32)
    }

    private fun hideOverlay() {
        overlay?.let { (getSystemService(Context.WINDOW_SERVICE) as WindowManager).removeView(it) }
        overlay = null
    }
}
