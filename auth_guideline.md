TILOO : modifications pour l’authentification
API NestJS et application parent Nuxt. Code non testé : à appliquer sur une branche Git, dans l’ordre.
Périmètre : démarrage Firebase, connexion des parents, guards, famille, enfants et appareils. Les points restants sont listés à la fin.
1. Base de données (Supabase, éditeur SQL)
Vos requêtes SQL ne correspondent pas à schema.prisma. Vérifiez d’abord que les tables users, family, child et device n’existent pas déjà avec d’autres colonnes : if not exists ne les modifierait pas.
create table if not exists family (
  id uuid primary key default gen_random_uuid(),
  name text,
  timezone text not null default 'Africa/Abidjan',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text unique not null,
  email text unique not null,
  email_verified boolean not null default false,
  phone_number text,
  display_name text,
  photo_url text,
  status text not null default 'active',
  mfa_enabled boolean not null default false,
  mfa_secret text,
  mfa_type text,
  family_id uuid references family(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table if not exists child (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references family(id),
  pseudonym text not null,
  avatar text,
  age_band text not null,
  language text not null default 'fr',
  profile_code text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists device (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references family(id),
  name text not null,
  device_token text unique not null,
  is_active boolean not null default true,
  last_sync_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
2. API : Firebase
Appliquez le nouveau firebase-admin.service.ts donné dans la conversation, puis npm install firebase-admin (Node 22 minimum).
src/modules/identity/infrastructure/firebase-admin.module.ts, liste providers :
providers: [
  FirebaseAdminService,
  { provide: 'FIREBASE_ADMIN', useExisting: FirebaseAdminService },
],
3. API : guards d’authentification
src/shared/presentation/interfaces/authenticated-request.interface.ts, ajoutez dans user :
firebaseUid?: string;
emailVerified?: boolean;
Nouveau fichier src/modules/identity/infrastructure/firebase-token.guard.ts (vérifie le token seulement) :
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class FirebaseTokenGuard implements CanActivate {
  constructor(private readonly firebaseAdmin: FirebaseAdminService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw this.unauthorized('TOKEN_MISSING');

    try {
      const token = await this.firebaseAdmin.verifyIdToken(header.substring(7));
      request.user = {
        sub: token.uid,
        firebaseUid: token.uid,
        email: token.email ?? '',
        emailVerified: token.email_verified ?? false,
        role: 'user',
        familyId: '',
        type: 'firebase',
      };
      return true;
    } catch {
      throw this.unauthorized('TOKEN_INVALID');
    }
  }

  private unauthorized(code: string) {
    return new Rfc9457Exception({
      type: 'https://api.tiloo.app/errors/unauthorized',
      title: 'Unauthorized',
      status: 401,
      detail: 'Token Firebase manquant ou invalide.',
      code,
    });
  }
}
Remplacez src/modules/identity/infrastructure/firebase-auth.guard.ts (ajoute l’utilisateur en base et sa famille) :
import { Injectable, ExecutionContext, Inject } from '@nestjs/common';
import { FirebaseAdminService } from './firebase-admin.service.js';
import { FirebaseTokenGuard } from './firebase-token.guard.js';
import type { UserRepository } from '../domain/interfaces.js';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class FirebaseAuthGuard extends FirebaseTokenGuard {
  constructor(
    firebaseAdmin: FirebaseAdminService,
    @Inject('UserRepository') private readonly users: UserRepository,
  ) {
    super(firebaseAdmin);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    await super.canActivate(context);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = await this.users.findByFirebaseUid(request.user!.firebaseUid!);

    if (!user || user.status !== 'active') {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/forbidden',
        title: 'Forbidden',
        status: 403,
        detail: 'Compte inconnu ou désactivé.',
        code: 'ACCOUNT_NOT_ALLOWED',
      });
    }

    request.user = { ...request.user!, sub: user.id, familyId: user.familyId ?? '' };
    return true;
  }
}
src/modules/identity/identity.module.ts :
• Importez Global et ajoutez @Global() au-dessus de @Module.
• Ajoutez FirebaseTokenGuard dans providers.
• Ajoutez FirebaseTokenGuard et FirebaseAuthGuard dans exports.
4. API : utilisateurs et synchronisation
src/modules/identity/domain/interfaces.ts : ajoutez familyId?: string; dans User, puis dans UserRepository :
createWithFamily(data: CreateUserInput): Promise<User>;
linkFirebaseUid(id: string, firebaseUid: string): Promise<User>;
src/modules/identity/infrastructure/prisma-user.repository.ts : ajoutez familyId: record.family_id, dans mapToDomain, puis ces méthodes :
async createWithFamily(data: CreateUserInput): Promise<User> {
  const result = await this.pool.query(
    `WITH f AS (INSERT INTO family DEFAULT VALUES RETURNING id)
     INSERT INTO users (firebase_uid, email, email_verified, family_id)
     SELECT $1, $2, $3, id FROM f RETURNING *`,
    [data.firebaseUid, data.email, data.emailVerified ?? false],
  );
  return this.mapToDomain(result.rows[0]);
}

async linkFirebaseUid(id: string, firebaseUid: string): Promise<User> {
  const result = await this.pool.query(
    'UPDATE users SET firebase_uid = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [firebaseUid, id],
  );
  return this.mapToDomain(result.rows[0]);
}
src/shared/infrastructure/database/base.repository.ts : update réutilise $1 dans le WHERE. Corrigez ainsi :
// dans update() : calculer le décalage avant le WHERE
const conditions = this.buildWhere(where, Object.keys(data).length);

// signature et compteur de buildWhere
private buildWhere(where: any, offset = 0): string {
  // ...
  let paramIndex = offset + 1;
src/modules/identity/application/auth.service.ts : importez EmailNotVerifiedException depuis ../domain/exceptions.js et remplacez syncFirebase :
async syncFirebase(input: SyncFirebaseInput): Promise<SyncFirebaseOutput> {
  const known = await this.userRepository.findByFirebaseUid(input.firebaseUid);
  const existing = known ?? (await this.userRepository.findByEmail(input.email));

  if (!existing) {
    const user = await this.userRepository.createWithFamily(input);
    return { user, isNewUser: true };
  }
  if (existing.status === 'deleted') throw new UserNotFoundException();
  if (existing.status === 'suspended') throw new InactiveAccountException();
  if (known) return { user: known, isNewUser: false };

  // Rattacher un compte existant exige un e-mail vérifié
  if (!input.emailVerified) throw new EmailNotVerifiedException();
  const user = await this.userRepository.linkFirebaseUid(existing.id, input.firebaseUid);
  return { user, isNewUser: false };
}
src/modules/identity/presentation/auth.controller.ts : importez FirebaseTokenGuard et remplacez la route sync. L’identité vient désormais du token, plus du corps de la requête.
@Post('sync')
@UseGuards(FirebaseTokenGuard)
@ApiBearerAuth()
@HttpCode(HttpStatus.OK)
async syncFirebase(@Request() req: AuthenticatedRequest) {
  const { user, isNewUser } = await this.authService.syncFirebase({
    firebaseUid: req.user!.firebaseUid!,
    email: req.user!.email,
    emailVerified: req.user!.emailVerified,
  });
  return {
    guardian: { id: user.id, email: user.email, role: 'PARENT', isActive: user.status === 'active' },
    isNewUser,
  };
}
5. API : routes d’administration
src/modules/administration/administration.module.ts : supprimez les trois blocs { provide: APP_GUARD, ... } et les imports devenus inutiles (APP_GUARD, les trois guards).
Dans src/modules/administration/presentation/, pour family, team, dashboard, content, site, ticket, compliance, audit, operations et mfa (*.controller.ts) :
import { AdminRoleGuard } from '../../identity/infrastructure/admin-role.guard.js';

@UseGuards(FirebaseAuthGuard, AdminRoleGuard, PermissionsGuard)
6. API : famille, enfants, appareils
Ces dépôts s’appellent eux-mêmes dans create ou delete (boucle infinie). Remplacez-les.
src/modules/families/infrastructure/prisma-family.repository.ts :
import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type { FamilyRepository, Family, CreateFamilyInput, UpdateFamilyInput } from '../domain/interfaces.js';

const COLS = `f.id, f.name, f.timezone, f.created_at AS "createdAt", f.updated_at AS "updatedAt"`;

@Injectable()
export class PrismaFamilyRepository implements FamilyRepository {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL });

  async findById(id: string): Promise<Family | null> {
    const r = await this.pool.query(`SELECT ${COLS} FROM family f WHERE f.id = $1`, [id]);
    return r.rows[0] ?? null;
  }

  async findByGuardian(userId: string): Promise<Family | null> {
    const r = await this.pool.query(
      `SELECT ${COLS} FROM family f JOIN users u ON u.family_id = f.id WHERE u.id = $1`,
      [userId],
    );
    return r.rows[0] ?? null;
  }

  async create(data: CreateFamilyInput): Promise<Family> {
    const r = await this.pool.query(
      `INSERT INTO family AS f (name, timezone) VALUES ($1, $2) RETURNING ${COLS}`,
      [data.name, data.timezone],
    );
    return r.rows[0];
  }

  async update({ where, data }: { where: { id: string }; data: UpdateFamilyInput }): Promise<Family> {
    const r = await this.pool.query(
      `UPDATE family AS f SET name = COALESCE($1, f.name), timezone = COALESCE($2, f.timezone),
       updated_at = NOW() WHERE f.id = $3 RETURNING ${COLS}`,
      [data.name, data.timezone, where.id],
    );
    return r.rows[0];
  }
}
src/modules/children/infrastructure/prisma-child.repository.ts :
import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type { ChildRepository, Child, CreateChildInput, UpdateChildInput } from '../domain/interfaces.js';

const COLS = `id, family_id AS "familyId", pseudonym, avatar, age_band AS "ageBand", language,
  profile_code AS "profileCode", is_active AS "isActive", created_at AS "createdAt", updated_at AS "updatedAt"`;

@Injectable()
export class PrismaChildRepository implements ChildRepository {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL });

  async findById(id: string): Promise<Child | null> {
    const r = await this.pool.query(`SELECT ${COLS} FROM child WHERE id = $1`, [id]);
    return r.rows[0] ?? null;
  }

  async findByFamily(familyId: string): Promise<Child[]> {
    const r = await this.pool.query(`SELECT ${COLS} FROM child WHERE family_id = $1`, [familyId]);
    return r.rows;
  }

  async create(d: CreateChildInput): Promise<Child> {
    const r = await this.pool.query(
      `INSERT INTO child (family_id, pseudonym, avatar, age_band, language)
       VALUES ($1, $2, $3, $4, $5) RETURNING ${COLS}`,
      [d.familyId, d.pseudonym, d.avatar, d.ageBand, d.language],
    );
    return r.rows[0];
  }

  async update({ where, data }: { where: { id: string }; data: UpdateChildInput }): Promise<Child> {
    const r = await this.pool.query(
      `UPDATE child SET pseudonym = COALESCE($1, pseudonym), avatar = COALESCE($2, avatar),
       age_band = COALESCE($3, age_band), language = COALESCE($4, language),
       is_active = COALESCE($5, is_active), updated_at = NOW() WHERE id = $6 RETURNING ${COLS}`,
      [data.pseudonym, data.avatar, data.ageBand, data.language, data.isActive, where.id],
    );
    return r.rows[0];
  }

  async delete(id: string): Promise<void> {
    await this.pool.query('DELETE FROM child WHERE id = $1', [id]);
  }
}
src/modules/devices/infrastructure/prisma-device.repository.ts :
import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type { DeviceRepository, Device, CreateDeviceInput } from '../domain/interfaces.js';

