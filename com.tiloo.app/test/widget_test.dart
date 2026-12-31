
import 'package:flutter_test/flutter_test.dart';
// import 'package:material_ui/material_ui.dart';

import 'package:tiloo_app/main.dart';

void main() {
  testWidgets('TILOO application starts correctly', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const TilooApp());

    expect(find.text('TILOO'), findsOneWidget);
  });
}
