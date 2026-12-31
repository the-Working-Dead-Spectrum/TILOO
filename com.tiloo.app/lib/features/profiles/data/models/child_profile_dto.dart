library tiloo_app.features.profiles.data.models.child_profile_dto;

class ChildProfileDto {
  final String id;
  final String nickname;
  final int ageGroupIndex;
  final String avatarId;
  final String languageCode;
  final bool isActive;
  final String? createdAt;
  final String? updatedAt;

  const ChildProfileDto({
    required this.id,
    required this.nickname,
    required this.ageGroupIndex,
    required this.avatarId,
    this.languageCode = 'fr',
    this.isActive = true,
    this.createdAt,
    this.updatedAt,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'nickname': nickname,
      'ageGroupIndex': ageGroupIndex,
      'avatarId': avatarId,
      'languageCode': languageCode,
      'isActive': isActive ? 1 : 0,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
    };
  }

  factory ChildProfileDto.fromMap(Map<String, dynamic> map) {
    return ChildProfileDto(
      id: map['id'] as String,
      nickname: map['nickname'] as String,
      ageGroupIndex: map['ageGroupIndex'] as int,
      avatarId: map['avatarId'] as String,
      languageCode: map['languageCode'] as String? ?? 'fr',
      isActive: (map['isActive'] as int) == 1,
      createdAt: map['createdAt'] as String?,
      updatedAt: map['updatedAt'] as String?,
    );
  }
}
