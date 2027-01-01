import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tiloo_app/features/device_association/presentation/providers/device_association_provider.dart';
import 'package:tiloo_app/features/profiles/domain/entities/child_profile.dart';
import 'package:tiloo_app/features/profiles/presentation/providers/child_profile_provider.dart';

const _control = MethodChannel('com.tiloo.app/control');

/// Identifiers must match DEVICE_AVATARS in the API.
const _pets = <String, (String, String)>{
  'otter': ('🦦', 'Loutre'),
  'cat': ('🐱', 'Chat'),
  'dog': ('🐶', 'Chien'),
  'panda': ('🐼', 'Panda'),
  'lion': ('🦁', 'Lion'),
  'rabbit': ('🐰', 'Lapin'),
  'fox': ('🦊', 'Renard'),
  'turtle': ('🐢', 'Tortue'),
};

class _Page extends StatelessWidget {
  const _Page({required this.title, required this.children});

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(32),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 520),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    title,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                  const SizedBox(height: 24),
                  ...children,
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class LoadingPage extends StatelessWidget {
  const LoadingPage({super.key});

  @override
  Widget build(BuildContext context) =>
      const Scaffold(body: Center(child: CircularProgressIndicator()));
}

/// The parent types the code shown in the parent portal.
class CodePage extends ConsumerStatefulWidget {
  const CodePage({super.key});

  @override
  ConsumerState<CodePage> createState() => _CodePageState();
}

class _CodePageState extends ConsumerState<CodePage> {
  final _code = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final code = _code.text.trim().toUpperCase();
    if (_busy) return;
    if (code.length != 6) {
      setState(() => _error = 'Le code contient 6 caractères.');
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    final ok = await ref.read(deviceAssociationProvider.notifier).pairWithCode(code);
    if (!mounted) return;
    setState(() {
      _busy = false;
      if (!ok) _error = 'Code invalide ou expiré. Vérifiez aussi la connexion internet.';
    });
  }

  @override
  Widget build(BuildContext context) {
    return _Page(
      title: 'Connectons cette tablette',
      children: [
        const Text(
          'Parent : sur votre espace parent, ouvrez « Appareils », générez un code et saisissez-le ici.',
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 24),
        TextField(
          controller: _code,
          maxLength: 6,
          autocorrect: false,
          textAlign: TextAlign.center,
          textCapitalization: TextCapitalization.characters,
          style: Theme.of(context).textTheme.headlineMedium,
          decoration: InputDecoration(labelText: 'Code', errorText: _error),
          onSubmitted: (_) => _submit(),
        ),
        const SizedBox(height: 16),
        ElevatedButton(
          onPressed: _busy ? null : _submit,
          child: Text(_busy ? 'Connexion…' : 'Connecter'),
        ),
      ],
    );
  }
}

/// Paired, but no child yet: tells the parent what to do and checks every 5 s.
class WaitingPage extends ConsumerStatefulWidget {
  const WaitingPage({super.key, required this.deviceName});

  final String deviceName;

  @override
  ConsumerState<WaitingPage> createState() => _WaitingPageState();
}

class _WaitingPageState extends ConsumerState<WaitingPage> {
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 5), (_) => _check());
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _check() async {
    try {
      final status = await _control.invokeMapMethod<String, dynamic>('tick');
      if (!mounted || status == null) return;
      if (status['paired'] == false) ref.invalidate(deviceAssociationProvider);
      if (status['profilesChanged'] == true) ref.invalidate(childProfileProvider);
    } on PlatformException catch (e) {
      debugPrint('Synchronisation : ${e.message}');
    }
  }

  @override
  Widget build(BuildContext context) {
    return _Page(
      title: 'Tablette connectée ✓',
      children: [
        const Text('Il reste à lui associer un enfant.', textAlign: TextAlign.center),
        const SizedBox(height: 24),
        Text(
          '1. Sur votre téléphone, ouvrez l’espace parent.\n'
          '2. Touchez « Appareils ».\n'
          '3. Sous « ${widget.deviceName} », touchez le nom de votre enfant.\n\n'
          'Pas encore de profil ? Créez-le d’abord dans « Enfants ».',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 24),
        const Text('Cet écran avancera tout seul.', textAlign: TextAlign.center),
        const SizedBox(height: 12),
        ElevatedButton(onPressed: _check, child: const Text('Vérifier')),
      ],
    );
  }
}

class WhoPage extends StatelessWidget {
  const WhoPage({super.key, required this.profiles, required this.onPicked});

  final List<ChildProfile> profiles;
  final ValueChanged<String> onPicked;

  @override
  Widget build(BuildContext context) {
    return _Page(
      title: 'Qui es-tu ?',
      children: [
        for (final profile in profiles)
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => onPicked(profile.id),
                child: Text('${_pets[profile.avatarId]?.$1 ?? '🙂'}  ${profile.nickname}'),
              ),
            ),
          ),
      ],
    );
  }
}

class PetPage extends ConsumerStatefulWidget {
  const PetPage({super.key, required this.child});

  final ChildProfile child;

  @override
  ConsumerState<PetPage> createState() => _PetPageState();
}

class _PetPageState extends ConsumerState<PetPage> {
  String? _choice;
  bool _busy = false;

  Future<void> _confirm() async {
    setState(() => _busy = true);
    try {
      // Saved on the tablet at once, sent to the server as soon as possible.
      await _control.invokeMethod<void>(
          'chooseAvatar', {'childId': widget.child.id, 'avatar': _choice});
      if (mounted) ref.invalidate(childProfileProvider);
    } on PlatformException catch (e) {
      debugPrint('Choix de l’animal : ${e.message}');
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return _Page(
      title: 'Bonjour ${widget.child.nickname} !',
      children: [
        const Text('Choisis ton animal de compagnie.', textAlign: TextAlign.center),
        const SizedBox(height: 24),
        Wrap(
          alignment: WrapAlignment.center,
          spacing: 12,
          runSpacing: 12,
          children: [
            for (final pet in _pets.entries)
              ChoiceChip(
                showCheckmark: false,
                selected: _choice == pet.key,
                selectedColor: colors.primaryContainer,
                onSelected: (_) => setState(() => _choice = pet.key),
                label: SizedBox(
                  width: 88,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(pet.value.$1, style: const TextStyle(fontSize: 48)),
                      Text(pet.value.$2),
                    ],
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 32),
        ElevatedButton(
          onPressed: _choice == null || _busy ? null : _confirm,
          child: const Text('C’est lui !'),
        ),
      ],
    );
  }
}
