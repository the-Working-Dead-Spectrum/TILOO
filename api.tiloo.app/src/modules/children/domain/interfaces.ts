export interface ChildRepository {
  findById(id: string, familyId?: string): Promise<Child | null>;
  findByFamily(familyId: string): Promise<Child[]>;
  create(data: CreateChildInput): Promise<Child>;
  update(args: { where: { id: string }; data: UpdateChildInput }, familyId?: string): Promise<Child>;
  delete(id: string, familyId?: string): Promise<void>;
}

export interface Child {
  id: string;
  familyId: string;
  pseudonym: string;
  avatar?: string;
  ageBand: string;
  language: string;
  profileCode?: string;
  dailyLimitMinutes: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateChildInput {
  familyId: string;
  pseudonym: string;
  avatar?: string;
  ageBand: string;
  language: string;
  dailyLimitMinutes?: number;
}

export interface UpdateChildInput {
  pseudonym?: string;
  avatar?: string;
  ageBand?: string;
  language?: string;
  dailyLimitMinutes?: number;
  isActive?: boolean;
}
