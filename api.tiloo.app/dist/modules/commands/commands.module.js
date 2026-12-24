var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { CommandsService } from './application/commands.service.js';
import { CommandsController } from './presentation/commands.controller.js';
import { PrismaCommandRepository, PrismaCommandAckRepository } from './infrastructure/prisma-commands.repository.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
let CommandsModule = class CommandsModule {
};
CommandsModule = __decorate([
    Module({
        providers: [
            CommandsService,
            PrismaService,
            { provide: 'CommandRepository', useClass: PrismaCommandRepository },
            { provide: 'CommandAckRepository', useClass: PrismaCommandAckRepository },
        ],
        controllers: [CommandsController],
        exports: [CommandsService],
    })
], CommandsModule);
export { CommandsModule };
//# sourceMappingURL=commands.module.js.map