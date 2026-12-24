export declare class DeviceDto {
    id: string;
    name: string;
    deviceToken: string;
    isActive: boolean;
    lastSyncAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateDeviceDto {
    name: string;
    deviceToken: string;
}
