import { Injectable, Inject } from '@nestjs/common';
import type {
  PermissionRepository,
  AdminRolePermissionRepository,
  UserAdminRoleRepository,
} from '../../identity/domain/interfaces.js';
import type { AdminPermission } from '../common/permissions.js';

@Injectable()
export class AdminPermissionService {
  constructor(
    @Inject('UserAdminRoleRepository')
    private readonly userAdminRoleRepository: UserAdminRoleRepository,
    @Inject('AdminRolePermissionRepository')
    private readonly adminRolePermissionRepository: AdminRolePermissionRepository,
    @Inject('PermissionRepository')
    private readonly permissionRepository: PermissionRepository,
  ) {}

  async getUserPermissions(userId: string): Promise<string[]> {
    const roleNames = await this.userAdminRoleRepository.findRolesByUserId(userId);
    const permissions: string[] = [];

    for (const roleName of roleNames) {
      const rolePermissions = await this.adminRolePermissionRepository.findPermissionsByRoleId(roleName);
      permissions.push(...rolePermissions);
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
}
