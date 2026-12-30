import { SetMetadata } from '@nestjs/common';

export const RequireMFA = () => SetMetadata('require_mfa', true);
export const SKIP_MFA_PROOF = 'skip_mfa_proof';
export const SkipMfaProof = () => SetMetadata(SKIP_MFA_PROOF, true);
