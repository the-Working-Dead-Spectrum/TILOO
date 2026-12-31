package com.example.tiloo_app.database

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update

@Dao
interface ChildProfileDao {

    @Query("SELECT * FROM child_profiles ORDER BY nickname ASC")
    suspend fun getAllProfiles(): List<ChildProfileEntity>

    @Query("SELECT * FROM child_profiles WHERE id = :id LIMIT 1")
    suspend fun getProfileById(id: String): ChildProfileEntity?

    @Query("SELECT * FROM child_profiles WHERE is_active = 1 LIMIT 1")
    suspend fun getActiveProfile(): ChildProfileEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(profile: ChildProfileEntity)

    @Update
    suspend fun update(profile: ChildProfileEntity)

    @Query("DELETE FROM child_profiles WHERE id = :id")
    suspend fun deleteById(id: String)

    @Query("UPDATE child_profiles SET is_active = 0")
    suspend fun deactivateAll()

    @Query("UPDATE child_profiles SET is_active = 1 WHERE id = :id")
    suspend fun activateProfile(id: String)

    @Query("SELECT COUNT(*) > 0 FROM child_profiles")
    suspend fun hasAnyProfile(): Boolean
}
