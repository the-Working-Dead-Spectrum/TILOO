library tiloo_app.core.constants;

class AppConstants {
  AppConstants._();

  static const String launcherChannel = 'com.tiloo.app/launcher';
  static const String profileChannel = 'com.tiloo.app/profile';
  static const String deviceChannel = 'com.tiloo.app/device';
  static const String screenTimeChannel = 'com.tiloo.app/screen_time';
  static const String rulesChannel = 'com.tiloo.app/rules';
  static const String syncChannel = 'com.tiloo.app/sync';

  static const Duration defaultTimeout = Duration(seconds: 30);
  static const int maxPendingRequestsPerProfile = 10;
  static const String defaultLanguageCode = 'fr';

  static const String appName = 'TILOO';
}

class AppRoutes {
  AppRoutes._();

  static const String root = '/';
  static const String pairing = '/pairing';
  static const String createProfile = '/create-profile';
  static const String launcher = '/launcher';
  static const String profileSelection = '/profile-selection';
  static const String parentMode = '/parent-mode';
  static const String browser = '/browser';
  static const String educational = '/educational';
  static const String screenTime = '/screen-time';
}
