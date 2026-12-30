import { ConfigService } from '@nestjs/config';
import { MfaProofService } from './mfa-proof.service.js';

describe('MfaProofService', () => {
  const service = new MfaProofService({
    get: () => 'test-only-secret',
  } as unknown as ConfigService);

  it('issues a short-lived proof bound to the authenticated user', async () => {
    const { proof, expiresAt } = await service.issue('user-1');

    expect(await service.verify(proof, 'user-1')).toBe(true);
    expect(await service.verify(proof, 'user-2')).toBe(false);
    expect(Date.parse(expiresAt)).toBeGreaterThan(Date.now());
  });

  it('rejects malformed or forged proof tokens', async () => {
    expect(await service.verify('not-a-jwt', 'user-1')).toBe(false);
  });
});
