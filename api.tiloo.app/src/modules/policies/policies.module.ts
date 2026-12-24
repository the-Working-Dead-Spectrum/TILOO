import { Module } from '@nestjs/common';
import { PolicyService } from './application/policy.service.js';
import { PoliciesController } from './presentation/policies.controller.js';
import { PrismaPolicyRepository } from './infrastructure/prisma-policy.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    PolicyService,
    PrismaService,
    { provide: 'PolicyRepository', useClass: PrismaPolicyRepository },
  ],
  controllers: [PoliciesController],
  exports: [PolicyService],
})
export class PoliciesModule {}
