#!/usr/bin/env python3
"""Correctifs TILOO. À lancer depuis le dossier qui contient api.tiloo.app et dashboard.tiloo.app.
Rien n'est écrit si un seul passage attendu est introuvable."""
import pathlib, sys

A, D = "api.tiloo.app/", "dashboard.tiloo.app/"
M = A + "src/modules/"
files, eol, errors = {}, {}, []

def load(p):
    if p not in files:
        try:
            raw = pathlib.Path(p).read_bytes().decode("utf-8")
        except FileNotFoundError:
            errors.append(f"fichier absent : {p}"); raw = ""
        eol[p] = "\r\n" if "\r\n" in raw else "\n"
        files[p] = raw.replace("\r\n", "\n")
    return files[p]

def sub(p, old, new, count=1):
    s = load(p); n = s.count(old)
    if n == 0 or (count and n != count):
        errors.append(f"{p} : {n} occurrence(s) de {old[:60]!r}")
    files[p] = s.replace(old, new)

guard_path = M + "identity/infrastructure/family.guard.ts"
if pathlib.Path(guard_path).exists():
    sys.exit("Correctifs déjà appliqués.")

# 1. Isolation : les routes parent exigent une famille
for c in ["children/presentation/children", "devices/presentation/devices",
          "commands/presentation/commands", "activities/presentation/activities",
          "notifications/presentation/notifications",
          "synchronization/presentation/synchronization", "audit/presentation/audit",
          "policies/presentation/policies", "applications/presentation/applications",
          "screen-time/presentation/screen-time"]:
    p = M + c + ".controller.ts"
    imp = "import { FirebaseAuthGuard } from '../../identity/infrastructure/firebase-auth.guard.js';\n"
    sub(p, imp, imp + "import { FamilyGuard } from '../../identity/infrastructure/family.guard.js';\n")
    sub(p, "@UseGuards(FirebaseAuthGuard)\n", "@UseGuards(FirebaseAuthGuard, FamilyGuard)\n", count=0)

# 2. Appartenance des appareils
for p, model in [(M + "notifications/infrastructure/prisma-notifications.repository.ts", "notification"),
                 (M + "activities/infrastructure/prisma-activities.repository.ts", "activity")]:
    sub(p, "import { Injectable } from '@nestjs/common';",
           "import { Injectable, NotFoundException } from '@nestjs/common';")
    a = f"    const record = await this.prisma.{model}.create({{"
    sub(p, a, """    if (data.familyId && data.deviceId) {
      const owned = await this.prisma.device.findFirst({
        where: { id: data.deviceId, familyId: data.familyId },
        select: { id: true },
      });
      if (!owned) throw new NotFoundException('Device not found');
    }
""" + a)

a = "    const existing = await this.commandAckRepository.findByCommandAndDevice(commandId, deviceId);"
sub(M + "commands/application/commands.service.ts", a, """    if (command.deviceId !== deviceId) {
      throw new NotFoundException('Command not found');
    }
""" + a)

# 3. Démarrage
sub(M + "administration/administration.module.ts",
    "    MfaService,\n    PermissionsGuard,", "    MfaService,\n    MfaProofService,\n    PermissionsGuard,")
p = A + "src/main.ts"
sub(p, "import { pathToFileURL } from 'node:url';", "import { fileURLToPath } from 'node:url';")
sub(p, "if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {",
"""const stripJs = (path: string) => path.replace(/\\.js$/, '');
if (process.argv[1] && stripJs(fileURLToPath(import.meta.url)) === stripJs(process.argv[1])) {""")
sub(A + "package.json", '"node dist/main"', '"node dist/main.js"')

# 4. Route des jetons push
p = M + "identity/identity.module.ts"
sub(p, "import { AuthController } from", "import { AuthController, PushTokenController } from")
sub(p, "controllers: [AuthController],", "controllers: [AuthController, PushTokenController],")

# 5. Validation
p = M + "audit/presentation/dtos/audit.dto.ts"
sub(p, "import { IsString, IsOptional, IsUUID, IsDateString } from 'class-validator';",
"""import { Type } from 'class-transformer';
import { IsString, IsOptional, IsUUID, IsDateString, IsInt, Min } from 'class-validator';""")
for name, mini in [("limit", 1), ("offset", 0)]:
    sub(p, f"  @IsOptional()\n  {name}?: number;",
           f"  @IsOptional()\n  @Type(() => Number)\n  @IsInt()\n  @Min({mini})\n  {name}?: number;")

sub(M + "education/presentation/dtos/education.dto.ts",
    "  @ApiPropertyOptional()\n  completedAt?: Date;",
    "  @ApiPropertyOptional()\n  @IsOptional()\n  @IsDateString()\n  completedAt?: Date;")

