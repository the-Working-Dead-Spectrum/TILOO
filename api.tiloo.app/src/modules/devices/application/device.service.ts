import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { DeviceRepository, Device, CreateDeviceInput } from '../domain/interfaces.js';

@Injectable()
export class DeviceService {
  constructor(
    @Inject('DeviceRepository') private readonly deviceRepository: DeviceRepository,
  ) {}

  async listByFamily(familyId: string): Promise<Device[]> {
    return this.deviceRepository.findByFamily(familyId);
  }

  async getById(id: string, familyId: string): Promise<Device> {
    const device = await this.deviceRepository.findById(id, familyId);
    if (!device) {
      throw new NotFoundException('Device not found');
    }
    return device;
  }

  async create(data: CreateDeviceInput): Promise<Device> {
    return this.deviceRepository.create(data);
  }

  async remove(id: string, familyId: string): Promise<void> {
    const existing = await this.deviceRepository.findById(id, familyId);
    if (!existing) {
      throw new NotFoundException('Device not found');
    }
    await this.deviceRepository.delete(id, familyId);
  }
}
