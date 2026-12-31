package com.example.tiloo_app.keystore

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.spec.GCMParameterSpec

class KeystoreHelper(private val context: Context) {

    private companion object {
        const val KEYSTORE_PROVIDER = "AndroidKeyStore"
        const val ALIAS_DEVICE_TOKEN = "tiloo_device_token_v2"
        const val TRANSFORMATION = "AES/GCM/NoPadding"
        const val GCM_IV_SIZE = 12
        const val GCM_TAG_BITS = 128
    }

    private val keyStore: KeyStore by lazy {
        KeyStore.getInstance(KEYSTORE_PROVIDER).apply { load(null) }
    }

    private fun ensureKeyExists() {
        if (keyStore.containsAlias(ALIAS_DEVICE_TOKEN)) return

        val spec = KeyGenParameterSpec.Builder(
            ALIAS_DEVICE_TOKEN,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setRandomizedEncryptionRequired(false)
            .build()

        val generator = KeyGenerator.getInstance(
            KeyProperties.KEY_ALGORITHM_AES, KEYSTORE_PROVIDER
        )
        generator.init(spec)
        generator.generateKey()
    }

    fun storeDeviceToken(token: String) {
        ensureKeyExists()

        val key = keyStore.getKey(ALIAS_DEVICE_TOKEN, null) as java.security.Key
        val cipher = Cipher.getInstance(TRANSFORMATION, KEYSTORE_PROVIDER)
        cipher.init(Cipher.ENCRYPT_MODE, key)
        val encrypted = cipher.doFinal(token.toByteArray(Charsets.UTF_8))
        val iv = cipher.iv

        // Préfixer l'IV au ciphertext pour permettre le déchiffrement ultérieur
        val combined = ByteArray(GCM_IV_SIZE + encrypted.size)
        System.arraycopy(iv, 0, combined, 0, GCM_IV_SIZE)
        System.arraycopy(encrypted, 0, combined, GCM_IV_SIZE, encrypted.size)

        context.getSharedPreferences("tiloo_keystore", Context.MODE_PRIVATE)
            .edit()
            .putString("device_token_encrypted", android.util.Base64.encodeToString(combined, android.util.Base64.DEFAULT))
            .apply()
    }

    fun getDeviceToken(): String? {
        val prefs = context.getSharedPreferences("tiloo_keystore", Context.MODE_PRIVATE)
        val encrypted = prefs.getString("device_token_encrypted", null)
        if (encrypted.isNullOrEmpty()) return null

        try {
            val combined = android.util.Base64.decode(encrypted, android.util.Base64.DEFAULT)
            if (combined.size <= GCM_IV_SIZE) return null

            val iv = combined.copyOfRange(0, GCM_IV_SIZE)
            val ciphertext = combined.copyOfRange(GCM_IV_SIZE, combined.size)

            val key = keyStore.getKey(ALIAS_DEVICE_TOKEN, null) as java.security.Key
            val cipher = Cipher.getInstance(TRANSFORMATION, KEYSTORE_PROVIDER)
            val spec = GCMParameterSpec(GCM_TAG_BITS, iv)
            cipher.init(Cipher.DECRYPT_MODE, key, spec)
            val decrypted = cipher.doFinal(ciphertext)
            return String(decrypted, Charsets.UTF_8)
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
