export interface ActivityRepository {
  findByChild(childId: string, familyId?: string): Promise<Activity[]>;
  findByDevice(deviceId: string, familyId?: string): Promise<Activity[]>;
  create(data: CreateActivityInput & { familyId?: string }): Promise<Activity>;
}

export interface Activity {
  id: string;
  childId: string;
  deviceId: string;
  type: string;
  occurredAt: Date;
  payload: any;
  createdAt: Date;
}

export interface CreateActivityInput {
  childId: string;
  deviceId: string;
  type: string;
  occurredAt?: Date;
  payload: any;
}
