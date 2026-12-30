import { registerAs } from '@nestjs/config';

const defaultCorsOrigins = [
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3000',
];

export const configuration = registerAs('app', () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  apiVersion: 'v1',
  baseUrl: process.env.API_BASE_URL ?? 'http://localhost:3000',
  jwt: {
    secret: (() => {
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        throw new Error('JWT_SECRET environment variable is required');
      }
      return secret;
    })(),
    accessTokenTtl: process.env.JWT_ACCESS_TTL ?? '15m',
    refreshTokenTtl: process.env.JWT_REFRESH_TTL ?? '30d',
  },
  argon2: {
    memoryCost: parseInt(process.env.ARGON2_MEMORY_COST ?? '65536', 10),
    timeCost: parseInt(process.env.ARGON2_TIME_COST ?? '3', 10),
    parallelism: parseInt(process.env.ARGON2_PARALLELISM ?? '4', 10),
    hashLength: parseInt(process.env.ARGON2_HASH_LENGTH ?? '32', 10),
  },
  cors: {
    origin: (process.env.CORS_ORIGIN ?? defaultCorsOrigins.join(','))
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '60000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
  },
  swagger: {
    enabled: process.env.SWAGGER_ENABLED ?? 'true',
    path: process.env.SWAGGER_PATH ?? 'docs',
  },
  supabase: {
    url: process.env.SUPABASE_URL ?? '',
    anonKey: process.env.SUPABASE_ANON_KEY ?? '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
    otpRedirectUrl: process.env.SUPABASE_OTP_REDIRECT_URL ?? 'http://localhost:3002/verification-otp',
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID ?? '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL ?? '',
    privateKey: process.env.FIREBASE_PRIVATE_KEY ?? '',
  },
}));
