library tiloo_app.features.profiles.data.repositories.child_profile_repository_impl;

import 'package:flutter/services.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:tiloo_app/core/logging/app_logger.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/features/profiles/data/models/child_profile_dto.dart';
import 'package:tiloo_app/features/profiles/domain/entities/child_profile.dart';
import 'package:tiloo_app/features/profiles/domain/repositories/child_profile_repository.dart';
import 'package:dartz/dartz.dart';

class ChildProfileRepositoryImpl implements ChildProfileRepository {
  static const MethodChannel _channel = MethodChannel(AppConstants.profileChannel);

  ChildProfile _dtoToEntity(ChildProfileDto dto) {
    return ChildProfile(
      id: dto.id,
      nickname: dto.nickname,
      ageGroup: ChildAgeGroup.values[dto.ageGroupIndex],
      avatarId: dto.avatarId,
      languageCode: dto.languageCode,
      isActive: dto.isActive,
      createdAt: dto.createdAt != null ? DateTime.tryParse(dto.createdAt!) : null,
      updatedAt: dto.updatedAt != null ? DateTime.tryParse(dto.updatedAt!) : null,
    );
  }

  ChildProfileDto _entityToDto(ChildProfile profile) {
    return ChildProfileDto(
      id: profile.id,
      nickname: profile.nickname,
      ageGroupIndex: profile.ageGroup.index,
      avatarId: profile.avatarId,
      languageCode: profile.languageCode,
      isActive: profile.isActive,
      createdAt: profile.createdAt?.toIso8601String(),
      updatedAt: profile.updatedAt?.toIso8601String(),
    );
  }

  @override
  Future<Either<Failure, List<ChildProfile>>> getAllProfiles() async {
    try {
      final result = await _channel.invokeMethod<List<dynamic>>('getAllProfiles');

      if (result == null) {
        return const Left(CacheFailure(message: 'Aucun profil renvoyé par le natif.'));
      }

      final profiles =
          result.map((item) {
            return _dtoToEntity(ChildProfileDto.fromMap(Map<String, dynamic>.from(item as Map)));
          }).toList();

      AppLogger.d('${profiles.length} profils récupérés depuis Room.', tag: 'ProfileRepo');
      return Right(profiles);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme lors de la récupération des profils.', tag: 'ProfileRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue lors de la récupération des profils.', tag: 'ProfileRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, ChildProfile?>> getProfileById(String id) async {
    try {
      final result = await _channel.invokeMethod<Map<dynamic, dynamic>>('getProfileById', {'id': id});

      if (result == null) {
        return const Right(null);
      }

      final dto = ChildProfileDto.fromMap(Map<String, dynamic>.from(result.cast<String, dynamic>()));
      AppLogger.d('Profil ${dto.id} récupéré.', tag: 'ProfileRepo');
      return Right(_dtoToEntity(dto));
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme getProfileById.', tag: 'ProfileRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue getProfileById.', tag: 'ProfileRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, ChildProfile?>> getActiveProfile() async {
    try {
      final result = await _channel.invokeMethod<Map<dynamic, dynamic>>('getActiveProfile');

      if (result == null) {
        return const Right(null);
      }

      final dto = ChildProfileDto.fromMap(Map<String, dynamic>.from(result.cast<String, dynamic>()));
      AppLogger.d('Profil actif : ${dto.nickname}', tag: 'ProfileRepo');
      return Right(_dtoToEntity(dto));
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme getActiveProfile.', tag: 'ProfileRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue getActiveProfile.', tag: 'ProfileRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> saveProfile(ChildProfile profile) async {
    try {
      final dto = _entityToDto(profile);
      await _channel.invokeMethod<void>('saveProfile', dto.toMap());
      AppLogger.d('Profil ${profile.id} sauvegardé.', tag: 'ProfileRepo');
      return const Right(null);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme saveProfile.', tag: 'ProfileRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue saveProfile.', tag: 'ProfileRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> deleteProfile(String id) async {
    try {
      await _channel.invokeMethod<void>('deleteProfile', {'id': id});
      AppLogger.d('Profil $id supprimé.', tag: 'ProfileRepo');
      return const Right(null);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme deleteProfile.', tag: 'ProfileRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue deleteProfile.', tag: 'ProfileRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> setActiveProfile(String id) async {
    try {
      await _channel.invokeMethod<void>('setActiveProfile', {'id': id});
      AppLogger.d('Profil $id défini comme actif.', tag: 'ProfileRepo');
      return const Right(null);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme setActiveProfile.', tag: 'ProfileRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue setActiveProfile.', tag: 'ProfileRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, bool>> hasAnyProfile() async {
    try {
      final result = await _channel.invokeMethod<bool>('hasAnyProfile');
      return Right(result ?? false);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme hasAnyProfile.', tag: 'ProfileRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue hasAnyProfile.', tag: 'ProfileRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }
}
