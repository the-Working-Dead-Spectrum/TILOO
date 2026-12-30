import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
} from 'class-validator';

/**
 * Public profile returned by /auth/sync.
 *
 * Deliberately excludes sensitive internal fields:
 * mfaSecret, mfaEnabled, mfaType, firebaseUid, role, passwordHash, status
 * transitions, etc. Only safe, client-facing attributes are exposed.
 */
export class SyncUserDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  emailVerified: boolean;

  @ApiProperty({ enum: ['pending', 'active', 'suspended', 'deleted'] })
  status: 'pending' | 'active' | 'suspended' | 'deleted';

  @ApiPropertyOptional()
  displayName?: string;

  @ApiPropertyOptional()
  photoUrl?: string;

  @ApiPropertyOptional()
  phoneNumber?: string;

  @ApiPropertyOptional()
  familyId?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

/**
 * Output of AuthService.syncFirebase. The embedded user is always a filtered
 * SyncUserDto, never the raw domain User (which carries mfaSecret, role, ...).
 */
export interface SyncFirebaseOutput {
  user: SyncUserDto;
  isNewUser: boolean;
}

/**
 * Optional request body of /auth/sync.
 *
 * Identity is authoritative from the verified Firebase token (req.user). The
 * body is only accepted when it carries the same email/firebaseUid as the
 * token; any mismatch is rejected (403) to prevent privilege escalation.
 */
export class SyncFirebaseBodyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  firebaseUid?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  emailVerified?: boolean;
}
