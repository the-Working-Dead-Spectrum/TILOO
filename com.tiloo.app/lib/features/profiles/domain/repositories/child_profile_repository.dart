library tiloo_app.features.profiles.domain.repositories.child_profile_repository;

import 'package:tiloo_app/features/profiles/domain/entities/child_profile.dart';
import 'package:tiloo_app/core/errors/failure.dart';
import 'package:dartz/dartz.dart';

abstract class ChildProfileRepository {
  Future<Either<Failure, List<ChildProfile>>> getAllProfiles();
  Future<Either<Failure, ChildProfile?>> getProfileById(String id);
  Future<Either<Failure, ChildProfile?>> getActiveProfile();
  Future<Either<Failure, void>> saveProfile(ChildProfile profile);
  Future<Either<Failure, void>> deleteProfile(String id);
  Future<Either<Failure, void>> setActiveProfile(String id);
  Future<Either<Failure, bool>> hasAnyProfile();
}
