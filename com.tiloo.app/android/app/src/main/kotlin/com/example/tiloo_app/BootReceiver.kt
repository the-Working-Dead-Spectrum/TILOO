package com.example.tiloo_app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.example.tiloo_app.keystore.KeystoreHelper

/** Restarts the parental control after a reboot, if the device is paired. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        if (KeystoreHelper(context).hasDeviceToken()) ControlService.start(context)
    }
}
