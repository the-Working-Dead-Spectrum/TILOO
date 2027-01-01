import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../infrastructure/database/prisma.service.js';

@Injectable()
export class DeviceTokenGuard {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = req.headers['x-device-token'] as string;

    if (!token) {
      throw new UnauthorizedException('Device token manquant');
    }

    const device = await this.prisma.device.findUnique({
      where: { deviceToken: token, isActive: true },
    });

    if (!device) {
      throw new UnauthorizedException('Device invalide ou inactif');
    }

    req.device = device;
    return true;
  }
}
