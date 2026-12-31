package com.example.tiloo_app.database

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "child_profiles")
data class ChildProfileEntity(
    @PrimaryKey val id: String,
    @ColumnInfo(name = "nickname") val nickname: String,
    @ColumnInfo(name = "age_group_index") val ageGroupIndex: Int,
    @ColumnInfo(name = "avatar_id") val avatarId: String,
    @ColumnInfo(name = "language_code") val languageCode: String,
    @ColumnInfo(name = "is_active") val isActive: Boolean,
    @ColumnInfo(name = "created_at") val createdAt: String?,
    @ColumnInfo(name = "updated_at") val updatedAt: String?
)
