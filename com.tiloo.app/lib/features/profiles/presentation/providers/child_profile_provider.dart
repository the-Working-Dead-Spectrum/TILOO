library tiloo_app.features.profiles.presentation.providers.child_profile_provider;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:tiloo_app/core/logging/app_logger.dart';
import 'package:tiloo_app/features/profiles/data/repositories/child_profile_repository_impl.dart';
import 'package:tiloo_app/features/profiles/domain/entities/child_profile.dart';
import 'package:tiloo_app/features/profiles/domain/repositories/child_profile_repository.dart';
import 'package:dartz/dartz.dart';

final childProfileRepositoryProvider = Provider<ChildProfileRepository>((ref) {
  return ChildProfileRepositoryImpl();
});

class ChildProfileNotifier extends AsyncNotifier<List<ChildProfile>> {
  @override
  Future<List<ChildProfile>> build() async {
    final repo = ref.read(childProfileRepositoryProvider);
    final result = await repo.getAllProfiles();

    return result.fold(
      (failure) {
        AppLogger.e('Échec chargement profils: ${failure.message}',
            tag: 'ChildProfileNotifier');
        throw Exception(failure.message);
      },
      (profiles) => profiles,
    );
  }

  Future<void> refresh() async {
    state = AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      final repo = ref.read(childProfileRepositoryProvider);
      final result = await repo.getAllProfiles();
      return result.fold(
        (failure) => throw Exception(failure.message),
        (profiles) => profiles,
      );
    });
  }

  Future<Either<Failure, void>> saveProfile(ChildProfile profile) async {
    final repo = ref.read(childProfileRepositoryProvider);
    final result = await repo.saveProfile(profile);
    result.fold(
      (failure) {
        AppLogger.e('Échec sauvegarde profil: ${failure.message}',
            tag: 'ChildProfileNotifier');
      },
      (_) {
        AppLogger.d('Profil ${profile.id} sauvegardé.', tag: 'ChildProfileNotifier');
        refresh();
      },
    );
    return result;
  }

  Future<Either<Failure, void>> setActiveProfile(String id) async {
    final repo = ref.read(childProfileRepositoryProvider);
    final result = await repo.setActiveProfile(id);
    result.fold(
      (failure) {
        AppLogger.e('Échec activation profil: ${failure.message}',
            tag: 'ChildProfileNotifier');
      },
      (_) => refresh(),
    );
    return result;
  }

  Future<Either<Failure, bool>> hasAnyProfile() async {
    final repo = ref.read(childProfileRepositoryProvider);
    return repo.hasAnyProfile();
  }
}

final childProfileProvider =
    AsyncNotifierProvider<ChildProfileNotifier, List<ChildProfile>>(
  ChildProfileNotifier.new,
);

final activeProfileProvider = Provider<ChildProfile?>((ref) {
  final profiles = ref.watch(childProfileProvider);
  return profiles.when(
    data: (list) => list.firstWhere(
      (p) => p.isActive,
      orElse: () => throw StateError('Aucun profil actif'),
    ),
    loading: () => null,
    error: (_, __) => null,
  );
});
