
import 'package:material_ui/material_ui.dart';

// import 'screens/launcher/launcher_home_page.dart';
import 'screens/profiles/child_profile_selection_page.dart';

void main() {
  runApp(const TilooApp());
}

class TilooApp extends StatelessWidget {
  const TilooApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'TILOO',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF347C70),
        ),
      ),
      home: const ChildProfileSelectionPage(),
    );
  }
}
