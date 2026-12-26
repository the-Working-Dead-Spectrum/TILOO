import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

export class AdminNotFoundException extends Rfc9457Exception {
  constructor(resource: string, id: string) {
    super({
      type: 'https://api.tiloo.app/errors/admin-not-found',
      title: 'Not found',
      status: 404,
      detail: `${resource} avec l'identifiant ${id} introuvable.`,
      code: 'ADMIN_RESOURCE_NOT_FOUND',
    });
  }
}

export class FamilyNotFoundException extends Rfc9457Exception {
  constructor(resource: string, id: string) {
    super({
      type: 'https://api.tiloo.app/errors/family-not-found',
      title: 'Not found',
      status: 404,
      detail: `${resource} avec l'identifiant ${id} introuvable.`,
      code: 'FAMILY_NOT_FOUND',
    });
  }
}

export class FamilyAccessDeniedException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/family-access-denied',
      title: 'Accès refus\u00e9',
      status: 403,
      detail: 'Vous ne disposez pas des permissions pour acc\u00e9der \u00e0 cette fiche famille.',
      code: 'FAMILY_ACCESS_DENIED',
    });
  }
}

export class FamilyMotifRequiredException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/family-motif-required',
      title: 'Motif requis',
      status: 403,
      detail: 'Un motif ou num\u00e9ro de demande est requis pour ouvrir ce dossier.',
      code: 'FAMILY_MOTIF_REQUIRED',
    });
  }
}

export class ContentRightsMissingException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/content-rights-missing',
      title: 'Preuve des droits manquante',
      status: 400,
      detail: 'Aucun contenu ne peut \u00eatre publi\u00e9 sans preuve des droits d\u2019utilisation.',
      code: 'CONTENT_RIGHTS_MISSING',
    });
  }
}

export class AuditLogImmutableException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/audit-log-immutable',
      title: 'Journal immuable',
      status: 405,
      detail: 'Le journal d\u2019audit ne peut pas \u00eatre modifi\u00e9 ni supprim\u00e9.',
      code: 'AUDIT_LOG_IMMUTABLE',
    });
  }
}

export class InactiveAdminException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/inactive-admin',
      title: 'Compte d\u00e9sactiv\u00e9',
      status: 403,
      detail: 'Ce compte administrateur a \u00e9t\u00e9 d\u00e9sactiv\u00e9.',
      code: 'INACTIVE_ADMIN',
    });
  }
}

export class DeviceRevocationDeniedException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/device-revocation-denied',
      title: 'R\u00e9vocation refus\u00e9e',
      status: 403,
      detail: 'La r\u00e9vocation de cet appareil requiert une demande v\u00e9rifi\u00e9e du parent.',
      code: 'DEVICE_REVOCATION_DENIED',
    });
  }
}
