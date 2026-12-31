library tiloo_app.features.device_association.domain.repositories.device_association_repository;

import 'package:tiloo_app/features/device_association/domain/entities/device.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:dartz/dartz.dart';

abstract class DeviceAssociationRepository {
  Future<Either<Failure, bool>> hasDeviceToken();
  Future<Either<Failure, String?>> getStoredDeviceToken();
  Future<Either<Failure, PairingResult>> validatePairingCode(String code);
  Future<Either<Failure, void>> clearDeviceAssociation();
  Future<Either<Failure, Device?>> getCurrentDevice();
  Future<Either<Failure, void>> linkProfileToDevice({
    required String deviceId,
    required String childId,
    required bool isActive,
  });
  Future<Either<Failure, List<Map<String, dynamic>>>> getLinkedProfiles(
    String deviceId,
  );
  Future<Either<Failure, List<Map<String, dynamic>>>> syncProfiles(
    String deviceId,
  );
}
