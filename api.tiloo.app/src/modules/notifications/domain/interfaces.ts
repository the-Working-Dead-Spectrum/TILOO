export interface NotificationRepository {
  findByGuardian(guardianId: string): Promise<Notification[]>;
  findByDevice(deviceId: string, familyId?: string): Promise<Notification[]>;
  create(data: CreateNotificationInput & { familyId?: string }): Promise<Notification>;
  markRead(id: string, familyId?: string): Promise<void>;
}

export interface Notification {
  id: string;
  guardianId?: string;
  deviceId?: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: Date;
}

export interface CreateNotificationInput {
  guardianId?: string;
  deviceId?: string;
  type: string;
  title: string;
  body: string;
}

export interface PushTokenRepository {
  findByDevice(deviceId: string): Promise<PushToken | null>;
  create(data: CreatePushTokenInput & { familyId?: string }): Promise<PushToken>;
  delete(deviceId: string, familyId?: string): Promise<void>;
}

export interface PushToken {
  id: string;
  deviceId: string;
  token: string;
  createdAt: Date;
}

export interface CreatePushTokenInput {
  deviceId: string;
  token: string;
}
