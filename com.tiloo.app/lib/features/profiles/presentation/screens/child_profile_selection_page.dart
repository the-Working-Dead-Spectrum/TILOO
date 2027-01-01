import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/core/theme/app_theme.dart';
import 'package:tiloo_app/core/widgets/skeleton_loader.dart';
import 'package:tiloo_app/features/device_association/presentation/providers/device_association_provider.dart';
import 'package:tiloo_app/features/profiles/domain/entities/child_profile.dart';
import 'package:tiloo_app/features/profiles/presentation/providers/child_profile_provider.dart';

class ChildProfileSelectionPage extends ConsumerStatefulWidget {
  const ChildProfileSelectionPage({super.key});

  @override
  ConsumerState<ChildProfileSelectionPage> createState() => _ChildProfileSelectionPageState();
}

class _ChildProfileSelectionPageState extends ConsumerState<ChildProfileSelectionPage> {
  bool _synced = false;

  @override
  void didUpdateWidget(covariant ChildProfileSelectionPage oldWidget) {
    super.didUpdateWidget(oldWidget);
    _maybeSyncProfiles();
  }

  @override
  Widget build(BuildContext context) {
    _maybeSyncProfiles();

    final profilesAsync = ref.watch(childProfileProvider);

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: const Text('TILOO - Sélection du profil'),
        centerTitle: true,
      ),
      body: profilesAsync.when(
        data: (profiles) {
          if (profiles.isEmpty) {
            return _EmptyState(onCreate: () => context.go(AppRoutes.pairing));
          }

          return Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Choisir un profil',
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: AppTheme.textPrimary,
                  ),
                ),
                const SizedBox(height: 24),
                Expanded(
                  child: ListView.builder(
                    itemCount: profiles.length,
                    itemBuilder: (context, index) {
                      final profile = profiles[index];
                      return _ProfileCard(
                        profile: profile,
                        onTap: () async {
                          await ref
                              .read(childProfileProvider.notifier)
                              .setActiveProfile(profile.id);
                          if (context.mounted) {
                            context.go(AppRoutes.launcher);
                          }
                        },
                      );
                    },
                  ),
                ),
              ],
            ),
          );
        },
        loading: () => const SkeletonProfileList(),
        error: (_, __) => Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: AppTheme.errorColor),
              const SizedBox(height: 16),
              const Text('Impossible de charger les profils', style: TextStyle(color: AppTheme.textPrimary)),
              const SizedBox(height: 16),
                ElevatedButton(
                onPressed: () {
                  setState(() => _synced = false);
                  ref.read(childProfileProvider.notifier).refresh();
                },
                child: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _maybeSyncProfiles() {
    if (_synced) return;

    final deviceAsync = ref.read(deviceAssociationProvider);
    final device = deviceAsync.value;

    if (device != null && device.id.isNotEmpty) {
      _synced = true;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) {
          ref.read(childProfileProvider.notifier).syncAndLoadProfiles(device.id);
        }
      });
    }
  }
}

class _ProfileCard extends StatelessWidget {
  final ChildProfile profile;
  final VoidCallback onTap;

  const _ProfileCard({required this.profile, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: AppTheme.primaryColor.withValues(alpha: 0.2),
          child: Text(profile.nickname.isNotEmpty ? profile.nickname[0].toUpperCase() : '?',
              style: const TextStyle(color: AppTheme.primaryColor, fontWeight: FontWeight.bold)),
        ),
        title: Text(profile.nickname, style: const TextStyle(fontWeight: FontWeight.w600)),
        subtitle: Text(profile.ageGroup.label, style: const TextStyle(color: AppTheme.textSecondary)),
        trailing: const Icon(Icons.chevron_right, color: AppTheme.textSecondary),
        onTap: onTap,
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  final VoidCallback onCreate;

  const _EmptyState({required this.onCreate});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.person_off, size: 80, color: AppTheme.textSecondary),
          const SizedBox(height: 24),
          const Text('Aucun profil enfant',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('Associez cet appareil à votre famille pour recevoir les profils.', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 24),
          SizedBox(
            width: double.infinity,
            height: 52,
            child: ElevatedButton.icon(
              onPressed: onCreate,
              icon: const Icon(Icons.device_hub),
              label: const Text('Associer l\'appareil'),
            ),
          ),
        ],
      ),
    );
  }
}
