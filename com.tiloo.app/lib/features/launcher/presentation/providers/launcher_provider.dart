library tiloo_app.features.launcher.presentation.providers.launcher_provider;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:tiloo_app/core/logging/app_logger.dart';
import 'package:tiloo_app/features/launcher/data/repositories/launcher_repository_impl.dart';
import 'package:tiloo_app/features/launcher/domain/entities/launchable_app.dart';
import 'package:tiloo_app/features/launcher/domain/repositories/launcher_repository.dart';
import 'package:dartz/dartz.dart';

final launcherRepositoryProvider = Provider<LauncherRepository>((ref) {
  return LauncherRepositoryImpl();
});

class LauncherNotifier extends AsyncNotifier<List<LaunchableApp>> {
  @override
  Future<List<LaunchableApp>> build() async {
    final repo = ref.read(launcherRepositoryProvider);
    final result = await repo.getLaunchableApps();

    return result.fold(
      (failure) {
        AppLogger.e('Échec chargement apps: ${failure.message}',
            tag: 'LauncherNotifier');
        throw Exception(failure.message);
      },
      (apps) => apps,
    );
  }

  Future<void> refresh() async {
    state = AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      final repo = ref.read(launcherRepositoryProvider);
      final result = await repo.getLaunchableApps();
      return result.fold(
        (failure) => throw Exception(failure.message),
        (apps) => apps,
      );
    });
  }

  Future<Either<Failure, void>> launchApp(String packageName) async {
    final repo = ref.read(launcherRepositoryProvider);
    final result = await repo.launchApp(packageName);
    result.fold(
      (failure) {
        AppLogger.e('Échec lancement app: ${failure.message}',
            tag: 'LauncherNotifier');
      },
      (_) {
        AppLogger.d('App $packageName lancée.', tag: 'LauncherNotifier');
      },
    );
    return result;
  }
}

final launcherProvider =
    AsyncNotifierProvider<LauncherNotifier, List<LaunchableApp>>(
  LauncherNotifier.new,
);
