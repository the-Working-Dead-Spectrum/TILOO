import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';

export class UserNotFoundException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/user-not-found',
      title: 'User not found',
      status: 404,
      detail: 'Aucun utilisateur trouvé avec les identifiants spécifiés.',
      code: 'USER_NOT_FOUND',
    });
  }
}

export class InvalidCredentialsException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/invalid-credentials',
      title: 'Invalid credentials',
      status: 401,
      detail: 'Identifiants invalides.',
      code: 'INVALID_CREDENTIALS',
    });
  }
}

export class UserAlreadyExistsException extends Rfc9457Exception {
  constructor(email: string) {
    super({
      type: 'https://api.tiloo.app/errors/user-already-exists',
      title: 'User already exists',
      status: 409,
      detail: `Un utilisateur avec l'adresse e-mail ${email} existe déjà.`,
      code: 'USER_ALREADY_EXISTS',
    });
  }
}

export class AccountLockedException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/account-locked',
      title: 'Account locked',
      status: 403,
      detail: 'Trop de tentatives de connexion. Veuillez réessayer plus tard.',
      code: 'ACCOUNT_LOCKED',
    });
  }
}

export class InactiveAccountException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/inactive-account',
      title: 'Inactive account',
      status: 403,
      detail: 'Ce compte a été désactivé.',
      code: 'INACTIVE_ACCOUNT',
    });
  }
}

export class EmailNotVerifiedException extends Rfc9457Exception {
  constructor() {
    super({
      type: 'https://api.tiloo.app/errors/email-not-verified',
      title: 'Email not verified',
      status: 403,
      detail: 'L\'adresse e-mail doit être vérifiée avant d\'accéder au compte.',
      code: 'EMAIL_NOT_VERIFIED',
    });
  }
}

export class AccountTypeMismatchException extends Rfc9457Exception {
    constructor() {
      super({
        type: 'https://api.tiloo.app/errors/account-type-mismatch',
        title: 'Account type mismatch',
        status: 403,
        detail: 'Ce compte ne peut pas être utilisé sur cette interface.',
        code: 'ACCOUNT_TYPE_MISMATCH',
      });
    }
  }

export class AdminAccountNotProvisionedException extends Rfc9457Exception {
    constructor() {
      super({
        type: 'https://api.tiloo.app/errors/admin-account-not-provisioned',
        title: 'Admin account not provisioned',
        status: 403,
        detail: 'Ce compte administrateur n’a pas été activé manuellement.',
        code: 'ADMIN_ACCOUNT_NOT_PROVISIONED',
      });
  }
}
