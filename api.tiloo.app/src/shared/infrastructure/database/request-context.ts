import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';
import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../../presentation/interfaces/authenticated-request.interface.js';

type RequestWithAdminContext = AuthenticatedRequest & { adminAccess?: boolean };

export interface DatabaseRlsContext {
  userId: string;
  familyId: string;
  firebaseUid: string;
  verifiedEmail: string;
  adminAccess: boolean;
}

const requestStorage = new AsyncLocalStorage<RequestWithAdminContext>();

export function runWithDatabaseRequestContext(
  request: AuthenticatedRequest,
  next: NextFunction,
): void {
  request.adminAccess = false;
  requestStorage.run(request as RequestWithAdminContext, next);
}

export function getDatabaseRlsContext(): DatabaseRlsContext {
  const request = requestStorage.getStore();
  const user = request?.user;

  return {
    userId: user?.sub ?? '',
    familyId: user?.familyId ?? '',
    firebaseUid: user?.firebaseUid ?? '',
    verifiedEmail: user?.emailVerified ? user.email : '',
    adminAccess: request?.adminAccess === true,
  };
}

@Injectable()
export class DatabaseRequestContextMiddleware {
  use(request: AuthenticatedRequest, _response: Response, next: NextFunction): void {
    runWithDatabaseRequestContext(request, next);
  }
}
