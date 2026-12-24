import { PolicyService } from '../application/policy.service.js';
import { PolicyDto, UpdatePolicyDto } from './dtos/policy.dto.js';
export declare class PoliciesController {
    private readonly policyService;
    constructor(policyService: PolicyService);
    getCurrent(childId: string): Promise<PolicyDto>;
    update(childId: string, body: {
        version: number;
    } & UpdatePolicyDto): Promise<PolicyDto>;
    private toDto;
}
