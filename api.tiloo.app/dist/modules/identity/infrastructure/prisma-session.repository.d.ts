import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { SessionRepository, Session, CreateSessionInput } from '../domain/interfaces.js';
export declare class PrismaSessionRepository extends BaseRepository implements SessionRepository {
    constructor();
    create(data: CreateSessionInput): Promise<Session>;
    findByRefreshToken(token: string): Promise<Session | null>;
    revoke(token: string): Promise<void>;
    revokeAllForGuardian(guardianId: string): Promise<void>;
    private mapToDomain;
}
