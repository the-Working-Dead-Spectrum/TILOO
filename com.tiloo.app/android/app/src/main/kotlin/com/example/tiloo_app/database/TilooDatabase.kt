package com.example.tiloo_app.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [
        ChildProfileEntity::class,
        DeviceEntity::class,
        DeviceProfileEntity::class
    ],
    version = 2,
    exportSchema = true
)
abstract class TilooDatabase : RoomDatabase() {

    abstract fun childProfileDao(): ChildProfileDao
    abstract fun deviceDao(): DeviceDao
    abstract fun deviceProfileDao(): DeviceProfileDao

    companion object {
        @Volatile
        private var INSTANCE: TilooDatabase? = null

        fun getDatabase(context: Context): TilooDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    TilooDatabase::class.java,
                    "tiloo_database"
                )
                    .fallbackToDestructiveMigration()
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
