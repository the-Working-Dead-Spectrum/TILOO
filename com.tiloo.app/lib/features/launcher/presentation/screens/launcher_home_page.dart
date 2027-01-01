import 'package:flutter/material.dart';
import 'dart:typed_data';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/core/theme/app_theme.dart';
import 'package:tiloo_app/core/widgets/skeleton_loader.dart';
import 'package:tiloo_app/features/launcher/domain/entities/launchable_app.dart';
import 'package:tiloo_app/features/launcher/presentation/providers/launcher_provider.dart';
import 'package:tiloo_app/features/profiles/domain/entities/child_profile.dart';
import 'package:tiloo_app/features/profiles/presentation/providers/child_profile_provider.dart';
import 'package:tiloo_app/features/launcher/presentation/widgets/screen_time_card.dart';

class LauncherHomePage extends ConsumerWidget {
  const LauncherHomePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final appsAsync = ref.watch(launcherProvider);
    final profileAsync = ref.watch(childProfileProvider);

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: const Text('TILOO - Accueil'),
        centerTitle: true,
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => context.go(AppRoutes.profileSelection),
            tooltip: 'Changer de profil',
          ),
        ],
      ),
      body: profileAsync.when(
        data: (profiles) {
          final activeProfile = profiles.firstWhere(
            (p) => p.isActive,
            orElse: () => profiles.isNotEmpty ? profiles.first : throw StateError('Aucun profil'),
          );
          return LauncherBody(
            context: context,
            ref: ref,
            activeProfile: activeProfile,
            appsAsync: appsAsync,
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (_, __) => const Center(child: Text('Erreur de chargement du profil')),
      ),
    );
  }
}

class LauncherBody extends ConsumerWidget {
  final BuildContext context;
  final WidgetRef ref;
  final ChildProfile activeProfile;
  final AsyncValue<List<LaunchableApp>> appsAsync;

  const LauncherBody({
    required this.context,
    required this.ref,
    required this.activeProfile,
    required this.appsAsync,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              CircleAvatar(
                backgroundColor: AppTheme.primaryColor.withValues(alpha: 0.2),
                child: Text(activeProfile.nickname.isNotEmpty
                    ? activeProfile.nickname[0].toUpperCase()
                    : '?',
                    style: const TextStyle(
                      color: AppTheme.primaryColor,
                      fontWeight: FontWeight.bold,
                    )),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Bonjour, ${activeProfile.nickname}',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppTheme.textPrimary,
                    ),
                  ),
                  Text(
                    activeProfile.ageGroup.label,
                    style: const TextStyle(
                      fontSize: 14,
                      color: AppTheme.textSecondary,
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 24),
          const ScreenTimeCard(
            remainingTime: Duration(hours: 1, minutes: 30),
            progress: 0.5,
          ),
          const SizedBox(height: 24),
          const Text(
            'Applications',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppTheme.textPrimary,
            ),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: appsAsync.when(
              data: (apps) {
                if (apps.isEmpty) {
                  return const Center(
                    child: Text('Aucune application autorisée.',
                        style: TextStyle(color: AppTheme.textSecondary)),
                  );
                }
                return GridView.builder(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 3,
                    childAspectRatio: 0.75,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                  ),
                  itemCount: apps.length,
                  itemBuilder: (context, index) {
                    return AppTile(app: apps[index]);
                  },
                );
              },
        loading: () => const Center(child: SkeletonLoader()),
              error: (_, __) => const Center(child: Text('Erreur de chargement des applications')),
            ),
          ),
          const SizedBox(height: 20),
          Row(
            children: [
              Expanded(
                child: NavButton(
                  icon: Icons.school,
                  label: 'Éducatif',
                  onTap: () => context.go('/educational'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: NavButton(
                  icon: Icons.browser_not_supported,
                  label: 'Navigateur',
                  onTap: () => context.go('/browser'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: NavButton(
                  icon: Icons.help,
                  label: 'Demandes',
                  onTap: () => context.go('/requests'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class AppTile extends StatelessWidget {
  final LaunchableApp app;

  const AppTile({required this.app});

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: double.infinity,
          height: 70,
          decoration: BoxDecoration(
            color: AppTheme.surfaceColor,
            borderRadius: BorderRadius.circular(16),
            image: DecorationImage(
              image: MemoryImage(Uint8List.fromList(app.icon)),
              fit: BoxFit.contain,
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text(
          app.name,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
          textAlign: TextAlign.center,
          style: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: AppTheme.textPrimary,
          ),
        ),
      ],
    );
  }
}

class NavButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const NavButton({required this.icon, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 70,
          height: 70,
          decoration: BoxDecoration(
            color: AppTheme.primaryColor.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(16),
          ),
          child: IconButton(
            icon: Icon(icon, color: AppTheme.primaryColor),
            onPressed: onTap,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          label,
          textAlign: TextAlign.center,
          style: const TextStyle(
            fontSize: 11,
            color: AppTheme.textSecondary,
          ),
        ),
      ],
    );
  }
}
