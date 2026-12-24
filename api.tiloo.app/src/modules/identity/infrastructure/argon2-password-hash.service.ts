import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { ConfigService } from '@nestjs/config';
import { PasswordHashService } from '../domain/interfaces.js';

@Injectable()
export class Argon2PasswordHashService implements PasswordHashService {
  constructor(private readonly configService: ConfigService) {}

  async hash(password: string): Promise<string> {
    return argon2.hash(password, {
      memoryCost: this.configService.get<number>('app.argon2.memoryCost'),
      timeCost: this.configService.get<number>('app.argon2.timeCost'),
      parallelism: this.configService.get<number>('app.argon2.parallelism'),
      hashLength: this.configService.get<number>('app.argon2.hashLength'),
      type: argon2.argon2id,
    });
  }

  async verify(password: string, hash: string): Promise<boolean> {
    return argon2.verify(hash, password);
  }
}
