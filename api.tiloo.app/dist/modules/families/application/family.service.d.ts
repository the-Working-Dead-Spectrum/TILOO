import type { FamilyRepository, Family, UpdateFamilyInput } from '../domain/interfaces.js';
export declare class FamilyService {
    private readonly familyRepository;
    constructor(familyRepository: FamilyRepository);
    getCurrent(guardianId: string): Promise<Family>;
    update(id: string, data: UpdateFamilyInput): Promise<Family>;
}
