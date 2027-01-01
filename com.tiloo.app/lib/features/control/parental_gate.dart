import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tiloo_app/features/device_association/presentation/providers/device_association_provider.dart';
import 'package:tiloo_app/features/profiles/presentation/providers/child_profile_provider.dart';

/// Synchronises at start, on resume, after pairing and periodically,
/// and covers the app when the parent's rules require it.
class ParentalGate extends ConsumerStatefulWidget {
  const ParentalGate({super.key, required this.child});

  final Widget child;

  @override
  ConsumerState<ParentalGate> createState() => _ParentalGateState();
}

class _ParentalGateState extends ConsumerState<ParentalGate> with WidgetsBindingObserver {
  static const _channel = MethodChannel('com.tiloo.app/control');

  Timer? _timer;
  bool _running = false;
  bool _paired = false;
  bool _needsPermission = false;
  bool _needsOverlay = false;
  String _reason = '';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _timer = Timer.periodic(const Duration(seconds: 30), (_) => _tick());
    _tick();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) _tick();
  }

  @override
  void dispose() {
    _timer?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  Future<void> _tick() async {
    if (_running) return;
    _running = true;
    try {
      final status = await _channel.invokeMapMethod<String, dynamic>('tick');
      if (!mounted || status == null) return;
      final wasPaired = _paired;
      setState(() {
        _paired = status['paired'] as bool;
        _needsPermission = status['needsPermission'] as bool;
        _needsOverlay = status['needsOverlay'] as bool;
        _reason = status['reason'] as String;
      });
      if (status['profilesChanged'] as bool) ref.invalidate(childProfileProvider);
      if (wasPaired && !_paired) ref.invalidate(deviceAssociationProvider);
    } on PlatformException catch (e) {
      debugPrint('Contrôle parental : ${e.message}');
    } finally {
      _running = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    // A successful pairing changes this provider: synchronise at once.
    ref.listen(deviceAssociationProvider, (_, __) => _tick());

    final blocked =
        _paired && (_needsPermission || _needsOverlay || _reason.isNotEmpty);
    return Stack(
      children: [
        widget.child,
        if (blocked) Positioned.fill(child: _blockScreen(context)),
      ],
    );
  }

  Widget _blockScreen(BuildContext context) {
    final (icon, title, message) = _needsPermission
        ? (Icons.admin_panel_settings, 'Autorisation requise',
            'Un parent doit autoriser TILOO à accéder aux données d’utilisation.')
        : _needsOverlay
            ? (Icons.layers, 'Autorisation requise',
                'Un parent doit autoriser TILOO à s’afficher par-dessus les autres applications.')
            : _reason == 'LOCKED'
            ? (Icons.lock, 'Appareil verrouillé', 'Demande à tes parents de le réactiver.')
            : (Icons.bedtime, 'C’est fini pour aujourd’hui', 'Ton temps d’écran est écoulé.');

    return Material(
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 72, color: Theme.of(context).colorScheme.primary),
              const SizedBox(height: 24),
              Text(title, textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineSmall),
              const SizedBox(height: 12),
              Text(message, textAlign: TextAlign.center),
              const SizedBox(height: 24),
              if (_needsPermission || _needsOverlay)
                FilledButton(
                  onPressed: () => _channel.invokeMethod(
                      _needsPermission ? 'openUsageSettings' : 'openOverlaySettings'),
                  child: const Text('Ouvrir les réglages'),
                )
              else
                TextButton(onPressed: _tick, child: const Text('Vérifier à nouveau')),
              TextButton(
                onPressed: () => _channel.invokeMethod('openDialer'),
                child: const Text('Téléphoner'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
