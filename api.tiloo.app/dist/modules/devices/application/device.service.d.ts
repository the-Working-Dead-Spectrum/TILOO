import type { DeviceRepository, Device, CreateDeviceInput } from '../domain/interfaces.js';
export declare class DeviceService {
    private readonly deviceRepository;
    constructor(deviceRepository: DeviceRepository);
    listByFamily(familyId: string): Promise<Device[]>;
    getById(id: string): Promise<Device>;
    create(data: CreateDeviceInput): Promise<Device>;
    remove(id: string): Promise<void>;
}
