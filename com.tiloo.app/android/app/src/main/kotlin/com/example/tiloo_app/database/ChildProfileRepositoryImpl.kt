package com.example.tiloo_app.database

import android.content.Context
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

class ChildProfileRepositoryImpl(private val context: Context) {

    private val database = TilooDatabase.getDatabase(context)
    private val dao = database.childProfileDao()
    private val scope = CoroutineScope(Job() + Dispatchers.IO)

    suspend fun getAllProfiles(): List<ChildProfileEntity> {
        return dao.getAllProfiles()
    }

    suspend fun getProfileById(id: String): ChildProfileEntity? {
        return dao.getProfileById(id)
    }

    suspend fun getActiveProfile(): ChildProfileEntity? {
        return dao.getActiveProfile()
    }

    suspend fun saveProfile(profile: ChildProfileEntity) {
        dao.insert(profile)
    }

    suspend fun deleteProfile(id: String) {
        dao.deleteById(id)
    }

    suspend fun setActiveProfile(id: String) {
        dao.deactivateAll()
        dao.activateProfile(id)
    }

    suspend fun hasAnyProfile(): Boolean {
        return dao.hasAnyProfile()
    }
}
