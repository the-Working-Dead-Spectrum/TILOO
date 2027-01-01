export interface UserRepository {
  findByFirebaseUid(firebaseUid: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: CreateUserInput): Promise<User>;
  createWithFamily(data: CreateUserInput): Promise<User>;
  update(args: { where: { id: string }; data: UpdateUserInput }): Promise<User>;
  linkFirebaseUid(id: string, firebaseUid: string): Promise<User>;
  incrementFailedAttempts(id: string): Promise<void>;
  resetFailedAttempts(id: string): Promise<void>;
}

export interface User {
  id: string;
  firebaseUid: string;
  email: string;
  emailVerified: boolean;
  phoneNumber?: string;
  displayName?: string;
  photoUrl?: string;
  status: 'pending' | 'active' | 'suspended' | 'deleted';
  accountType: 'parent' | 'admin';
  mfaEnabled: boolean;
  mfaSecret?: string;
  mfaType?: string;
  familyId?: string;
  familySuspended?: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface CreateUserInput {
  firebaseUid: string;
  email: string;
  emailVerified?: boolean;
  familyId?: string;
  status?: 'pending' | 'active' | 'suspended' | 'deleted';
  accountType?: 'parent' | 'admin';
}

export interface UpdateUserInput {
  firebaseUid?: string;
  email?: string;
  emailVerified?: boolean;
  phoneNumber?: string;
  displayName?: string;
  photoUrl?: string;
  status?: 'active' | 'suspended' | 'deleted';
  accountType?: 'parent' | 'admin';
  mfaEnabled?: boolean;
  mfaSecret?: string | null;
  mfaType?: string;
}

export interface AuthProviderRepository {
  findByUserId(userId: string): Promise<AuthProvider[]>;
  findByProviderAndUid(provider: string, providerUid: string): Promise<AuthProvider | null>;
  create(data: CreateAuthProviderInput): Promise<AuthProvider>;
  remove(userId: string, provider: string): Promise<void>;
}

export interface AuthProvider {
  id: string;
  userId: string;
  provider: 'password' | 'google.com';
  providerUid: string;
  email?: string;
  linkedAt: Date;
  createdAt: Date;
}

export interface CreateAuthProviderInput {
  userId: string;
  provider: 'password' | 'google.com';
  providerUid: string;
  email?: string;
}

export interface SessionRepository {
  create(data: CreateSessionInput): Promise<Session>;
  findById(id: string): Promise<Session | null>;
  revoke(id: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
  findActiveByUser(userId: string): Promise<Session[]>;
  findAllByUser(userId: string): Promise<Session[]>;
}

export interface Session {
  id: string;
  userId: string;
  deviceId?: string;
  lastActivityAt: Date;
  revokedAt?: Date;
  createdAt: Date;
  expiresAt?: Date;
}

export interface CreateSessionInput {
  userId: string;
  deviceId?: string;
  expiresAt?: Date;
}

export interface DevicePushTokenRepository {
  findByUserId(userId: string): Promise<DevicePushToken[]>;
  findByFcmToken(userId: string, fcmToken: string): Promise<DevicePushToken | null>;
  create(data: CreateDevicePushTokenInput): Promise<DevicePushToken>;
  update(userId: string, id: string, data: UpdateDevicePushTokenInput): Promise<DevicePushToken>;
  revoke(userId: string, id: string): Promise<void>;
}

export interface DevicePushToken {
  id: string;
  userId: string;
  deviceId?: string;
  fcmToken: string;
  platform: string;
  status: string | null;
  lastSeenAt?: Date;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface CreateDevicePushTokenInput {
  userId: string;
  deviceId: string;
  fcmToken: string;
  platform: 'android' | 'ios' | 'web';
}

export interface UpdateDevicePushTokenInput {
  userId?: string;
  deviceId?: string;
  fcmToken?: string;
  platform?: 'android' | 'ios' | 'web';
  status?: 'active' | 'invalid' | 'revoked';
  lastSeenAt?: Date;
}

// ============================================================================
// Admin roles and permissions (externalized in DB per db_guideline §9)
// ============================================================================

export interface AdminRoleRepository {
  findAll(): Promise<AdminRole[]>;
  findById(id: string): Promise<AdminRole | null>;
  findByName(name: string): Promise<AdminRole | null>;
  findByUserId(userId: string): Promise<AdminRole[]>;
  create(data: CreateAdminRoleInput): Promise<AdminRole>;
  assignToUser(userId: string, roleId: string): Promise<void>;
  removeFromUser(userId: string, roleId: string): Promise<void>;
}

export interface AdminRole {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
}

export interface CreateAdminRoleInput {
  name: string;
  description?: string;
}

export interface PermissionRepository {
  findAll(): Promise<Permission[]>;
  findByCode(code: string): Promise<Permission | null>;
  findByRoleId(roleId: string): Promise<Permission[]>;
  create(data: CreatePermissionInput): Promise<Permission>;
}

export interface Permission {
  id: string;
  code: string;
  description?: string;
  createdAt: Date;
}

export interface CreatePermissionInput {
  code: string;
  description?: string;
}

export interface AdminRolePermissionRepository {
  assign(roleId: string, permissionId: string): Promise<void>;
  remove(roleId: string, permissionId: string): Promise<void>;
  findPermissionsByRoleId(roleId: string): Promise<string[]>;
}

export interface UserAdminRoleRepository {
  findRolesByUserId(userId: string): Promise<string[]>;
  assign(userId: string, roleId: string): Promise<void>;
  remove(userId: string, roleId: string): Promise<void>;
}
