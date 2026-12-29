import { Injectable, Inject } from '@nestjs/common';
import type { PermissionRepository, UserAdminRoleRepository } from '../../identity/domain/interfaces.js';
import type { AdminPermission } from '../common/permissions.js';
import { ROLE_PERMISSIONS, hasPermission as roleHasPermission } from '../common/permissions.js';

@Injectable()
export class AdminPermissionService {
  constructor(
    @Inject('UserAdminRoleRepository')
    private readonly userAdminRoleRepository: UserAdminRoleRepository,
    @Inject('PermissionRepository')
    private readonly permissionRepository: PermissionRepository,
  ) {}

  async getUserPermissions(userId: string): Promise<string[]> {
    const roleNames = await this.userAdminRoleRepository.findRolesByUserId(userId);
    const permissions: string[] = [];

    for (const roleName of roleNames) {
      const rolePermissions = ROLE_PERMISSIONS[roleName];
      if (rolePermissions) {
        permissions.push(...rolePermissions);
      }
    }

    // Dédupliquer
    return [...new Set(permissions)];
  }

  async hasPermission(userId: string, permission: AdminPermission): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);
    return userPermissions.includes(permission);
  }

  async getAllPermissions(): Promise<string[]> {
    const perms = await this.permissionRepository.findAll();
    return perms.map((p) => p.code);
  }

  /** Check a permission directly from a list of role names (in-memory, no DB round-trip). */
  hasPermissionFromRoles(userRoles: string[], permission: AdminPermission): boolean {
    return roleHasPermission(userRoles, permission);
  }
}
