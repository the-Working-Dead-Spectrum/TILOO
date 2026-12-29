import type { NextFunction } from 'express';
import { describe, expect, it } from 'vitest';
import type { AuthenticatedRequest } from '../../presentation/interfaces/authenticated-request.interface.js';
import {
  getDatabaseRlsContext,
  runWithDatabaseRequestContext,
} from './request-context.js';

describe('database request context', () => {
  it('uses the authenticated database user and family for RLS', () => {
    const request = {
      user: {
        sub: 'user-id',
        firebaseUid: 'firebase-id',
        email: 'parent@example.com',
        emailVerified: true,
        familyId: 'family-id',
        role: 'parent',
      },
    } as AuthenticatedRequest;
    let context = getDatabaseRlsContext();

    runWithDatabaseRequestContext(request, (() => {
      context = getDatabaseRlsContext();
    }) as NextFunction);

    expect(context).toEqual({
      userId: 'user-id',
      familyId: 'family-id',
      firebaseUid: 'firebase-id',
      verifiedEmail: 'parent@example.com',
      adminAccess: false,
    });
  });

  it('does not trust an unverified email or an unapproved admin flag', () => {
    const request = {
      user: {
        sub: 'user-id',
        firebaseUid: 'firebase-id',
        email: 'parent@example.com',
        emailVerified: false,
        familyId: 'family-id',
        role: 'admin',
      },
      adminAccess: true,
    } as AuthenticatedRequest;
    let context = getDatabaseRlsContext();

    runWithDatabaseRequestContext(request, (() => {
      context = getDatabaseRlsContext();
    }) as NextFunction);

    expect(context.verifiedEmail).toBe('');
    expect(context.adminAccess).toBe(false);
  });
});
