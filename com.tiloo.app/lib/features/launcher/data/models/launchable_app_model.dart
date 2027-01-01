library tiloo_app.features.launcher.data.models.launchable_app_model;

import 'package:tiloo_app/features/launcher/domain/entities/launchable_app.dart';

class LaunchableAppModel {
  final String name;
  final String packageName;
  final List<int> icon;

  const LaunchableAppModel({
    required this.name,
    required this.packageName,
    required this.icon,
  });

  LaunchableApp toEntity() {
    return LaunchableApp(
      name: name,
      packageName: packageName,
      icon: icon,
    );
  }

  factory LaunchableAppModel.fromMap(Map<Object?, Object?> map) {
    return LaunchableAppModel(
      name: map['name'] as String,
      packageName: map['packageName'] as String,
      icon: (map['icon'] as List<dynamic>).cast<int>(),
    );
  }
}
