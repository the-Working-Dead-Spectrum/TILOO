
import 'package:material_ui/material_ui.dart';

import '../../models/child_profile.dart';
import '../launcher/launcher_home_page.dart';


class ChildProfileSelectionPage extends StatelessWidget {
  const ChildProfileSelectionPage({super.key});

  // Profils temporaires pour tester le parcours.
  // Ils seront remplacés par les profils enregistrés localement.
  static const List<ChildProfile> _profiles = [
    ChildProfile(
      id: 'demo-1',
      nickname: 'Lina',
      ageGroup: ChildAgeGroup.earlyChildhood,
      avatarId: '🦦',
    ),
    ChildProfile(
      id: 'demo-2',
      nickname: 'Noah',
      ageGroup: ChildAgeGroup.middleChildhood,
      avatarId: '🦁',
    ),
    ChildProfile(
      id: 'demo-3',
      nickname: 'Emma',
      ageGroup: ChildAgeGroup.preteen,
      avatarId: '🐼',
    ),
  ];

  void _selectProfile(BuildContext context, ChildProfile profile) {
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(
        builder: (_) => LauncherHomePage(profile: profile),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final profiles = _profiles.where((profile) => profile.isActive).toList();

    return Scaffold(
      backgroundColor: const Color(0xFFF7FAF8),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 900),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text(
                    'TILOO',
                    style: TextStyle(
                      fontSize: 30,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF286B56),
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Qui souhaite découvrir ?',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 23,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Choisis ton profil pour continuer.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 15,
                      color: Colors.black54,
                    ),
                  ),
                  const SizedBox(height: 32),
                  Wrap(
                    alignment: WrapAlignment.center,
                    spacing: 20,
                    runSpacing: 20,
                    children: profiles.map((profile) {
                      return _ProfileCard(
                        profile: profile,
                        onTap: () => _selectProfile(context, profile),
                      );
                    }).toList(),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _ProfileCard extends StatelessWidget {
  final ChildProfile profile;
  final VoidCallback onTap;

  const _ProfileCard({
    required this.profile,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 170,
      child: Material(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(24),
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 22,
            ),
            child: Column(
              children: [
                CircleAvatar(
                  radius: 42,
                  backgroundColor: const Color(0xFFE7F3EE),
                  child: Text(
                    profile.avatarId,
                    style: const TextStyle(fontSize: 42),
                  ),
                ),
                const SizedBox(height: 14),
                Text(
                  profile.nickname,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 5),
                Text(
                  profile.ageGroup.label,
                  style: const TextStyle(
                    color: Colors.black54,
                    fontSize: 13,
                  ),
                ),
                const SizedBox(height: 12),
                const Icon(
                  Icons.arrow_forward_rounded,
                  color: Color(0xFF347C70),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
