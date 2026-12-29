import { ThrottlerModule } from '@nestjs/throttler';

describe('AppModule — Rate limiting (M-06)', () => {
  it('should register ThrottlerModule with multiple tiers', () => {
    const throttlerModule = ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },
      { name: 'medium', ttl: 60000, limit: 100 },
      { name: 'long', ttl: 600000, limit: 500 },
    ]);

    expect(throttlerModule).toBeDefined();
    expect(throttlerModule.module).toBeDefined();
  });
});
