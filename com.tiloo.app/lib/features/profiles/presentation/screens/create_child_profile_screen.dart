import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:tiloo_app/core/constants/app_constants.dart';
import 'package:tiloo_app/core/theme/app_theme.dart';
import 'package:tiloo_app/features/profiles/domain/entities/child_profile.dart';
import 'package:tiloo_app/features/profiles/presentation/providers/child_profile_provider.dart';

class CreateChildProfileScreen extends ConsumerStatefulWidget {
  const CreateChildProfileScreen({super.key});

  @override
  ConsumerState<CreateChildProfileScreen> createState() => _CreateChildProfileScreenState();
}

class _CreateChildProfileScreenState extends ConsumerState<CreateChildProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nicknameController = TextEditingController();
  ChildAgeGroup _selectedAgeGroup = ChildAgeGroup.middleChildhood;
  String _selectedAvatar = 'otter';
  String _selectedLanguage = 'fr';
  bool _isSaving = false;

  @override
  void dispose() {
    _nicknameController.dispose();
    super.dispose();
  }

  Future<void> _saveProfile() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSaving = true);

    final notifier = ref.read(childProfileProvider.notifier);
    final profile = ChildProfile(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      nickname: _nicknameController.text.trim(),
      ageGroup: _selectedAgeGroup,
      avatarId: _selectedAvatar,
      languageCode: _selectedLanguage,
      isActive: true,
    );

    final result = await notifier.saveProfile(profile);

    setState(() => _isSaving = false);

    result.fold(
      (failure) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur: ${failure.message}'),
            backgroundColor: AppTheme.errorColor,
          ),
        );
      },
      (_) {
        if (mounted) {
          context.go(AppRoutes.launcher);
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: const Text('Créer un profil enfant'),
        centerTitle: true,
      ),
      body: Form(
        key: _formKey,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.person_add, size: 80, color: AppTheme.primaryColor),
              const SizedBox(height: 24),
              const Text(
                'Nouveau profil',
                style: TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                  color: AppTheme.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Créez un profil pour votre enfant. Ce profil sera stocké sur cet appareil.',
                style: TextStyle(color: AppTheme.textSecondary),
              ),
              const SizedBox(height: 32),
              TextFormField(
                controller: _nicknameController,
                decoration: const InputDecoration(
                  labelText: 'Pseudo de l\'enfant',
                  hintText: 'Ex: Léo',
                  prefixIcon: Icon(Icons.person),
                ),
                validator: (value) {
                  if (value == null || value.trim().isEmpty) {
                    return 'Le pseudo est requis';
                  }
                  if (value.trim().length < 2) {
                    return 'Le pseudo doit contenir au moins 2 caractères';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 20),
              const Text(
                'Tranche d\'âge',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: AppTheme.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              _AgeGroupSelector(
                value: _selectedAgeGroup,
                onChanged: (group) => setState(() => _selectedAgeGroup = group),
              ),
              const SizedBox(height: 20),
              const Text(
                'Avatar',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: AppTheme.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              _AvatarSelector(
                value: _selectedAvatar,
                onChanged: (avatar) => setState(() => _selectedAvatar = avatar),
              ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton(
                  onPressed: _isSaving ? null : _saveProfile,
                  child: _isSaving
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Créer le profil'),
                ),
              ),
              const SizedBox(height: 16),
              TextButton(
                onPressed: _isSaving ? null : () => context.pop(),
                child: const Text('Annuler'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AgeGroupSelector extends StatelessWidget {
  final ChildAgeGroup value;
  final ValueChanged<ChildAgeGroup> onChanged;

  const _AgeGroupSelector({required this.value, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: ChildAgeGroup.values.map((group) {
        final selected = value == group;
        return Expanded(
          child: GestureDetector(
            onTap: () => onChanged(group),
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: 12),
              decoration: BoxDecoration(
                color: selected ? AppTheme.primaryColor : AppTheme.surfaceColor,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: selected ? AppTheme.primaryColor : AppTheme.textSecondary,
                ),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    _iconFor(group),
                    color: selected ? Colors.white : AppTheme.textSecondary,
                    size: 28,
                  ),
                  const SizedBox(height: 6),
                  Text(
                    group.label,
                    style: TextStyle(
                      color: selected ? Colors.white : AppTheme.textPrimary,
                      fontWeight: FontWeight.w600,
                      fontSize: 12,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  IconData _iconFor(ChildAgeGroup group) {
    switch (group) {
      case ChildAgeGroup.earlyChildhood:
        return Icons.child_care;
      case ChildAgeGroup.middleChildhood:
        return Icons.school;
      case ChildAgeGroup.preteen:
        return Icons.person;
    }
  }
}

class _AvatarSelector extends StatelessWidget {
  final String value;
  final ValueChanged<String> onChanged;

  const _AvatarSelector({required this.value, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    final avatars = ['otter', 'fox', 'bear', 'rabbit', 'lion'];
    return SizedBox(
      height: 60,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: avatars.length,
        itemBuilder: (context, index) {
          final avatar = avatars[index];
          final selected = value == avatar;
          return GestureDetector(
            onTap: () => onChanged(avatar),
            child: Container(
              margin: const EdgeInsets.only(right: 12),
              width: 56,
              height: 56,
              decoration: BoxDecoration(
                color: selected ? AppTheme.primaryColor : AppTheme.surfaceColor,
                shape: BoxShape.circle,
                border: Border.all(
                  color: selected ? AppTheme.primaryColor : AppTheme.textSecondary,
                  width: 2,
                ),
              ),
              child: Icon(
                _iconFor(avatar),
                color: selected ? Colors.white : AppTheme.textSecondary,
                size: 28,
              ),
            ),
          );
        },
      ),
    );
  }

  IconData _iconFor(String avatar) {
    switch (avatar) {
      case 'otter':
        return Icons.pets;
      case 'fox':
        return Icons.pets;
      case 'bear':
        return Icons.pets;
      case 'rabbit':
        return Icons.pets;
      case 'lion':
        return Icons.pets;
      default:
        return Icons.person;
    }
  }
}
