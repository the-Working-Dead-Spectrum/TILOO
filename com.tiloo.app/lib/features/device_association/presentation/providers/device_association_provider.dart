library tiloo_app.features.device_association.presentation.providers.device_association_provider;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tiloo_app/core/logging/app_logger.dart';
import 'package:tiloo_app/features/device_association/data/repositories/device_association_repository_impl.dart';
import 'package:tiloo_app/features/device_association/domain/entities/device.dart';
import 'package:tiloo_app/features/device_association/domain/repositories/device_association_repository.dart';

final deviceAssociationRepositoryProvider =
    Provider<DeviceAssociationRepository>((ref) {
  return DeviceAssociationRepositoryImpl();
});

class DeviceAssociationNotifier extends AsyncNotifier<Device?> {
  @override
  Future<Device?> build() async {
    final repo = ref.read(deviceAssociationRepositoryProvider);
    final result = await repo.getCurrentDevice();
    return result.fold(
      (failure) {
        AppLogger.e('Échec chargement appareil: ${failure.message}',
            tag: 'DeviceAssociationNotifier');
        return null;
      },
      (device) => device,
    );
  }

  Future<void> reload() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      final repo = ref.read(deviceAssociationRepositoryProvider);
      final result = await repo.getCurrentDevice();
      return result.fold(
        (failure) => throw Exception(failure.message),
        (device) => device,
      );
    });
  }

  Future<bool> pairWithCode(String code) async {
    final repo = ref.read(deviceAssociationRepositoryProvider);
    final result = await repo.validatePairingCode(code);

    return result.fold(
      (failure) {
        AppLogger.e('Échec appairage: ${failure.message}',
            tag: 'DeviceAssociationNotifier');
        state = AsyncValue.error(failure.message, StackTrace.empty);
        return false;
      },
      (pairingResult) {
        if (pairingResult.success) {
          reload();
        }
        return pairingResult.success;
      },
    );
  }

  Future<void> clearAssociation() async {
    final repo = ref.read(deviceAssociationRepositoryProvider);
    final result = await repo.clearDeviceAssociation();
    result.fold(
      (failure) {
        AppLogger.e('Échec dissociation: ${failure.message}',
            tag: 'DeviceAssociationNotifier');
      },
      (_) {
        state = const AsyncValue.data(null);
      },
    );
  }
}

final deviceAssociationProvider =
    AsyncNotifierProvider<DeviceAssociationNotifier, Device?>(
  DeviceAssociationNotifier.new,
);
