// import 'dart:typed_data';

import 'package:flutter/services.dart';

class LaunchableApp {
  final String name;
  final String packageName;
  final Uint8List icon;

  const LaunchableApp({
    required this.name,
    required this.packageName,
    required this.icon,
  });

  factory LaunchableApp.fromMap(Map<Object?, Object?> map) {
    return LaunchableApp(
      name: map['name'] as String,
      packageName: map['packageName'] as String,
      icon: map['icon'] as Uint8List,
    );
  }
}

class LauncherService {
  static const MethodChannel _channel =
      MethodChannel('com.tiloo.app/launcher');

  Future<List<LaunchableApp>> getLaunchableApps() async {
    final result =
        await _channel.invokeMethod<List<dynamic>>('getLaunchableApps');

    if (result == null) {
      return [];
    }

    return result.map((item) {
      return LaunchableApp.fromMap(
        Map<Object?, Object?>.from(item as Map),
      );
    }).toList();
  }

  Future<void> launchApp(String packageName) async {
    await _channel.invokeMethod<bool>(
      'launchApp',
      {'packageName': packageName},
    );
  }
}
