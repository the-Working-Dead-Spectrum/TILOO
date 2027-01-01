library tiloo_app.features.device_association.data.repositories.device_association_repository_impl;

import 'package:flutter/services.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:tiloo_app/core/logging/app_logger.dart';
import 'package:tiloo_app/features/device_association/data/models/device_model.dart';
import 'package:tiloo_app/features/device_association/domain/entities/device.dart';
import 'package:tiloo_app/features/device_association/domain/repositories/device_association_repository.dart';
import 'package:dartz/dartz.dart';

class DeviceAssociationRepositoryImpl implements DeviceAssociationRepository {
  static const MethodChannel _channel = MethodChannel(AppConstants.deviceChannel);

  PairingResult _parsePairingResult(dynamic result) {
    if (result == null) {
      return PairingResult.failure('Aucun token retourné par le serveur.');
    }
    return PairingResult.success(result as String);
  }

  @override
  Future<Either<Failure, bool>> hasDeviceToken() async {
    try {
      final result = await _channel.invokeMethod<bool>('hasDeviceToken');
      return Right(result ?? false);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme hasDeviceToken.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue hasDeviceToken.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, String?>> getStoredDeviceToken() async {
    try {
      final result = await _channel.invokeMethod<String?>('getStoredDeviceToken');
      return Right(result);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme getStoredDeviceToken.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue getStoredDeviceToken.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, PairingResult>> validatePairingCode(String code) async {
    try {
      final result = await _channel.invokeMethod<String?>('validatePairingCode', {'code': code});
      return Right(_parsePairingResult(result));
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme validatePairingCode.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue validatePairingCode.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> clearDeviceAssociation() async {
    try {
      await _channel.invokeMethod<void>('clearDeviceAssociation');
      return const Right(null);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme clearDeviceAssociation.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue clearDeviceAssociation.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, Device?>> getCurrentDevice() async {
    try {
      final result = await _channel.invokeMethod<Map<dynamic, dynamic>>('getCurrentDevice');
      if (result == null) {
        return const Right(null);
      }
      final device = DeviceModel.fromMap(Map<String, dynamic>.from(result.cast<String, dynamic>())).toEntity();
      return Right(device);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme getCurrentDevice.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue getCurrentDevice.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> linkProfileToDevice({
    required String deviceId,
    required String childId,
    required bool isActive,
  }) async {
    try {
      await _channel.invokeMethod<void>('linkProfileToDevice', {
        'deviceId': deviceId,
        'childId': childId,
        'isActive': isActive ? 1 : 0,
      });
      return const Right(null);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme linkProfileToDevice.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue linkProfileToDevice.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<Map<String, dynamic>>>> getLinkedProfiles(String deviceId) async {
    try {
      final result = await _channel.invokeMethod<List<dynamic>>('getLinkedProfiles', {'deviceId': deviceId});
      if (result == null) {
        return const Right([]);
      }
      return Right(result.map((item) => Map<String, dynamic>.from(item as Map)).toList());
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme getLinkedProfiles.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue getLinkedProfiles.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<Map<String, dynamic>>>> syncProfiles(String deviceId) async {
    try {
      final result = await _channel.invokeMethod<List<dynamic>>('syncProfiles', {'deviceId': deviceId});
      if (result == null) {
        return const Right([]);
      }
      return Right(result.map((item) => Map<String, dynamic>.from(item as Map)).toList());
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme syncProfiles.', tag: 'DeviceRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue syncProfiles.', tag: 'DeviceRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }
}
