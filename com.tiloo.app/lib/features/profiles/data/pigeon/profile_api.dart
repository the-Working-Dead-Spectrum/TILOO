import 'package:pigeon/pigeon.dart';

class ChildProfileDto {
  String id = '';
  String nickname = '';
  int ageGroupIndex = 0;
  String avatarId = '';
  String languageCode = 'fr';
  bool isActive = true;
  String? createdAt;
  String? updatedAt;
}

@HostApi()
abstract class ProfileApi {
  List<ChildProfileDto> getAllProfiles();
  ChildProfileDto? getProfileById(String id);
  ChildProfileDto? getActiveProfile();
  void saveProfile(ChildProfileDto profile);
  void deleteProfile(String id);
  void setActiveProfile(String id);
  bool hasAnyProfile();
}
