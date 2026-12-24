import { Module } from '@nestjs/common';
import { ChildService } from './application/child.service.js';
import { ChildrenController } from './presentation/children.controller.js';
import { PrismaChildRepository } from './infrastructure/prisma-child.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    ChildService,
    PrismaService,
    { provide: 'ChildRepository', useClass: PrismaChildRepository },
  ],
  controllers: [ChildrenController],
  exports: [ChildService],
})
export class ChildrenModule {}
