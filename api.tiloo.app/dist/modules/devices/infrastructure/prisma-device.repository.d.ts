import { BaseRepository } from '../../../shared/infrastructure/database/base.repository.js';
import type { DeviceRepository, Device, CreateDeviceInput } from '../domain/interfaces.js';
export declare class PrismaDeviceRepository extends BaseRepository implements DeviceRepository {
    constructor();
    findById(id: string): Promise<Device | null>;
    findByFamily(familyId: string): Promise<Device[]>;
    create(data: CreateDeviceInput): Promise<Device>;
    delete(id: string): Promise<void>;
    private mapToDomain;
}