const COLS = `id, family_id AS "familyId", name, device_token AS "deviceToken", is_active AS "isActive",
  last_sync_at AS "lastSyncAt", created_at AS "createdAt", updated_at AS "updatedAt"`;

@Injectable()
export class PrismaDeviceRepository implements DeviceRepository {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL });

  async findById(id: string): Promise<Device | null> {
    const r = await this.pool.query(`SELECT ${COLS} FROM device WHERE id = $1`, [id]);
    return r.rows[0] ?? null;
  }

  async findByFamily(familyId: string): Promise<Device[]> {
    const r = await this.pool.query(`SELECT ${COLS} FROM device WHERE family_id = $1`, [familyId]);
    return r.rows;
  }

  async create(d: CreateDeviceInput): Promise<Device> {
    const r = await this.pool.query(
      `INSERT INTO device (family_id, name, device_token) VALUES ($1, $2, $3) RETURNING ${COLS}`,
      [d.familyId, d.name, d.deviceToken],
    );
    return r.rows[0];
  }

  async delete(id: string): Promise<void> {
    await this.pool.query('DELETE FROM device WHERE id = $1', [id]);
  }
}
7. API : cloisonnement entre familles
Aujourd’hui, un parent connaissant un identifiant peut lire l’enfant d’une autre famille. Nouveau fichier src/shared/presentation/guards/family-ownership.guard.ts :
import { Injectable, CanActivate, ExecutionContext, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service.js';

@Injectable()
export class FamilyOwnershipGuard implements CanActivate {
  constructor(private readonly db: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { params, user } = context.switchToHttp().getRequest();
    for (const [param, table] of [['childId', 'child'], ['deviceId', 'device']]) {
      if (!params[param]) continue;
      const r = await this.db.query(
        `SELECT 1 FROM ${table} WHERE id = $1 AND family_id = $2`,
        [params[param], user.familyId],
      );
      if (r.rows.length === 0) throw new NotFoundException();
    }
    return true;
  }
}
Ajoutez @UseGuards(FirebaseAuthGuard, FamilyOwnershipGuard) sur :
• children/presentation/children.controller.ts
• devices/presentation/devices.controller.ts
• policies/presentation/policies.controller.ts
• applications/presentation/applications.controller.ts (les deux classes)
• screen-time/presentation/screen-time.controller.ts
8. Front parent : configuration
Dans parents.tiloo.app, lancez npm install firebase. Dans la console Firebase, activez les fournisseurs E-mail/mot de passe et Google.
package.json (le port 3000 est pris par l’API, et le CORS autorise 3002) :
"dev": "nuxt dev --port 3002",
.env :
NUXT_PUBLIC_API_BASE=http://localhost:3000
NUXT_PUBLIC_FIREBASE_API_KEY=
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NUXT_PUBLIC_FIREBASE_PROJECT_ID=
NUXT_PUBLIC_FIREBASE_APP_ID=
nuxt.config.ts : ajoutez ssr: false, à la racine, et dans runtimeConfig.public :
firebase: { apiKey: '', authDomain: '', projectId: '', appId: '' },
Nouveau fichier app/plugins/firebase.client.ts :
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export default defineNuxtPlugin(async () => {
  const app = initializeApp({ ...useRuntimeConfig().public.firebase });
  const auth = getAuth(app);
  await auth.authStateReady();

  if (auth.currentUser) {
    try {
      await useAuthStore().sync(auth.currentUser);
    } catch {
      await auth.signOut();
    }
  }
  return { provide: { firebaseAuth: auth } };
});
9. Front parent : API et store
app/utils/api.ts : remplacez tout l’objet authApi et retirez les types inutilisés de l’import.
export const authApi = {
  sync: (idToken: string) =>
    apiRequest<{ guardian: GuardianDto; isNewUser: boolean }>('/auth/sync', {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    }),
};
L’import devient import type { GuardianDto, ErrorResponse } from '~/types/api';.
Remplacez app/stores/auth.ts :
import { defineStore } from 'pinia';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import type { GuardianDto } from '~/types/api';
import { authApi } from '~/utils/api';

const auth = () => useNuxtApp().$firebaseAuth as Auth;

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
  'auth/email-already-in-use': 'Un compte avec cette adresse e-mail existe déjà.',
  'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
};

