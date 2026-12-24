import { ConfigService } from '@nestjs/config';
import { PasswordHashService } from '../domain/interfaces.js';
export declare class Argon2PasswordHashService implements PasswordHashService {
    private readonly configService;
    constructor(configService: ConfigService);
    hash(password: string): Promise<string>;
    verify(password: string, hash: string): Promise<boolean>;
}
