import { Injectable, Inject } from '@nestjs/common';
import { ConflictException } from '@nestjs/common';
import type {
  TeamRepository,
  TeamMember,
  TeamFilter,
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
} from '../domain/interfaces.js';
import {
  AdminNotFoundException,
  InactiveAdminException,
} from '../domain/exceptions.js';

@Injectable()
export class TeamService {
  constructor(
    @Inject('TeamRepository') private readonly teamRepository: TeamRepository,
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
      if (existing.roles.length > 0) {
        throw new ConflictException(`Un administrateur avec l'email ${input.email} existe d\u00e9j\u00e0.`);
      }
      if (existing.accountType !== 'admin') {
        throw new ConflictException(`Le compte ${input.email} est un compte parent et ne peut pas devenir administrateur.`);
      }
      return this.teamRepository.update(existing.id, { roles: input.roles, accountType: 'admin' });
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
    await this.teamRepository.deactivate(id);
  }

  async reactivate(id: string): Promise<void> {
    const existing = await this.teamRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Administrateur', id);
    }
    await this.teamRepository.reactivate(id);
  }
}
