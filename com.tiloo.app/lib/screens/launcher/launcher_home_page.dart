
import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import '../../services/launcher_service.dart';
import '../../widgets/launcher/screen_time_card.dart';
import '../../models/child_profile.dart';

class LauncherHomePage extends StatefulWidget {
  final ChildProfile profile;

  const LauncherHomePage({
    super.key,
    required this.profile,
  });

  @override
  State<LauncherHomePage> createState() => _LauncherHomePageState();
}

class _LauncherHomePageState extends State<LauncherHomePage> {
  final LauncherService _launcherService = LauncherService();

  late Future<List<LaunchableApp>> _appsFuture;

  @override
  void initState() {
    super.initState();
    _loadApps();
  }

  void _loadApps() {
    _appsFuture = _launcherService.getLaunchableApps();
  }

  Future<void> _refreshApps() async {
    setState(_loadApps);
    await _appsFuture;
  }

  Future<void> _openApp(LaunchableApp app) async {
    try {
      await _launcherService.launchApp(app.packageName);
    } on PlatformException catch (error) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'Impossible de lancer ${app.name} : ${error.message}',
          ),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF7FAF8),
      appBar: AppBar(
        backgroundColor: const Color(0xFFF7FAF8),
        title: const Text(
          'TILOO',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        centerTitle: false,
        actions: [
          IconButton(
            onPressed: _refreshApps,
            icon: const Icon(Icons.refresh),
            tooltip: 'Actualiser les applications',
          ),
        ],
      ),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _refreshApps,
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              const Row(
                children: [
                  CircleAvatar(
                    radius: 28,
                    backgroundColor: Color(0xFFE7F3EE),
                    child: Icon(
                      Icons.pets,
                      color: Color(0xFF347C70),
                      size: 30,
                    ),
                  ),
                  SizedBox(width: 14),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Bonjour !',
                        style: TextStyle(
                          fontSize: 23,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      SizedBox(height: 4),
                      Text(
                        'Prêt à découvrir ?',
                        style: TextStyle(
                          color: Colors.black54,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ],
              ),

              const SizedBox(height: 24),

              // Valeurs provisoires : le vrai moteur de temps
              // d'écran sera développé dans les tickets dédiés.
              const ScreenTimeCard(
                remainingTime: Duration(minutes: 90),
                progress: 0.65,
              ),

              const SizedBox(height: 28),

              const Text(
                'Mes applications',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),

              const SizedBox(height: 16),

              FutureBuilder<List<LaunchableApp>>(
                future: _appsFuture,
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Padding(
                      padding: EdgeInsets.all(40),
                      child: Center(
                        child: CircularProgressIndicator(),
                      ),
                    );
                  }

                  if (snapshot.hasError) {
                    return Column(
                      children: [
                        const Icon(
                          Icons.error_outline,
                          size: 42,
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          'Impossible de charger les applications.',
                        ),
                        TextButton(
                          onPressed: _refreshApps,
                          child: const Text('Réessayer'),
                        ),
                      ],
                    );
                  }

                  final apps = snapshot.data ?? [];

                  if (apps.isEmpty) {
                    return const Padding(
                      padding: EdgeInsets.all(24),
                      child: Center(
                        child: Text(
                          'Aucune application détectée.',
                        ),
                      ),
                    );
                  }

                  return GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 4,
                      crossAxisSpacing: 12,
                      mainAxisSpacing: 20,
                      childAspectRatio: 0.78,
                    ),
                    itemCount: apps.length,
                    itemBuilder: (context, index) {
                      final app = apps[index];

                      return InkWell(
                        borderRadius: BorderRadius.circular(16),
                        onTap: () => _openApp(app),
                        child: Column(
                          children: [
                            Expanded(
                              child: Container(
                                width: double.infinity,
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(18),
                                ),
                                child: Image.memory(
                                  app.icon,
                                  fit: BoxFit.contain,
                                  errorBuilder: (_, _, _) =>
                                      const Icon(Icons.android, size: 40),
                                ),
                              ),
                            ),
                            const SizedBox(height: 7),
                            Text(
                              app.name,
                              textAlign: TextAlign.center,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontSize: 12),
                            ),
                          ],
                        ),
                      );
                    },
                  );
                },
              ),

              const SizedBox(height: 28),

              const Text(
                'Bientôt dans TILOO',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),

              const SizedBox(height: 12),

              const Row(
                children: [
                  _ComingSoonItem(
                    icon: Icons.school_outlined,
                    label: 'Éducatif',
                  ),
                  SizedBox(width: 10),
                  _ComingSoonItem(
                    icon: Icons.public,
                    label: 'Navigateur',
                  ),
                  SizedBox(width: 10),
                  _ComingSoonItem(
                    icon: Icons.notifications_outlined,
                    label: 'Demandes',
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ComingSoonItem extends StatelessWidget {
  final IconData icon;
  final String label;

  const _ComingSoonItem({
    required this.icon,
    required this.label,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(
          vertical: 18,
          horizontal: 6,
        ),
        decoration: BoxDecoration(
          color: const Color(0xFFEFF3F0),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          children: [
            Icon(
              icon,
              color: const Color(0xFF347C70),
              size: 27,
            ),
            const SizedBox(height: 8),
            Text(
              label,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 11),
            ),
            const SizedBox(height: 3),
            const Text(
              'Bientôt',
              style: TextStyle(
                fontSize: 9,
                color: Colors.black54,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
