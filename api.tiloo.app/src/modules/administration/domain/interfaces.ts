export interface AdminRepository {
  findAllFamilies(filters: AdminFamilyFilter): Promise<Family[]>;
  findFamilyById(id: string): Promise<Family | null>;
  suspendFamily(familyId: string, motif: string, actor: AdminActor): Promise<void>;
  reactivateFamily(familyId: string, motif: string, actor: AdminActor): Promise<void>;
  findDevicesByFamily(familyId: string): Promise<Device[]>;
  revokeDevice(deviceId: string, motif: string, actor: AdminActor): Promise<void>;
  findAllAuditLogs(filters: AdminAuditFilter): Promise<AuditLogEntry[]>;
  countStats(filters: StatsFilter): Promise<StatsResult>;
  countAllStats(minFamilies?: number): Promise<Record<StatsIndicator, StatsResult>>;
}

export interface AdminActor {
  userId: string;
  email: string;
  ip?: string;
}

export interface Family {
  id: string;
  emailMasked: string;
  accountState: 'active' | 'suspended';
  devices: Device[];
  lastSyncAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Device {
  id: string;
  name: string;
  version?: string;
  syncStatus: string | null;
  familyId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminFamilyFilter {
  search?: string;
  isSuspended?: boolean;
  limit?: number;
  offset?: number;
}

export interface AuditLogEntry {
  id: string;
  auteurId: string;
  auteurEmail: string;
  action: string;
  cible: string;
  motif?: string;
  date: Date;
  ip?: string;
}

export interface AdminAuditFilter {
  auteurId?: string;
  action?: string;
  cible?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export interface StatsFilter {
  indicator: string;
  minFamilies?: number;
}

export type StatsIndicator =
  | 'total_families'
  | 'total_enfants'
  | 'total_appareils'
  | 'familles_actives_30j'
  | 'autorisations_retirees';

export interface StatsResult {
  value: number;
  masked: boolean;
  periodeCalcul: string;
  dateDerniereActualisation: Date;
}

// --- Team ---

export interface TeamMember {
  id: string;
  email: string;
  roles: string[];
  isActive: boolean;
  accountType: 'parent' | 'admin';
  mfaEnabled: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamFilter {
  isActive?: boolean;
  limit?: number;
  offset?: number;
}

export interface InviteAdminInput {
  email: string;
  roles: string[];
}

export interface UpdateRolesInput {
  roles: string[];
}

export interface TeamRepository {
  findAll(filters: TeamFilter): Promise<TeamMember[]>;
  findById(id: string): Promise<TeamMember | null>;
  findByEmail(email: string): Promise<TeamMember | null>;
  create(data: CreateTeamMemberInput): Promise<TeamMember>;
  update(id: string, data: UpdateTeamMemberInput): Promise<TeamMember>;
  deactivate(id: string): Promise<void>;
  reactivate(id: string): Promise<void>;
}

export interface CreateTeamMemberInput {
  email: string;
  roles: string[];
}

export interface UpdateTeamMemberInput {
  roles?: string[];
  isActive?: boolean;
  mfaEnabled?: boolean;
  mfaSecret?: string;
  accountType?: 'parent' | 'admin';
}

// --- Content (educational) ---

export interface ContentItem {
  id: string;
  title: string;
  description?: string;
  category: string;
  ageBand: string;
  language: string;
  url: string;
  rightsProof?: string;
  status: 'brouillon' | 'relecture' | 'publie' | 'retire';
  previewUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  withdrawnAt?: Date;
}

export interface ContentFilter {
  status?: string;
  ageBand?: string;
  category?: string;
  language?: string;
  limit?: number;
  offset?: number;
}

export interface CreateContentInput {
  title: string;
  description?: string;
  category: string;
  ageBand: string;
  language: string;
  url: string;
  rightsProof?: string;
}

export interface UpdateContentInput {
  title?: string;
  description?: string;
  category?: string;
  ageBand?: string;
  language?: string;
  url?: string;
  rightsProof?: string;
  status?: 'brouillon' | 'relecture' | 'publie' | 'retire';
}

export interface ContentRepository {
  findAll(filters: ContentFilter): Promise<ContentItem[]>;
  findById(id: string): Promise<ContentItem | null>;
  create(data: CreateContentInput): Promise<ContentItem>;
  update(id: string, data: UpdateContentInput): Promise<ContentItem>;
  delete(id: string): Promise<void>;
  publish(id: string, userId: string): Promise<ContentItem>;
  withdraw(id: string, userId: string): Promise<ContentItem>;
}

// --- Sites ---

export interface Site {
  id: string;
  name: string;
  url: string;
  ageBand: string;
  category: string;
  status: 'propose' | 'signale' | 'retire';
  reportCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SiteFilter {
  status?: string;
  ageBand?: string;
  category?: string;
  limit?: number;
  offset?: number;
}

export interface CreateSiteInput {
  name: string;
  url: string;
  ageBand: string;
  category: string;
}

export interface UpdateSiteInput {
  name?: string;
  url?: string;
  ageBand?: string;
  category?: string;
  status?: 'propose' | 'signale' | 'retire';
}

export interface SiteReport {
  id: string;
  siteId: string;
  reporterId?: string;
  reason: string;
  status: 'ouvert' | 'traite' | 'rejete';
  createdAt: Date;
  processedAt?: Date;
}

export interface SiteRepository {
  findAll(filters: SiteFilter): Promise<Site[]>;
  findById(id: string): Promise<Site | null>;
  create(data: CreateSiteInput): Promise<Site>;
  update(id: string, data: UpdateSiteInput): Promise<Site>;
  delete(id: string): Promise<void>;
  findReports(filters: SiteReportFilter): Promise<SiteReport[]>;
  processReport(reportId: string, status: 'traite' | 'rejete', userId: string): Promise<SiteReport>;
}

export interface SiteReportFilter {
  siteId?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

// --- Support tickets ---

export interface Ticket {
  id: string;
  title: string;
  description: string;
  familyId?: string;
  status: 'ouvert' | 'en_cours' | 'resolu';
  assigneeId?: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

export interface TicketFilter {
  status?: string;
  assigneeId?: string;
  limit?: number;
  offset?: number;
}

export interface CreateTicketInput {
  title: string;
  description: string;
  familyId?: string;
  assigneeId?: string;
  createdById: string;
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  status?: 'ouvert' | 'en_cours' | 'resolu';
  assigneeId?: string;
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  authorId: string;
  authorEmail: string;
  message: string;
  createdAt: Date;
}

export interface CreateTicketResponseInput {
  ticketId: string;
  message: string;
}

export interface TicketRepository {
  findAll(filters: TicketFilter): Promise<Ticket[]>;
  findById(id: string): Promise<Ticket | null>;
  create(data: CreateTicketInput): Promise<Ticket>;
  update(id: string, data: UpdateTicketInput): Promise<Ticket>;
  findResponses(ticketId: string): Promise<TicketResponse[]>;
  createResponse(data: CreateTicketResponseInput, authorId: string, authorEmail: string): Promise<TicketResponse>;
}

// --- Compliance / RGPD ---

export interface ComplianceRequest {
  id: string;
  type: 'access' | 'rectification' | 'opposition' | 'erasure' | 'export';
  requesterId: string;
  requesterEmail: string;
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  motif?: string;
  identityVerified: boolean;
  executedAt?: Date;
  proofOfExecution?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ComplianceRequestFilter {
  type?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

export interface CreateComplianceRequestInput {
  type: 'access' | 'rectification' | 'opposition' | 'erasure' | 'export';
  requesterId: string;
  requesterEmail: string;
  motif?: string;
}

export interface UpdateComplianceRequestInput {
  status?: 'pending' | 'in_progress' | 'completed' | 'rejected';
  identityVerified?: boolean;
  executedAt?: Date;
  proofOfExecution?: string;
  motif?: string;
}

export interface ComplianceRequestRepository {
  findAll(filters: ComplianceRequestFilter): Promise<ComplianceRequest[]>;
  findById(id: string): Promise<ComplianceRequest | null>;
  create(data: CreateComplianceRequestInput): Promise<ComplianceRequest>;
  update(id: string, data: UpdateComplianceRequestInput): Promise<ComplianceRequest>;
}

export interface RetentionPolicy {
  dataType: string;
  durationDays: number;
  lastPurgeAt?: Date;
}

export interface TermsVersion {
  id: string;
  type: 'cgu' | 'confidentialite';
  version: string;
  content: string;
  effectiveFrom: Date;
}

export interface AcceptanceProof {
  id: string;
  userId: string;
  termsVersionId: string;
  acceptedAt: Date;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'ouvert' | 'en_cours' | 'resolu';
  reportedAt: Date;
  resolvedAt?: Date;
}

export interface Provider {
  id: string;
  name: string;
  hostingCountry: string;
  service: string;
}

export interface ComplianceRepository {
  findRetentionPolicies(): Promise<RetentionPolicy[]>;
  findTermsVersions(): Promise<TermsVersion[]>;
  findAcceptanceProofs(versionId?: string): Promise<AcceptanceProof[]>;
  findIncidents(): Promise<Incident[]>;
  findProviders(): Promise<Provider[]>;
  createIncident(data: CreateIncidentInput): Promise<Incident>;
}

export interface CreateIncidentInput {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

// --- Operations ---

export interface HealthStatus {
  service: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTimeMs: number;
  lastChecked: Date;
}

export interface SyncStatus {
  deviceId: string;
  lastSyncAt: Date;
  pendingEvents: number;
  errors: number;
}

export interface NotificationStatus {
  provider: string;
  status: 'healthy' | 'degraded' | 'down';
  lastSentAt?: Date;
}

export interface BackupStatus {
  id: string;
  type: 'full' | 'incremental';
  status: 'success' | 'failed' | 'in_progress';
  startedAt: Date;
  completedAt?: Date;
  sizeBytes?: number;
}

export interface RestoreTest {
  id: string;
  status: 'success' | 'failed';
  testedAt: Date;
  notes?: string;
}

export interface DeviceVersion {
  version: string;
  deviceCount: number;
  isMinimumRequired: boolean;
}

export interface CompatibleDevice {
  model: string;
  osVersion: string;
  supported: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  publishedAt: Date;
  expiresAt?: Date;
}

export interface OperationsRepository {
  findHealthStatus(): Promise<HealthStatus[]>;
  findSyncStatus(): Promise<SyncStatus[]>;
  findNotificationStatus(): Promise<NotificationStatus[]>;
  findBackups(): Promise<BackupStatus[]>;
  findRestoreTests(): Promise<RestoreTest[]>;
  findDeviceVersions(): Promise<DeviceVersion[]>;
  findCompatibleDevices(): Promise<CompatibleDevice[]>;
  createAnnouncement(data: CreateAnnouncementInput): Promise<Announcement>;
}

export interface CreateAnnouncementInput {
  title: string;
  message: string;
  expiresAt?: Date;
}

// --- Audit service (write side) ---

export interface AuditService {
  log(action: string, cible: string, auteurId: string, auteurEmail: string, motif?: string, ip?: string, details?: any): Promise<void>;
}
