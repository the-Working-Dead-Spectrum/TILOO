import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TeamService } from '../application/team.service.js';
import {
  TeamMemberDto,
  InviteAdminDto,
  UpdateRolesDto,
} from './dtos/administration.dto.js';
import { ValidationPipe } from '../../../shared/presentation/pipes/validation.pipe.js';
import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';
import { RequirePermission } from '../guards/require-permission.decorator.js';
import { RequireMFA } from '../guards/require-mfa.decorator.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { ADMIN_PERMISSIONS } from '../common/permissions.js';

@ApiTags('admin - \u00e9quipe et habilitations')
@Controller('api/v1/admin/team')
@UseGuards(FirebaseAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des administrateurs' })
  @ApiResponse({ status: 200, type: [TeamMemberDto] })
  @RequirePermission(ADMIN_PERMISSIONS.TEAM_READ)
  async list(
    @Query('isActive') isActive?: string,
  ): Promise<TeamMemberDto[]> {
    return this.teamService.listMembers({
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'D\u00e9tail d\u2019un administrateur' })
  @ApiResponse({ status: 200, type: TeamMemberDto })
  @RequirePermission(ADMIN_PERMISSIONS.TEAM_READ)
  async get(@Param('id') id: string): Promise<TeamMemberDto> {
    return this.teamService.getMember(id);
  }

  @Post('invitations')
  @ApiOperation({ summary: 'Inviter un administrateur' })
  @ApiResponse({ status: 201, type: TeamMemberDto })
  @RequirePermission(ADMIN_PERMISSIONS.TEAM_INVITE)
  @RequireMFA()
  async invite(
    @Body(new ValidationPipe()) dto: InviteAdminDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<TeamMemberDto> {
    const { email, roles } = dto;
    const passwordHash = 'pending-invitation';
    const familyId = req.user!.familyId;
    return this.teamService.invite({ email, roles, passwordHash, familyId });
  }

  @Patch(':id/roles')
  @ApiOperation({ summary: 'Attribuer ou retirer des r\u00f4les' })
  @ApiResponse({ status: 200, type: TeamMemberDto })
  @RequirePermission(ADMIN_PERMISSIONS.TEAM_MANAGE_ROLES)
  @RequireMFA()
  async updateRoles(
    @Param('id') id: string,
    @Body(new ValidationPipe()) dto: UpdateRolesDto,
  ): Promise<TeamMemberDto> {
    return this.teamService.updateRoles(id, { roles: dto.roles });
  }

  @Patch(':id/deactivate')
  @ApiOperation({ summary: 'D\u00e9sactiver un administrateur' })
  @ApiResponse({ status: 200, description: 'Administrateur d\u00e9sactiv\u00e9' })
  @RequirePermission(ADMIN_PERMISSIONS.TEAM_DEACTIVATE)
  @RequireMFA()
  async deactivate(@Param('id') id: string): Promise<void> {
    return this.teamService.deactivate(id);
  }

  @Patch(':id/reactivate')
  @ApiOperation({ summary: 'R\u00e9activer un administrateur' })
  @ApiResponse({ status: 200, description: 'Administrateur r\u00e9activ\u00e9' })
  @RequirePermission(ADMIN_PERMISSIONS.TEAM_DEACTIVATE)
  @RequireMFA()
  async reactivate(@Param('id') id: string): Promise<void> {
    return this.teamService.reactivate(id);
  }
}
