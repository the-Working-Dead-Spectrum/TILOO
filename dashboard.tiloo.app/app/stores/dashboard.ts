import { defineStore } from 'pinia';
import type {
  KpiDto,
  HealthStatusDto,
  SyncStatusDto,
  NotificationStatusDto,
  BackupStatusDto,
  RestoreTestDto,
  DeviceVersionDto,
  CompatibleDeviceDto,
  AnnouncementDto,
} from '~/types/api';
import { dashboardApi, ApiError } from '~/utils/api';

interface DashboardState {
  // Décision — KPI
  kpis: KpiDto[];
  kpisLoading: boolean;
  kpisError: string | null;

  // Opération — santé
  health: HealthStatusDto[];
  healthLoading: boolean;
  healthError: string | null;

  // Opération — synchronisation
  sync: SyncStatusDto[];
  syncLoading: boolean;
  syncError: string | null;

  // Opération — notifications
  notifications: NotificationStatusDto[];
  notificationsLoading: boolean;
  notificationsError: string | null;

  // Opération — sauvegardes
  backups: BackupStatusDto[];
  backupsLoading: boolean;
  backupsError: string | null;

  // Opération — tests de restauration
  restoreTests: RestoreTestDto[];
  restoreTestsLoading: boolean;
  restoreTestsError: string | null;

  // Opération — versions
  deviceVersions: DeviceVersionDto[];
  deviceVersionsLoading: boolean;
  deviceVersionsError: string | null;

  // Opération — appareils compatibles
  compatibleDevices: CompatibleDeviceDto[];
  compatibleDevicesLoading: boolean;
  compatibleDevicesError: string | null;

  // Annonces de service
  announcements: AnnouncementDto[];
  announcementsLoading: boolean;
  announcementsError: string | null;
}

