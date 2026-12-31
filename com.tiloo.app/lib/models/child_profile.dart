
enum ChildAgeGroup {
  earlyChildhood, // 3 à 5 ans
  middleChildhood, // 6 à 9 ans
  preteen, // 10 à 13 ans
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

class ChildProfile {
  final String id;
  final String nickname;
  final ChildAgeGroup ageGroup;
  final String avatarId;
  final String languageCode;
  final bool isActive;

  const ChildProfile({
    required this.id,
    required this.nickname,
    required this.ageGroup,
    required this.avatarId,
    this.languageCode = 'fr',
    this.isActive = true,
  });
}
