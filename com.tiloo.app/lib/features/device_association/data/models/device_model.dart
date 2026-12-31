library tiloo_app.features.device_association.data.models.device_model;

import 'package:tiloo_app/features/device_association/domain/entities/device.dart';

class DeviceModel {
  final String id;
  final String familyId;
  final String name;
  final String deviceToken;
  final bool isActive;
  final String? lastSyncAt;
  final String? createdAt;
  final String? updatedAt;

  const DeviceModel({
    required this.id,
    required this.familyId,
    required this.name,
    required this.deviceToken,
    this.isActive = true,
    this.lastSyncAt,
    this.createdAt,
    this.updatedAt,
  });

  Device toEntity() {
    return Device(
      id: id,
      familyId: familyId,
      name: name,
      deviceToken: deviceToken,
      isActive: isActive,
      lastSyncAt: lastSyncAt,
      createdAt: createdAt,
      updatedAt: updatedAt,
    );
  }

  factory DeviceModel.fromMap(Map<String, dynamic> map) {
    return DeviceModel(
      id: map['id'] as String,
      familyId: map['familyId'] as String,
      name: map['name'] as String,
      deviceToken: map['deviceToken'] as String,
      isActive: (map['isActive'] as int) == 1,
      lastSyncAt: map['lastSyncAt'] as String?,
      createdAt: map['createdAt'] as String?,
      updatedAt: map['updatedAt'] as String?,
    );
  }
}
