library tiloo_app.features.launcher.data.repositories.launcher_repository_impl;

import 'package:flutter/services.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:tiloo_app/core/logging/app_logger.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/features/launcher/data/models/launchable_app_model.dart';
import 'package:tiloo_app/features/launcher/domain/entities/launchable_app.dart';
import 'package:tiloo_app/features/launcher/domain/repositories/launcher_repository.dart';
import 'package:dartz/dartz.dart';

class LauncherRepositoryImpl implements LauncherRepository {
  static const MethodChannel _channel = MethodChannel(AppConstants.launcherChannel);

  @override
  Future<Either<Failure, List<LaunchableApp>>> getLaunchableApps() async {
    try {
      final result = await _channel.invokeMethod<List<dynamic>>('getLaunchableApps');

      if (result == null) {
        return const Right([]);
      }

      final apps = result
          .map((item) {
            return LaunchableAppModel.fromMap(Map<Object?, Object?>.from(item as Map)).toEntity();
          })
          .toList();

      AppLogger.d('${apps.length} applications détectées.', tag: 'LauncherRepo');
      return Right(apps);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme getLaunchableApps.', tag: 'LauncherRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue getLaunchableApps.', tag: 'LauncherRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> launchApp(String packageName) async {
    try {
      await _channel.invokeMethod<bool>('launchApp', {'packageName': packageName});
      AppLogger.d('Application $packageName lancée.', tag: 'LauncherRepo');
      return const Right(null);
    } on PlatformException catch (e) {
      AppLogger.e('Erreur Plateforme launchApp.', tag: 'LauncherRepo', error: e);
      return Left(ServerFailure(message: e.message ?? 'Erreur inconnue', code: e.code));
    } catch (e, s) {
      AppLogger.e('Erreur inattendue launchApp.', tag: 'LauncherRepo', error: e, stackTrace: s);
      return Left(UnknownFailure(message: e.toString()));
    }
  }
}
