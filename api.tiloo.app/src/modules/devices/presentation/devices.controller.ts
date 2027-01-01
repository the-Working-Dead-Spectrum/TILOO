import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DeviceService } from '../application/device.service.js';
import { DevicePairingService } from '../application/device-pairing.service.js';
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
  constructor(
    private readonly deviceService: DeviceService,
    private readonly pairingService: DevicePairingService,
  ) {}

  @Post('pairing-codes')
  @ApiOperation({ summary: 'Create a 6-character pairing code for the family' })
  async createPairingCode(@Request() req: AuthenticatedRequest) {
    return this.pairingService.createCode(req.user!.familyId);
  }

  @Put(':deviceId/children/:childId')
  @ApiOperation({ summary: 'Link a device to a child of the family' })
  async linkChild(
    @Param('deviceId') deviceId: string,
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.pairingService.linkChild(deviceId, childId, req.user!.familyId);
  }

  @Delete(':deviceId/children/:childId')
  @ApiOperation({ summary: 'Unlink a device from a child' })
  async unlinkChild(
    @Param('deviceId') deviceId: string,
    @Param('childId') childId: string,
    @Request() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.pairingService.unlinkChild(deviceId, childId, req.user!.familyId);
  }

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
    // Unlink the children, then deactivate: the device token is refused from now on.
    await this.pairingService.unlinkAll(deviceId, req.user!.familyId);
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
