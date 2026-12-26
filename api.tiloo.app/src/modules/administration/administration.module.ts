import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PrismaService } from '../../shared/infrastructure/database/prisma.service.js';
import { IdentityModule } from '../identity/identity.module.js';

// Application services
import { FamilyService } from './application/family.service.js';
import { DashboardService } from './application/dashboard.service.js';
import { TeamService } from './application/team.service.js';
import { ContentService } from './application/content.service.js';
import { SiteService } from './application/site.service.js';
import { TicketService } from './application/ticket.service.js';
import { ComplianceService } from './application/compliance.service.js';
import { AdminAuditService } from './application/audit.service.js';
import { OperationsService } from './application/operations.service.js';
import { AdminPermissionService } from './application/admin-permission.service.js';
import { MfaService } from './application/mfa.service.js';

// Presentation controllers
import { FamilyController } from './presentation/family.controller.js';
import { TeamController } from './presentation/team.controller.js';
import { DashboardController } from './presentation/dashboard.controller.js';
import { ContentController } from './presentation/content.controller.js';
import { SiteController } from './presentation/site.controller.js';
import { TicketController } from './presentation/ticket.controller.js';
import { ComplianceController } from './presentation/compliance.controller.js';
import { AuditController } from './presentation/audit.controller.js';
import { OperationsController } from './presentation/operations.controller.js';
import { MfaController } from './presentation/mfa.controller.js';

// Infrastructure repositories
import { PrismaAdminRepository } from './infrastructure/prisma-administration.repository.js';
import { PrismaTeamRepository } from './infrastructure/prisma-team.repository.js';
import { PrismaContentRepository } from './infrastructure/prisma-content.repository.js';
import { PrismaSiteRepository } from './infrastructure/prisma-site.repository.js';
import { PrismaTicketRepository } from './infrastructure/prisma-ticket.repository.js';
import { PrismaComplianceRepository } from './infrastructure/prisma-compliance.repository.js';
import { PrismaOperationsRepository } from './infrastructure/prisma-operations.repository.js';

// Guards
import { PermissionsGuard } from './guards/permissions.guard.js';
import { AdminRoleGuard } from '../identity/infrastructure/admin-role.guard.js';
import { FirebaseAuthGuard } from '../identity/infrastructure/firebase-auth.guard.js';

@Module({
  imports: [IdentityModule],
  providers: [
    PrismaService,
    // Repositories
    { provide: 'AdminRepository', useClass: PrismaAdminRepository },
    { provide: 'TeamRepository', useClass: PrismaTeamRepository },
    { provide: 'ContentRepository', useClass: PrismaContentRepository },
    { provide: 'SiteRepository', useClass: PrismaSiteRepository },
    { provide: 'TicketRepository', useClass: PrismaTicketRepository },
    { provide: 'ComplianceRequestRepository', useClass: PrismaComplianceRepository },
    { provide: 'OperationsRepository', useClass: PrismaOperationsRepository },
    // Application services
    FamilyService,
    DashboardService,
    TeamService,
    ContentService,
    SiteService,
    TicketService,
    ComplianceService,
    AdminAuditService,
    OperationsService,
    AdminPermissionService,
    MfaService,
    // Guards
    {
      provide: APP_GUARD,
      useClass: FirebaseAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AdminRoleGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
  ],
  controllers: [
    FamilyController,
    TeamController,
    DashboardController,
    ContentController,
    SiteController,
    TicketController,
    ComplianceController,
    AuditController,
    OperationsController,
    MfaController,
  ],
  exports: [
    FamilyService,
    DashboardService,
    TeamService,
    ContentService,
    SiteService,
    TicketService,
    ComplianceService,
    AdminAuditService,
    OperationsService,
    AdminPermissionService,
    MfaService,
  ],
})
export class AdministrationModule {}
