export interface GuardianRepository {
    findByEmail(email: string): Promise<Guardian | null>;
    findById(id: string): Promise<Guardian | null>;
    create(data: CreateGuardianInput): Promise<Guardian>;
    update(args: {
        where: {
            id: string;
        };
        data: UpdateGuardianInput;
    }): Promise<Guardian>;
    incrementFailedAttempts(id: string): Promise<void>;
    resetFailedAttempts(id: string): Promise<void>;
}
export interface Guardian {
    id: string;
    email: string;
    passwordHash: string;
    familyId: string;
    role: string;
    isActive: boolean;
    mfaEnabled: boolean;
    createdAt: Date;
    updatedAt: Date;
    lastLoginAt?: Date;
}
export interface CreateGuardianInput {
    email: string;
    passwordHash: string;
    familyId: string;
}
export interface UpdateGuardianInput {
    passwordHash?: string;
    isActive?: boolean;
    mfaEnabled?: boolean;
    mfaSecret?: string;
    lastLoginAt?: Date;
}
export interface SessionRepository {
    create(data: CreateSessionInput): Promise<Session>;
    findByRefreshToken(token: string): Promise<Session | null>;
    revoke(token: string): Promise<void>;
    revokeAllForGuardian(guardianId: string): Promise<void>;
}
export interface Session {
    id: string;
    guardianId: string;
    refreshToken: string;
    expiresAt: Date;
    createdAt: Date;
    revokedAt?: Date;
}
export interface CreateSessionInput {
    guardianId: string;
    refreshToken: string;
    expiresAt: Date;
}
export interface PasswordHashService {
    hash(password: string): Promise<string>;
    verify(password: string, hash: string): Promise<boolean>;
}
export interface TokenService {
    generateAccessToken(payload: {
        sub: string;
        email: string;
        role: string;
    }): Promise<string>;
    generateRefreshToken(payload: {
        sub: string;
        email: string;
        role: string;
    }): Promise<string>;
    verifyToken(token: string): Promise<{
        sub: string;
        email: string;
        role: string;
        type: string;
    } | null>;
}
