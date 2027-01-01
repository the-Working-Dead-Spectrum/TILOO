
package com.example.tiloo_app.database

import android.content.Context
import android.os.Build
import android.util.Log
import com.example.tiloo_app.BuildConfig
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

    // Défini à la compilation (voir app/build.gradle.kts).
    private val baseUrl = BuildConfig.API_BASE_URL

    suspend fun validatePairingCode(code: String): String =
        withContext(Dispatchers.IO) {
            var connection: HttpURLConnection? = null

            try {
                connection = URL("$baseUrl/api/v1/devices/pair")
                    .openConnection() as HttpURLConnection

                connection.requestMethod = "POST"
                connection.doOutput = true
                connection.setRequestProperty(
                    "Content-Type",
                    "application/json; charset=UTF-8"
                )
                connection.connectTimeout = 15000
                connection.readTimeout = 15000

                // Le serveur attend "code" et "name" (recommandations-tiloo.md §3.1)
                val modelName = deviceModelName()
                val body = JSONObject()
                    .put("code", code)
                    .put("name", modelName)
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

                if (responseBody.isNullOrBlank()) {
                    Log.e("TILOO_PAIRING", "Pairing HTTP $responseCode: empty body")
                    throw PairingException(
                        "Erreur serveur (code $responseCode), réponse vide."
                    )
                }

                if (responseCode !in 200..299) {
                    Log.e(
                        "TILOO_PAIRING",
                        "Pairing HTTP $responseCode: $responseBody"
                    )
                    throw PairingException(
                        "Échec d'association (HTTP $responseCode): $responseBody"
                    )
                }

                val json = JSONObject(responseBody)

                val deviceToken = json.optString("deviceToken")
                    .takeIf { it.isNotBlank() }

                val deviceId = json.optString("deviceId")
                    .takeIf { it.isNotBlank() }

                if (deviceToken == null || deviceId == null) {
                    Log.e(
                        "TILOO_PAIRING",
                        "Pairing response missing deviceToken/deviceId: $responseBody"
                    )
                    throw PairingException(
                        "Réponse du serveur incomplète (token ou identifiant manquant)."
                    )
                }

                val familyId = json.optString("familyId")
                val deviceName = json.optString("name")
                    .ifBlank { modelName }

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

            } catch (e: PairingException) {
                throw e
            } catch (e: Exception) {
                Log.e("TILOO_PAIRING", "Pairing exception: ${e.message}", e)
                throw PairingException("Impossible de joindre le serveur: ${e.message}")
            } finally {
                connection?.disconnect()
            }
        }

    /** Fabricant et modèle, ex. « Samsung SM-A546B ». L'API limite le nom à 50 caractères. */
    private fun deviceModelName(): String {
        val maker = Build.MANUFACTURER.orEmpty().trim()
        val model = Build.MODEL.orEmpty().trim()
        val full = if (model.startsWith(maker, ignoreCase = true)) model else "$maker $model"
        return full.trim()
            .replaceFirstChar { it.uppercase() }
            .take(50)
            .ifBlank { "Appareil Android" }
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

class PairingException(message: String) : Exception(message)
