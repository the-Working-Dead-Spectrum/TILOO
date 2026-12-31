library tiloo_app.core.logging;

import 'dart:developer';

class AppLogger {
  static const bool _debug = bool.fromEnvironment('dart.vm.product', defaultValue: false) == false;

  static void d(String message, {String? tag}) {
    if (_debug) {
      log(message, name: tag ?? 'TILOO');
    }
  }

  static void i(String message, {String? tag}) {
    log(message, name: tag ?? 'TILOO');
  }

  static void w(String message, {String? tag, Object? error, StackTrace? stackTrace}) {
    log(message, name: tag ?? 'TILOO', level: 900, error: error, stackTrace: stackTrace);
  }

  static void e(String message, {String? tag, Object? error, StackTrace? stackTrace}) {
    log(message, name: tag ?? 'TILOO', level: 1000, error: error, stackTrace: stackTrace);
  }

  static void logSensitive(String label, Object? value) {
    if (_debug) {
      d('$label=[REDACTED]', tag: 'SECURITY');
    }
  }
}
