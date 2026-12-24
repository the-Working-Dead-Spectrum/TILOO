import type { GuardianRepository, SessionRepository, PasswordHashService, TokenService } from '../domain/interfaces.js';
export interface RegisterInput {
    email: string;
    password: string;
}
export interface LoginInput {
    email: string;
    password: string;
}
export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    guardian: GuardianDto;
}
export interface GuardianDto {
    id: string;
    email: string;
    role: string;
    isActive: boolean;
}
export declare class AuthService {
    private readonly guardianRepository;
    private readonly sessionRepository;
    private readonly passwordHashService;
    private readonly tokenService;
    constructor(guardianRepository: GuardianRepository, sessionRepository: SessionRepository, passwordHashService: PasswordHashService, tokenService: TokenService);
    register(input: RegisterInput): Promise<AuthResponse>;
    login(input: LoginInput): Promise<AuthResponse>;
    refresh(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(refreshToken: string): Promise<void>;
}
