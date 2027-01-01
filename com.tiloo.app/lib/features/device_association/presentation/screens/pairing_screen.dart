import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/core/theme/app_theme.dart';
import 'package:tiloo_app/features/device_association/domain/entities/device.dart';
import 'package:tiloo_app/features/device_association/presentation/providers/device_association_provider.dart';

class PairingScreen extends ConsumerWidget {
  const PairingScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final deviceAsync = ref.watch(deviceAssociationProvider);
    final notifier = ref.watch(deviceAssociationNotifierProvider);

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: const Text('Association de l\'appareil'),
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
      ),
      body: deviceAsync.when(
        data: (device) {
          if (device != null) {
            return _PairedState(device: device, onUnpair: () async {
              await notifier.clearAssociation();
              if (context.mounted) {
                context.go(AppRoutes.profileSelection);
              }
            });
          }
          return _PairingState(
            notifier: notifier,
            onPair: (code) async {
              final success = await notifier.pairWithCode(code);
              if (success && context.mounted) {
                context.go(AppRoutes.profileSelection);
              } else if (!success && context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(notifier.errorMessage ??
                        'Échec de l\'association. Vérifiez le code et réessayez.'),
                    backgroundColor: AppTheme.errorColor,
                    duration: const Duration(seconds: 4),
                  ),
                );
              }
            },
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (_, __) => Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: AppTheme.errorColor),
              const SizedBox(height: 16),
              const Text('Erreur de chargement',
                  style: TextStyle(color: AppTheme.textPrimary)),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => ref.refresh(deviceAssociationProvider),
                child: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PairingState extends ConsumerWidget {
  final DeviceAssociationNotifier notifier;
  final ValueChanged<String> onPair;

  const _PairingState({
    required this.notifier,
    required this.onPair,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final controller = TextEditingController();

    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.device_hub, size: 80, color: AppTheme.primaryColor),
            const SizedBox(height: 24),
            const Text(
              'Lier cet appareil à votre famille',
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: AppTheme.textPrimary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 12),
            const Text(
              'Saisissez le code d\'association affiché dans le portail parent.',
              style: TextStyle(color: AppTheme.textSecondary),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 28),
            TextField(
              controller: controller,
              keyboardType: TextInputType.text,
              textCapitalization: TextCapitalization.characters,
              maxLength: 10,
              decoration: const InputDecoration(
                labelText: 'Code d\'association',
                hintText: 'ABCD-1234',
                prefixIcon: Icon(Icons.vpn_key),
              ),
              onSubmitted: (value) => onPair(value.trim().toUpperCase()),
            ),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                onPressed: notifier.isLoading
                    ? null
                    : () {
                        final code = controller.text.trim();
                        if (code.isNotEmpty) {
                          onPair(code.toUpperCase());
                        }
                      },
                child: notifier.isLoading
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Text('Associer l\'appareil'),
              ),
            ),
            if (notifier.errorMessage != null) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppTheme.errorColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(
                    color: AppTheme.errorColor.withValues(alpha: 0.3),
                  ),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.error_outline,
                        color: AppTheme.errorColor, size: 20),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        notifier.errorMessage!,
                        style: const TextStyle(
                          color: AppTheme.errorColor,
                          fontSize: 14,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
            const SizedBox(height: 16),
            TextButton(
              onPressed: notifier.isLoading
                  ? null
                  : () => context.go(AppRoutes.profileSelection),
              child: const Text('Plus tard'),
            ),
          ],
        ),
      ),
    );
  }
}

class _PairedState extends StatelessWidget {
  final Device device;
  final VoidCallback onUnpair;

  const _PairedState({required this.device, required this.onUnpair});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.check_circle, size: 80, color: AppTheme.successColor),
          const SizedBox(height: 24),
          const Text(
            'Appareil associé',
            style: TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.bold,
              color: AppTheme.textPrimary,
            ),
          ),
          const SizedBox(height: 12),
          Text(
            device.name,
            style: const TextStyle(
              fontSize: 16,
              color: AppTheme.textSecondary,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Token: ${device.deviceToken.substring(0, 8)}...',
            style: const TextStyle(
              fontSize: 12,
              color: AppTheme.textSecondary,
              fontFamily: 'monospace',
            ),
          ),
          const SizedBox(height: 24),
          SizedBox(
            width: double.infinity,
            height: 50,
            child: OutlinedButton(
              onPressed: onUnpair,
              style: OutlinedButton.styleFrom(
                foregroundColor: AppTheme.errorColor,
                side: const BorderSide(color: AppTheme.errorColor),
              ),
              child: const Text('Dissocier l\'appareil'),
            ),
          ),
        ],
      ),
    );
  }
}
