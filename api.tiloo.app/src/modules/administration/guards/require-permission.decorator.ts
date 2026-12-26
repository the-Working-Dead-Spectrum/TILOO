import { SetMetadata } from '@nestjs/common';
import type { AdminPermission } from '../common/permissions.js';

export const RequirePermission = (permission: AdminPermission) =>
  SetMetadata('require_permission', permission);