export const useAuthStore = defineStore('auth', {
  state: () => ({
    guardian: null as GuardianDto | null,
    isLoading: false,
    error: null as string | null,
  }),
  getters: {
    isAuthenticated: (s) => s.guardian !== null,
    guardianEmail: (s) => s.guardian?.email ?? null,
    guardianRole: (s) => s.guardian?.role ?? null,
    guardianId: (s) => s.guardian?.id ?? null,
  },
  actions: {
    async sync(user: User) {
      const { guardian } = await authApi.sync(await user.getIdToken());
      this.guardian = guardian;
    },
    async run(action: () => Promise<unknown>) {
      this.isLoading = true;
      this.error = null;
      try {
        await action();
      } catch (err: any) {
        this.error = MESSAGES[err.code] ?? 'Une erreur est survenue.';
        throw err;
      } finally {
        this.isLoading = false;
      }
    },
    login(email: string, password: string) {
      return this.run(async () => {
        const { user } = await signInWithEmailAndPassword(auth(), email, password);
        await this.sync(user);
      });
    },
    register(email: string, password: string) {
      return this.run(async () => {
        const { user } = await createUserWithEmailAndPassword(auth(), email, password);
        await this.sync(user);
      });
    },
    loginWithGoogle() {
      return this.run(async () => {
        const { user } = await signInWithPopup(auth(), new GoogleAuthProvider());
        await this.sync(user);
      });
    },
    resetPassword(email: string) {
      return this.run(() => sendPasswordResetEmail(auth(), email));
    },
    async logout() {
      await signOut(auth());
      this.guardian = null;
    },
  },
});
10. Front parent : pages
app/pages/index.vue : dans le catch de handleLogin, mettez authError.value = authStore.error;. Remplacez loginWithGoogle :
async function loginWithGoogle() {
  authError.value = null;
  try {
    await authStore.loginWithGoogle();
    await navigateTo('/tableau-de-bord');
  } catch {
    authError.value = authStore.error;
  }
}
app/pages/inscription.vue : dans le catch de handleRegister, mettez authError.value = authStore.error;.
app/pages/mot-de-passe-oublie.vue : remplacez l’import de authApi par const authStore = useAuthStore();, puis le bloc try / catch / finally :
try {
  await authStore.resetPassword(resetForm.value.email);
  resetSent.value = true;
} catch {
  authError.value = authStore.error;
} finally {
  isLoading.value = false;
}
Ce qui reste à faire
• Les autres dépôts (politiques, applications, temps d’écran, commandes, notifications, etc.) ont les mêmes problèmes de noms de colonnes ou de récursion.
• Les routes par ruleId, grantId, commandId, ainsi que synchronisation, activités, notifications et audit, ne vérifient pas encore la famille. Il en va de même des identifiants envoyés dans le corps des requêtes. Ne mettez pas l’API en production avant.
• AdminPermissionService transmet un nom de rôle là où un identifiant est attendu.
• Les pages du tableau de bord affichent encore des données simulées.