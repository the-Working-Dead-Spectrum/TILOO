library tiloo_app.features.launcher.domain.entities.launchable_app;

import 'package:equatable/equatable.dart';

class LaunchableApp extends Equatable {
  final String name;
  final String packageName;
  final List<int> icon;

  const LaunchableApp({
    required this.name,
    required this.packageName,
    required this.icon,
  });

  @override
  List<Object?> get props => [name, packageName, icon];
}
