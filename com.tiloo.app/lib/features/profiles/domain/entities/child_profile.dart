library tiloo_app.features.profiles.domain.entities.child_profile;

import 'package:equatable/equatable.dart';

enum ChildAgeGroup {
  earlyChildhood,
  middleChildhood,
  preteen,
}

extension ChildAgeGroupLabel on ChildAgeGroup {
  String get label {
    switch (this) {
      case ChildAgeGroup.earlyChildhood:
        return '3–5 ans';
      case ChildAgeGroup.middleChildhood:
        return '6–9 ans';
      case ChildAgeGroup.preteen:
        return '10–13 ans';
    }
  }
}

class ChildProfile extends Equatable {
  final String id;
  final String nickname;
  final ChildAgeGroup ageGroup;
  final String avatarId;
  final String languageCode;
  final bool isActive;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  const ChildProfile({
    required this.id,
    required this.nickname,
    required this.ageGroup,
    required this.avatarId,
    this.languageCode = 'fr',
    this.isActive = true,
    this.createdAt,
    this.updatedAt,
  });

  ChildProfile copyWith({
    String? id,
    String? nickname,
    ChildAgeGroup? ageGroup,
    String? avatarId,
    String? languageCode,
    bool? isActive,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return ChildProfile(
      id: id ?? this.id,
      nickname: nickname ?? this.nickname,
      ageGroup: ageGroup ?? this.ageGroup,
      avatarId: avatarId ?? this.avatarId,
      languageCode: languageCode ?? this.languageCode,
      isActive: isActive ?? this.isActive,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [id, nickname, ageGroup, avatarId, languageCode, isActive, createdAt, updatedAt];
}
