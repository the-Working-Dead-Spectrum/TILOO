import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tiloo_app/main.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.setMockMethodCallHandler(
      const MethodChannel('com.tiloo.app/device'),
      (MethodCall call) async {
        switch (call.method) {
          case 'getCurrentDevice':
            return null;
          default:
            return null;
        }
      },
    );
  });

  testWidgets('TILOO application starts correctly', (WidgetTester tester) async {
    await tester.pumpWidget(
      const ProviderScope(child: TilooApp()),
    );

    await tester.pump();
    await tester.pump(const Duration(seconds: 1));

    expect(find.text('Connectons cette tablette'), findsOneWidget);
  });
}
