import { SetMetadata } from '@nestjs/common';

export const RequireMFA = () => SetMetadata('require_mfa', true);
