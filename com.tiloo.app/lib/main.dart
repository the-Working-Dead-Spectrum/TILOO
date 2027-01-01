import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/core/theme/app_theme.dart';
import 'package:tiloo_app/features/control/parental_gate.dart';
import 'package:tiloo_app/features/onboarding/presentation/child_flow.dart';

void main() {
  runApp(const ProviderScope(child: TilooApp()));
}

// Every entry point goes through ChildFlow, which picks the right screen.
final GoRouter _router = GoRouter(
  initialLocation: AppRoutes.root,
  routes: [
    for (final path in [
      AppRoutes.root,
      AppRoutes.pairing,
      AppRoutes.profileSelection,
      AppRoutes.launcher,
    ])
      GoRoute(path: path, builder: (context, state) => const ChildFlow()),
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
      builder: (context, child) => ParentalGate(child: child!),
    );
  }
}
