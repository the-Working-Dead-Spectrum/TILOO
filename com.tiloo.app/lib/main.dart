import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/core/theme/app_theme.dart';
import 'package:tiloo_app/features/device_association/presentation/screens/pairing_screen.dart';
import 'package:tiloo_app/features/launcher/presentation/screens/launcher_home_page.dart';
import 'package:tiloo_app/features/profiles/presentation/screens/child_profile_selection_page.dart';
import 'package:tiloo_app/features/profiles/presentation/screens/create_child_profile_screen.dart';

void main() {
  runApp(const ProviderScope(child: TilooApp()));
}

final GoRouter _router = GoRouter(
  initialLocation: AppRoutes.profileSelection,
  routes: [
    GoRoute(
      path: AppRoutes.profileSelection,
      builder: (context, state) => const ChildProfileSelectionPage(),
    ),
    GoRoute(
      path: AppRoutes.createProfile,
      builder: (context, state) => const CreateChildProfileScreen(),
    ),
    GoRoute(
      path: AppRoutes.pairing,
      builder: (context, state) => const PairingScreen(),
    ),
    GoRoute(
      path: AppRoutes.launcher,
      builder: (context, state) => const LauncherHomePage(),
    ),
  ],
);

class TilooApp extends StatelessWidget {
  const TilooApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: AppConstants.appName,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme(),
      routerConfig: _router,
    );
  }
}
