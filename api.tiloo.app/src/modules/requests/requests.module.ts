import { Module } from '@nestjs/common';
import { RequestsController } from './presentation/requests.controller.js';
import { ChildRequestService } from './application/child-request.service.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  controllers: [RequestsController],
  providers: [ChildRequestService, PrismaService],
})
export class RequestsModule {}