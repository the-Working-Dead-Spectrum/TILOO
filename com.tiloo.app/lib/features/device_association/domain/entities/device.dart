library tiloo_app.features.device_association.domain.entities.device;

import 'package:equatable/equatable.dart';

class Device extends Equatable {
  final String id;
  final String familyId;
  final String name;
  final String deviceToken;
  final bool isActive;
  final String? lastSyncAt;
  final String? createdAt;
  final String? updatedAt;

  const Device({
    required this.id,
    required this.familyId,
    required this.name,
    required this.deviceToken,
    this.isActive = true,
    this.lastSyncAt,
    this.createdAt,
    this.updatedAt,
  });

  Device copyWith({
    String? id,
    String? familyId,
    String? name,
    String? deviceToken,
    bool? isActive,
    String? lastSyncAt,
    String? createdAt,
    String? updatedAt,
  }) {
    return Device(
      id: id ?? this.id,
      familyId: familyId ?? this.familyId,
      name: name ?? this.name,
      deviceToken: deviceToken ?? this.deviceToken,
      isActive: isActive ?? this.isActive,
      lastSyncAt: lastSyncAt ?? this.lastSyncAt,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        familyId,
        name,
        deviceToken,
        isActive,
        lastSyncAt,
        createdAt,
        updatedAt,
      ];
}

class PairingResult {
  final bool success;
  final String? deviceToken;
  final String? error;

  const PairingResult._({
    required this.success,
    this.deviceToken,
    this.error,
  });

  factory PairingResult.success(String deviceToken) =>
      PairingResult._(success: true, deviceToken: deviceToken);

  factory PairingResult.failure(String error) =>
      PairingResult._(success: false, error: error);
}
