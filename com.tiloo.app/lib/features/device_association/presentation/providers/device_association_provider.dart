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
  bool _isLoading = false;
  String? _errorMessage;

  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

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
    _isLoading = true;
    _errorMessage = null;

    final repo = ref.read(deviceAssociationRepositoryProvider);
    final result = await repo.validatePairingCode(code);

    final isSuccess = result.fold(
      (failure) {
        AppLogger.e('Échec appairage: ${failure.message}',
            tag: 'DeviceAssociationNotifier');
        _errorMessage = failure.message;
        state = AsyncValue.error(failure.message, StackTrace.empty);
        return false;
      },
      (pairingResult) => pairingResult.success,
    );

    if (isSuccess) {
      await reload();
    } else {
      _errorMessage = _errorMessage ??
          'Code d\'association invalide ou expiré.';
      state = AsyncValue.error(_errorMessage!, StackTrace.empty);
    }

    _isLoading = false;
    return isSuccess;
  }

  Future<void> clearAssociation() async {
    _isLoading = true;
    _errorMessage = null;

    final repo = ref.read(deviceAssociationRepositoryProvider);
    final result = await repo.clearDeviceAssociation();
    result.fold(
      (failure) {
        AppLogger.e('Échec dissociation: ${failure.message}',
            tag: 'DeviceAssociationNotifier');
        _errorMessage = failure.message;
      },
      (_) {
        state = const AsyncValue.data(null);
      },
    );

    _isLoading = false;
  }
}

final deviceAssociationProvider =
    AsyncNotifierProvider<DeviceAssociationNotifier, Device?>(
  DeviceAssociationNotifier.new,
);

final deviceAssociationNotifierProvider =
    Provider<DeviceAssociationNotifier>((ref) {
  return ref.read(deviceAssociationProvider.notifier);
});
