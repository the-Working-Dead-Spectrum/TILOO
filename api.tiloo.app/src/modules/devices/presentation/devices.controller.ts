import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DeviceService } from '../application/device.service.js';
import { DeviceDto, CreateDeviceDto } from './dtos/device.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';

@ApiTags('devices')
@Controller('api/v1/devices')
@UseGuards(FirebaseAuthGuard, FamilyGuard)
@ApiBearerAuth()
export class DevicesController {
  constructor(private readonly deviceService: DeviceService) {}

  @Get()
  @ApiOperation({ summary: 'List family devices' })
  @ApiResponse({ status: 200, type: [DeviceDto] })
  async list(@Request() req: AuthenticatedRequest): Promise<DeviceDto[]> {
    const devices = await this.deviceService.listByFamily(req.user!.familyId);
    return devices.map((d) => this.toDto(d));
  }

  @Get(':deviceId')
  @ApiOperation({ summary: 'Get device by ID' })
  @ApiResponse({ status: 200, type: DeviceDto })
  async getById(@Param('deviceId') deviceId: string, @Request() req: AuthenticatedRequest): Promise<DeviceDto> {
    const device = await this.deviceService.getById(deviceId, req.user!.familyId);
    return this.toDto(device);
  }

  @Post()
  @ApiOperation({ summary: 'Register device' })
  @ApiResponse({ status: 201, type: DeviceDto })
  async create(
    @Request() req: AuthenticatedRequest,
    @Body(new ValidationPipe()) dto: CreateDeviceDto,
  ): Promise<DeviceDto> {
    const device = await this.deviceService.create({
      familyId: req.user!.familyId,
      name: dto.name,
      deviceToken: dto.deviceToken,
    });
    return this.toDto(device);
  }

  @Delete(':deviceId')
  @ApiOperation({ summary: 'Unregister device' })
  @ApiResponse({ status: 200, description: 'Device unregistered' })
  async remove(@Param('deviceId') deviceId: string, @Request() req: AuthenticatedRequest): Promise<void> {
    await this.deviceService.remove(deviceId, req.user!.familyId);
  }

  private toDto(device: any): DeviceDto {
    return {
      id: device.id,
      name: device.name,
      deviceToken: device.deviceToken,
      isActive: device.isActive,
      lastSyncAt: device.lastSyncAt,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }
}
