import { Module } from '@nestjs/common';
import { CommandsService } from './application/commands.service.js';
import { CommandsController } from './presentation/commands.controller.js';
import { PrismaCommandRepository, PrismaCommandAckRepository } from './infrastructure/prisma-commands.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';

@Module({
  providers: [
    CommandsService,
    PrismaService,
    { provide: 'CommandRepository', useClass: PrismaCommandRepository },
    { provide: 'CommandAckRepository', useClass: PrismaCommandAckRepository },
  ],
  controllers: [CommandsController],
  exports: [CommandsService],
})
export class CommandsModule {}
