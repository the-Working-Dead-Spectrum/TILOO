import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    sub: string;
    firebaseUid?: string;
    email: string;
    emailVerified?: boolean;
    role: string;
    familyId: string;
    type?: string;
    mfaEnabled?: boolean;
  };
  adminAccess?: boolean;
}
