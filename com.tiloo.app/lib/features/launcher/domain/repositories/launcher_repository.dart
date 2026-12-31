library tiloo_app.features.launcher.domain.repositories.launcher_repository;

import 'package:tiloo_app/features/launcher/domain/entities/launchable_app.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:dartz/dartz.dart';

abstract class LauncherRepository {
  Future<Either<Failure, List<LaunchableApp>>> getLaunchableApps();
  Future<Either<Failure, void>> launchApp(String packageName);
}
