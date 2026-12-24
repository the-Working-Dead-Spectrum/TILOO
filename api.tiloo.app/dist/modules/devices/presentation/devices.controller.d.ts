import { DeviceService } from '../application/device.service.js';
import { DeviceDto, CreateDeviceDto } from './dtos/device.dto.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
export declare class DevicesController {
    private readonly deviceService;
    constructor(deviceService: DeviceService);
    list(req: AuthenticatedRequest): Promise<DeviceDto[]>;
    getById(deviceId: string): Promise<DeviceDto>;
    create(req: AuthenticatedRequest, dto: CreateDeviceDto): Promise<DeviceDto>;
    remove(deviceId: string): Promise<void>;
    private toDto;
}
