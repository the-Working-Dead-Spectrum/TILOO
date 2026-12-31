
package com.example.tiloo_app.database

import android.content.Context
import com.example.tiloo_app.keystore.KeystoreHelper
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

class DeviceRepositoryImpl(
    private val context: Context,
    private val keystore: KeystoreHelper
) {

    private val database = TilooDatabase.getDatabase(context)
    private val deviceDao = database.deviceDao()
    private val deviceProfileDao = database.deviceProfileDao()

    // À configurer selon l'environnement de déploiement.
    private val baseUrl = "https://api.tiloo.app"

    suspend fun validatePairingCode(code: String): String? =
        withContext(Dispatchers.IO) {
            var connection: HttpURLConnection? = null

            try {
                connection = URL("$baseUrl/api/v1/pairing/validate")
                    .openConnection() as HttpURLConnection

                connection.requestMethod = "POST"
                connection.doOutput = true
                connection.setRequestProperty(
                    "Content-Type",
                    "application/json; charset=UTF-8"
                )
                connection.connectTimeout = 15000
                connection.readTimeout = 15000

                val body = JSONObject()
                    .put("code", code)
                    .toString()

                connection.outputStream.use { output ->
                    output.write(body.toByteArray(Charsets.UTF_8))
                }

                val responseCode = connection.responseCode

                val responseBody = (
                    if (responseCode in 200..299) {
                        connection.inputStream
                    } else {
                        connection.errorStream
                    }
                )?.bufferedReader()?.use { it.readText() }
                    ?: return@withContext null

                if (responseCode !in 200..299) {
                    return@withContext null
                }

                val json = JSONObject(responseBody)

                val deviceToken = json.optString("deviceToken")
                    .takeIf { it.isNotBlank() }

                val deviceId = json.optString("deviceId")
                    .takeIf { it.isNotBlank() }

                if (deviceToken == null || deviceId == null) {
                    return@withContext null
                }

                val familyId = json.optString("familyId")
                val deviceName = json.optString("name")
                    .ifBlank { "Mon appareil" }

                val now = java.time.Instant.now().toString()

                val device = DeviceEntity(
                    id = deviceId,
                    familyId = familyId,
                    name = deviceName,
                    deviceToken = deviceToken,
                    isActive = true,
                    lastSyncAt = now,
                    createdAt = now,
                    updatedAt = now
                )

                // Stockage sécurisé du token.
                keystore.storeDeviceToken(deviceToken)

                // Enregistrement local de l'appareil.
                deviceDao.insert(device)

                deviceToken

            } catch (e: Exception) {
                null
            } finally {
                connection?.disconnect()
            }
        }

    suspend fun getStoredDeviceToken(): String? {
        return keystore.getDeviceToken()
    }

    suspend fun hasDeviceToken(): Boolean {
        return keystore.hasDeviceToken()
    }

    suspend fun clearDeviceAssociation() {
        val device = deviceDao.getCurrentDevice()

        if (device != null) {
            deviceProfileDao.deactivateAllProfilesForDevice(device.id)
            deviceDao.deactivateDevice(device.id)
        }

        keystore.clearDeviceToken()
    }

    suspend fun getCurrentDevice(): DeviceEntity? {
        return deviceDao.getCurrentDevice()
    }

    suspend fun linkProfileToDevice(
        deviceId: String,
        childId: String,
        isActive: Boolean
    ) {
        deviceProfileDao.insert(
            DeviceProfileEntity(
                deviceId = deviceId,
                childId = childId,
                isActive = isActive,
                createdAt = java.time.Instant.now().toString()
            )
        )
    }

    suspend fun getLinkedProfiles(
        deviceId: String
    ): List<DeviceProfileEntity> {
        return deviceProfileDao.getProfilesForDevice(deviceId)
    }
}
