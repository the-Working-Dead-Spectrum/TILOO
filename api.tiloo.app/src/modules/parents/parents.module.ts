import { Module } from '@nestjs/common';
import { ParentsController } from './presentation/parents.controller.js';
import { ParentsService } from './application/parents.service.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  controllers: [ParentsController],
  providers: [ParentsService, PrismaService],
})
export class ParentsModule {}