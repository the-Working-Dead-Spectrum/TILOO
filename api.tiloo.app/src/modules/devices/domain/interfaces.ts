export interface DeviceRepository {
  findById(id: string, familyId?: string): Promise<Device | null>;
  findByFamily(familyId: string): Promise<Device[]>;
  create(data: CreateDeviceInput): Promise<Device>;
  delete(id: string, familyId?: string): Promise<void>;
}

export interface Device {
  id: string;
  familyId: string;
  name: string;
  deviceToken: string;
  isActive: boolean;
  lastSyncAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDeviceInput {
  familyId: string;
  name: string;
  deviceToken: string;
}
