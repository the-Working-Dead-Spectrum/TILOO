package com.example.tiloo_app.keystore

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyStore

class KeystoreHelper(private val context: Context) {

    private companion object {
        const val KEYSTORE_PROVIDER = "AndroidKeyStore"
        const val ALIAS_DEVICE_TOKEN = "tiloo_device_token"
    }

    private val keyStore: KeyStore by lazy {
        KeyStore.getInstance(KEYSTORE_PROVIDER).apply { load(null) }
    }

    fun storeDeviceToken(token: String) {
        val spec = KeyGenParameterSpec.Builder(
            ALIAS_DEVICE_TOKEN,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setRandomizedEncryptionRequired(false)
            .build()

        val generator = javax.crypto.KeyGenerator.getInstance(
            KeyProperties.KEY_ALGORITHM_AES, KEYSTORE_PROVIDER
        )
        generator.init(spec)
        generator.generateKey()

        val cipher = javax.crypto.Cipher.getInstance(
            "AES/GCM/NoPadding", KEYSTORE_PROVIDER
        )
        cipher.init(javax.crypto.Cipher.ENCRYPT_MODE, keyStore.getKey(ALIAS_DEVICE_TOKEN, null) as java.security.Key)
        val encrypted = cipher.doFinal(token.toByteArray())

        context.getSharedPreferences("tiloo_keystore", Context.MODE_PRIVATE)
            .edit()
            .putString("device_token_encrypted", android.util.Base64.encodeToString(encrypted, android.util.Base64.DEFAULT))
            .apply()
    }

    fun getDeviceToken(): String? {
        val prefs = context.getSharedPreferences("tiloo_keystore", Context.MODE_PRIVATE)
        val encrypted = prefs.getString("device_token_encrypted", null)
        if (encrypted.isNullOrEmpty()) return null

        try {
            val cipher = javax.crypto.Cipher.getInstance(
                "AES/GCM/NoPadding", KEYSTORE_PROVIDER
            )
            cipher.init(javax.crypto.Cipher.DECRYPT_MODE, keyStore.getKey(ALIAS_DEVICE_TOKEN, null) as java.security.Key)
            val decrypted = cipher.doFinal(android.util.Base64.decode(encrypted, android.util.Base64.DEFAULT))
            return String(decrypted)
        } catch (e: Exception) {
            return null
        }
    }

    fun hasDeviceToken(): Boolean {
        val prefs = context.getSharedPreferences("tiloo_keystore", Context.MODE_PRIVATE)
        return prefs.getString("device_token_encrypted", null).isNullOrEmpty().not()
    }

    fun clearDeviceToken() {
        context.getSharedPreferences("tiloo_keystore", Context.MODE_PRIVATE)
            .edit()
            .remove("device_token_encrypted")
            .apply()
    }
}
