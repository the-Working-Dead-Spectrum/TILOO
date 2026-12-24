export declare const configuration: (() => {
    port: number;
    nodeEnv: string;
    apiVersion: string;
    baseUrl: string;
    jwt: {
        secret: string;
        accessTokenTtl: string;
        refreshTokenTtl: string;
    };
    argon2: {
        memoryCost: number;
        timeCost: number;
        parallelism: number;
        hashLength: number;
    };
    cors: {
        origin: string;
    };
    rateLimit: {
        windowMs: number;
        max: number;
    };
    swagger: {
        enabled: string;
        path: string;
    };
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    port: number;
    nodeEnv: string;
    apiVersion: string;
    baseUrl: string;
    jwt: {
        secret: string;
        accessTokenTtl: string;
        refreshTokenTtl: string;
    };
    argon2: {
        memoryCost: number;
        timeCost: number;
        parallelism: number;
        hashLength: number;
    };
    cors: {
        origin: string;
    };
    rateLimit: {
        windowMs: number;
        max: number;
    };
    swagger: {
        enabled: string;
        path: string;
    };
}>;
