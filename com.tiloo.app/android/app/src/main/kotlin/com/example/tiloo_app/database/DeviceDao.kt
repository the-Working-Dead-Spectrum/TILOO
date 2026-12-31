package com.example.tiloo_app.database

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update

@Dao
interface DeviceDao {

    @Query("SELECT * FROM devices WHERE id = :id LIMIT 1")
    suspend fun getDeviceById(id: String): DeviceEntity?

    @Query("SELECT * FROM devices WHERE device_token = :token LIMIT 1")
    suspend fun getDeviceByToken(token: String): DeviceEntity?

    @Query("SELECT * FROM devices WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1")
    suspend fun getCurrentDevice(): DeviceEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(device: DeviceEntity)

    @Update
    suspend fun update(device: DeviceEntity)

    @Query("UPDATE devices SET is_active = 0 WHERE id = :id")
    suspend fun deactivateDevice(id: String)

    @Query("UPDATE devices SET last_sync_at = :syncAt WHERE id = :id")
    suspend fun updateLastSync(id: String, syncAt: String)
}

@Dao
interface DeviceProfileDao {

    @Query(
        """
        SELECT * FROM device_profiles
        WHERE device_id = :deviceId AND child_id = :childId
        LIMIT 1
        """
    )
    suspend fun getDeviceProfile(
        deviceId: String,
        childId: String
    ): DeviceProfileEntity?

    @Query("SELECT * FROM device_profiles WHERE device_id = :deviceId")
    suspend fun getProfilesForDevice(
        deviceId: String
    ): List<DeviceProfileEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(link: DeviceProfileEntity)

    @Query(
        """
        DELETE FROM device_profiles
        WHERE device_id = :deviceId AND child_id = :childId
        """
    )
    suspend fun delete(deviceId: String, childId: String)

    @Query(
        "UPDATE device_profiles SET is_active = 0 WHERE device_id = :deviceId"
    )
    suspend fun deactivateAllProfilesForDevice(deviceId: String)

    @Query(
        """
        UPDATE device_profiles SET is_active = 1
        WHERE device_id = :deviceId AND child_id = :childId
        """
    )
    suspend fun activateProfile(deviceId: String, childId: String)
}