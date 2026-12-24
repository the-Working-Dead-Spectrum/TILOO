import { registerAs } from '@nestjs/config';
export const configuration = registerAs('app', () => ({
    port: parseInt(process.env.PORT ?? '3000', 10),
    nodeEnv: process.env.NODE_ENV ?? 'development',
    apiVersion: 'v1',
    baseUrl: process.env.API_BASE_URL ?? 'http://localhost:3000',
    jwt: {
        secret: process.env.JWT_SECRET ?? 'change-me-in-production',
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
        origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    },
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '60000', 10),
        max: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
    },
    swagger: {
        enabled: process.env.SWAGGER_ENABLED ?? 'true',
        path: process.env.SWAGGER_PATH ?? 'docs',
    },
}));
//# sourceMappingURL=configuration.js.map