export const useDashboardStore = defineStore('dashboard', {
  state: (): DashboardState => ({
    kpis: [],
    kpisLoading: false,
    kpisError: null,

    health: [],
    healthLoading: false,
    healthError: null,

    sync: [],
    syncLoading: false,
    syncError: null,

    notifications: [],
    notificationsLoading: false,
    notificationsError: null,

    backups: [],
    backupsLoading: false,
    backupsError: null,

    restoreTests: [],
    restoreTestsLoading: false,
    restoreTestsError: null,

    deviceVersions: [],
    deviceVersionsLoading: false,
    deviceVersionsError: null,

    compatibleDevices: [],
    compatibleDevicesLoading: false,
    compatibleDevicesError: null,

    announcements: [],
    announcementsLoading: false,
    announcementsError: null
  }),

  getters: {
    // Décision — KPI agrégés
    totalFamilles: (state) =>
      state.kpis.find((k) => k.indicator === 'total_families')?.value ?? 0,
    totalEnfants: (state) =>
      state.kpis.find((k) => k.indicator === 'total_enfants')?.value ?? 0,
    totalAppareils: (state) =>
      state.kpis.find((k) => k.indicator === 'total_appareils')?.value ?? 0,
    famillesActives30j: (state) =>
      state.kpis.find((k) => k.indicator === 'familles_actives_30j')?.value ?? 0,
    autorisationsRetirees: (state) =>
      state.kpis.find((k) => k.indicator === 'autorisations_retirees')?.value ?? 0,

    // Décision — KPI masqués (seuil < 10 familles)
    kpisMaskes: (state) => state.kpis.filter((k) => k.masked),

    // Opération — services dégradés ou en panne
    servicesDegrades: (state) =>
      state.health.filter((h) => h.status !== 'healthy'),

    // Opération — appareils avec erreurs de sync
    appareilsEnErreur: (state) =>
      state.sync.filter((s) => s.errors > 0),

    // Opération — sauvegardes échouées
    backupsEchoues: (state) =>
      state.backups.filter((b) => b.status === 'failed'),

    // Opération — tests de restauration échoués
    restoreTestsEchoues: (state) =>
      state.restoreTests.filter((t) => t.status === 'failed'),

    // Opération — notifications dégradées
    notificationsDegradees: (state) =>
      state.notifications.filter((n) => n.status !== 'healthy')
  },

  actions: {
    // --- Décision : KPI ---

    async fetchKPIs() {
      this.kpisLoading = true;
      this.kpisError = null;

      try {
        this.kpis = await dashboardApi.getAllKPIs();
      } catch (err) {
        if (err instanceof ApiError) {
          this.kpisError = err.detail || 'Erreur lors du chargement des KPI.';
        } else {
          this.kpisError = 'Erreur lors du chargement des KPI.';
        }
        throw err;
      } finally {
        this.kpisLoading = false;
      }
    },

    async fetchKPI(indicator: string): Promise<KpiDto> {
      try {
        return await dashboardApi.getKPI(indicator);
      } catch (err) {
        if (err instanceof ApiError) {
          this.kpisError = err.detail || 'Erreur lors du chargement du KPI.';
        } else {
          this.kpisError = 'Erreur lors du chargement du KPI.';
        }
        throw err;
      }
    },

    // --- Opération : santé ---

    async fetchHealthStatus() {
      this.healthLoading = true;
      this.healthError = null;

      try {
        this.health = await dashboardApi.getHealthStatus();
      } catch (err) {
        if (err instanceof ApiError) {
          this.healthError = err.detail || 'Erreur lors du chargement de la santé des services.';
        } else {
          this.healthError = 'Erreur lors du chargement de la santé des services.';
        }
        throw err;
      } finally {
        this.healthLoading = false;
      }
    },

    // --- Opération : synchronisation ---

    async fetchSyncStatus() {
      this.syncLoading = true;
      this.syncError = null;

      try {
        this.sync = await dashboardApi.getSyncStatus();
      } catch (err) {
        if (err instanceof ApiError) {
          this.syncError = err.detail || 'Erreur lors du chargement du statut de synchronisation.';
        } else {
          this.syncError = 'Erreur lors du chargement du statut de synchronisation.';
        }
        throw err;
      } finally {
        this.syncLoading = false;
      }
    },

    // --- Opération : notifications ---

    async fetchNotificationStatus() {
      this.notificationsLoading = true;
      this.notificationsError = null;

      try {
        this.notifications = await dashboardApi.getNotificationStatus();
      } catch (err) {
        if (err instanceof ApiError) {
          this.notificationsError = err.detail || 'Erreur lors du chargement du statut des notifications.';
        } else {
          this.notificationsError = 'Erreur lors du chargement du statut des notifications.';
        }
        throw err;
      } finally {
        this.notificationsLoading = false;
      }
    },

    // --- Opération : sauvegardes ---

    async fetchBackups() {
      this.backupsLoading = true;
      this.backupsError = null;

      try {
        this.backups = await dashboardApi.getBackups();
      } catch (err) {
        if (err instanceof ApiError) {
          this.backupsError = err.detail || 'Erreur lors du chargement des sauvegardes.';
        } else {
          this.backupsError = 'Erreur lors du chargement des sauvegardes.';
        }
        throw err;
      } finally {
        this.backupsLoading = false;
      }
    },

    // --- Opération : tests de restauration ---

    async fetchRestoreTests() {
      this.restoreTestsLoading = true;
      this.restoreTestsError = null;

      try {
        this.restoreTests = await dashboardApi.getRestoreTests();
      } catch (err) {
        if (err instanceof ApiError) {
          this.restoreTestsError = err.detail || 'Erreur lors du chargement des tests de restauration.';
        } else {
          this.restoreTestsError = 'Erreur lors du chargement des tests de restauration.';
        }
        throw err;
      } finally {
        this.restoreTestsLoading = false;
      }
    },

    // --- Opération : versions d'appareils ---

    async fetchDeviceVersions() {
      this.deviceVersionsLoading = true;
      this.deviceVersionsError = null;

      try {
        this.deviceVersions = await dashboardApi.getDeviceVersions();
      } catch (err) {
        if (err instanceof ApiError) {
          this.deviceVersionsError = err.detail || 'Erreur lors du chargement des versions d\'appareils.';
        } else {
          this.deviceVersionsError = 'Erreur lors du chargement des versions d\'appareils.';
        }
        throw err;
      } finally {
        this.deviceVersionsLoading = false;
      }
    },

    // --- Opération : appareils compatibles ---

    async fetchCompatibleDevices() {
      this.compatibleDevicesLoading = true;
      this.compatibleDevicesError = null;

      try {
        this.compatibleDevices = await dashboardApi.getCompatibleDevices();
      } catch (err) {
        if (err instanceof ApiError) {
          this.compatibleDevicesError = err.detail || 'Erreur lors du chargement des appareils compatibles.';
        } else {
          this.compatibleDevicesError = 'Erreur lors du chargement des appareils compatibles.';
        }
        throw err;
      } finally {
        this.compatibleDevicesLoading = false;
      }
    },

    // --- Annonces de service ---

    async fetchAnnouncements() {
      // L'API announcements est en POST (création), on utilise une liste vide par défaut.
      // Le backend décide du contenu à afficher via l'endpoint GET s'il est ajouté plus tard.
      this.announcements = [];
      this.announcementsLoading = false;
      this.announcementsError = null;
    }
  }
});
