import { vi } from 'vitest';
import { SwaggerModule } from '@nestjs/swagger';
import { NestFactory } from '@nestjs/core';

const mockApp = {
  get: vi.fn(() => ({ get: vi.fn(() => [
    'http://localhost:3001',
    'http://localhost:3002',
    'http://localhost:3000',
  ]) })),
  useGlobalFilters: vi.fn(),
  useGlobalPipes: vi.fn(),
  enableCors: vi.fn(),
  listen: vi.fn(),
};

vi.mock('@nestjs/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@nestjs/core')>();
  return {
    ...actual,
    NestFactory: {
      ...actual.NestFactory,
      create: vi.fn(async () => mockApp),
    },
  };
});

vi.mock('@nestjs/swagger', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@nestjs/swagger')>();
  return {
    ...actual,
    SwaggerModule: {
      ...actual.SwaggerModule,
      createDocument: vi.fn(),
      setup: vi.fn(),
    },
  };
});

import { bootstrap } from './main.js';

const originalNodeEnv = process.env.NODE_ENV;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(SwaggerModule.createDocument).mockReturnValue({} as any);
});

afterAll(() => {
  process.env.NODE_ENV = originalNodeEnv;
});

describe('main.ts — Swagger gating (M-05)', () => {
  it('should NOT setup Swagger when NODE_ENV is production', async () => {
    process.env.NODE_ENV = 'production';

    await bootstrap();

    expect(SwaggerModule.setup).not.toHaveBeenCalled();
    expect(SwaggerModule.createDocument).not.toHaveBeenCalled();
  });

  it('should setup Swagger when NODE_ENV is not production', async () => {
    process.env.NODE_ENV = 'development';

    await bootstrap();

    expect(SwaggerModule.setup).toHaveBeenCalled();
    expect(SwaggerModule.createDocument).toHaveBeenCalled();
  });

  it('should setup Swagger when NODE_ENV is undefined', async () => {
    delete process.env.NODE_ENV;

    await bootstrap();

    expect(SwaggerModule.setup).toHaveBeenCalled();
    expect(SwaggerModule.createDocument).toHaveBeenCalled();
  });

  it('should register global exception filter and ValidationPipe', async () => {
    process.env.NODE_ENV = 'test';

    await bootstrap();

    expect(NestFactory.create).toHaveBeenCalled();
    expect(mockApp.useGlobalFilters).toHaveBeenCalled();
    expect(mockApp.useGlobalPipes).toHaveBeenCalled();
  });

  it('should configure CORS with origins from application config', async () => {
    await bootstrap();

    expect(mockApp.enableCors).toHaveBeenCalledWith(expect.objectContaining({
      origin: [
        'http://localhost:3001',
        'http://localhost:3002',
        'http://localhost:3000',
      ],
    }));
  });
});
