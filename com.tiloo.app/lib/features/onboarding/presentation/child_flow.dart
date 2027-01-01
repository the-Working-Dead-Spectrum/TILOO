import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tiloo_app/features/device_association/presentation/providers/device_association_provider.dart';
import 'package:tiloo_app/features/launcher/presentation/screens/launcher_home_page.dart';
import 'package:tiloo_app/features/onboarding/presentation/onboarding_pages.dart';
import 'package:tiloo_app/features/profiles/presentation/providers/child_profile_provider.dart';

/// Shows the step the tablet is at. Nothing navigates by hand: when the data
/// changes (pairing, child linked or removed, pet chosen) the screen follows.
class ChildFlow extends ConsumerStatefulWidget {
  const ChildFlow({super.key});

  @override
  ConsumerState<ChildFlow> createState() => _ChildFlowState();
}

class _ChildFlowState extends ConsumerState<ChildFlow> {
  /// Asked again at each start when several children share the tablet.
  bool _childPicked = false;

  @override
  Widget build(BuildContext context) {
    final device = ref.watch(deviceAssociationProvider);
    if (!device.hasValue && device.isLoading) return const LoadingPage();

    final paired = device.value;
    if (paired == null) {
      _childPicked = false;
      return const CodePage();
    }

    final profiles = ref.watch(childProfileProvider).value;
    if (profiles == null) return const LoadingPage();
    if (profiles.isEmpty) return WaitingPage(deviceName: paired.name);

    if (profiles.length > 1 && !_childPicked) {
      return WhoPage(
        profiles: profiles,
        onPicked: (id) async {
          await ref.read(childProfileProvider.notifier).setActiveProfile(id);
          if (mounted) setState(() => _childPicked = true);
        },
      );
    }

    final child = profiles.firstWhere((p) => p.isActive, orElse: () => profiles.first);
    // An empty avatar means the pet has not been chosen yet.
    if (child.avatarId.isEmpty) return PetPage(key: ValueKey(child.id), child: child);

    return const LauncherHomePage();
  }
}