p = M + "administration/presentation/dtos/administration.dto.ts"
sub(p, "import { Type } from 'class-transformer';", "import { Transform, Type } from 'class-transformer';")
h = "  @IsNotEmpty()\n  search?: string;\n\n  @ApiPropertyOptional()\n  @IsOptional()\n"
sub(p, h + "  @IsBoolean()",
       h + "  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))\n  @IsBoolean()")
h = "  siteId?: string;\n\n  @ApiPropertyOptional()\n  @IsOptional()\n"
sub(p, h + "  @IsEnum(['propose', 'signale', 'retire'])", h + "  @IsEnum(['ouvert', 'traite', 'rejete'])")

# 6. Conformité
sub(p, "  @ApiPropertyOptional()\n  @IsOptional()\n  @IsBoolean()\n  identityVerified?: boolean;\n\n", "")
c = M + "administration/presentation/compliance.controller.ts"
sub(c, "      identityVerified: dto.identityVerified,\n", "")
h = "  @ApiResponse({ status: 201, type: IncidentDto })\n  @RequirePermission(ADMIN_PERMISSIONS.COMPLIANCE_INCIDENTS_"
sub(c, h + "READ)", h + "WRITE)")
p = M + "administration/common/permissions.ts"
a = "  COMPLIANCE_INCIDENTS_READ: 'compliance:incidents:read',\n"
sub(p, a, a + "  COMPLIANCE_INCIDENTS_WRITE: 'compliance:incidents:write',\n")
a = "    ADMIN_PERMISSIONS.COMPLIANCE_INCIDENTS_READ,\n"
sub(p, a, a + "    ADMIN_PERMISSIONS.COMPLIANCE_INCIDENTS_WRITE,\n", count=2)

# 7. Dashboard
p = D + "app/utils/api.ts"
a = "let mfaProofExpiresAt: number | null = null;\n"
sub(p, a, a + """let tokenProvider: (() => Promise<string | undefined>) | null = null;

export function setTokenProvider(provider: () => Promise<string | undefined>) {
  tokenProvider = provider;
}
""")
a = "  // Inject Firebase ID Token as Bearer for authenticated endpoints\n"
sub(p, a, """  // Firebase renouvelle le jeton s'il a expiré
  const freshToken = await tokenProvider?.();
  if (freshToken) idToken = freshToken;

""" + a)
sub(p, "params: { search } })", "params: { search: search.trim() || undefined } })")

p = D + "app/plugins/firebase.client.ts"
a = "import type { FirebaseApp } from 'firebase/app';\n"
sub(p, a, a + "import { setTokenProvider } from '~/utils/api';\n")
a = "export default defineNuxtPlugin(() => {\n  getFirebaseApp();\n"
sub(p, a, a + "  setTokenProvider(async () => getFirebaseAuth().currentUser?.getIdToken());\n")

p = D + "app/pages/dashbord/mfa/index.vue"
a = "import { authApi, setMfaProof, ApiError } from '~/utils/api';\n"
sub(p, a, a + "import QRCode from 'qrcode';\n")
sub(p, "qrCodeUrl.value = setupRes.qrCodeUrl;", "qrCodeUrl.value = await QRCode.toDataURL(setupRes.qrCodeUrl);")

p = D + "app/pages/acces-refuse.vue"
sub(p, "\\u2019", "’", count=0)
sub(p, "\\u00f4", "ô", count=0)

for name in ["team", "education", "families"]:
    sub(D + f"app/pages/dashbord/{name}/index.vue", "catch (err: Error)", "catch (err: any)", count=0)
sub(D + "app/pages/connexion.vue", "catch (err: Error)", "catch (err: any)", count=0)

# 8. Secrets locaux
p = A + ".gitignore"
sub(p, ".env\n", ".env\n.env.*\n!.env.example\n")

if errors:
    sys.exit("Aucun fichier modifié :\n- " + "\n- ".join(errors))

for p, s in files.items():
    pathlib.Path(p).write_bytes(s.replace("\n", eol[p]).encode("utf-8"))
pathlib.Path(guard_path).write_text("""import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../../shared/presentation/interfaces/authenticated-request.interface.js';
import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class FamilyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user?.familyId) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/forbidden',
        title: 'Forbidden',
        status: 403,
        detail: 'Aucune famille associée à ce compte.',
        code: 'FAMILY_REQUIRED',
      });
    }
    return true;
  }
}
""", encoding="utf-8")
print(f"{len(files)} fichiers corrigés, 1 garde ajoutée.")
print("Ensuite : cd dashboard.tiloo.app && npm i qrcode && npm i -D @types/qrcode")
