import { Injectable, Inject } from '@nestjs/common';
import type {
  TeamRepository,
  TeamMember,
  TeamFilter,
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
} from '../domain/interfaces.js';
import type { UserRepository } from '../../identity/domain/interfaces.js';
import {
  AdminNotFoundException,
  InactiveAdminException,
} from '../domain/exceptions.js';

@Injectable()
export class TeamService {
  constructor(
    @Inject('TeamRepository') private readonly teamRepository: TeamRepository,
    @Inject('UserRepository') private readonly userRepository: UserRepository,
  ) {}

  async listMembers(filters: TeamFilter): Promise<TeamMember[]> {
    return this.teamRepository.findAll(filters);
  }

  async getMember(id: string): Promise<TeamMember> {
    const member = await this.teamRepository.findById(id);
    if (!member) {
      throw new AdminNotFoundException('Administrateur', id);
    }
    return member;
  }

  async invite(input: CreateTeamMemberInput): Promise<TeamMember> {
    const existing = await this.teamRepository.findByEmail(input.email);
    if (existing) {
      throw new Error(`Un administrateur avec l'email ${input.email} existe d\u00e9j\u00e0.`);
    }
    return this.teamRepository.create(input);
  }

  async updateRoles(id: string, input: UpdateTeamMemberInput): Promise<TeamMember> {
    const existing = await this.teamRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Administrateur', id);
    }
    return this.teamRepository.update(id, input);
  }

  async deactivate(id: string): Promise<void> {
    const existing = await this.teamRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Administrateur', id);
    }
    if (!existing.isActive) {
      throw new InactiveAdminException();
    }
    // Deactivate on both the admin table and the Guardian table
    // so that login (which reads Guardian) also reflects the deactivation.
    await this.teamRepository.deactivate(id);
    await this.userRepository.update({
      where: { id },
      data: { status: 'suspended' },
    });
    await this.teamRepository.revokeAllSessions(id);
  }

  async reactivate(id: string): Promise<void> {
    const existing = await this.teamRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Administrateur', id);
    }
    await this.teamRepository.reactivate(id);
    await this.userRepository.update({
      where: { id },
      data: { status: 'active' },
    });
  }
}
