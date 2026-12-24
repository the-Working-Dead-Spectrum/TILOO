import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';
export class GuardianNotFoundException extends Rfc9457Exception {
    constructor() {
        super({
            type: 'https://api.tiloo.app/errors/guardian-not-found',
            title: 'Guardian not found',
            status: 404,
            detail: 'No guardian found with the specified credentials.',
            code: 'GUARDIAN_NOT_FOUND',
        });
    }
}
export class InvalidCredentialsException extends Rfc9457Exception {
    constructor() {
        super({
            type: 'https://api.tiloo.app/errors/invalid-credentials',
            title: 'Invalid credentials',
            status: 401,
            detail: 'Email or password is incorrect.',
            code: 'INVALID_CREDENTIALS',
        });
    }
}
export class GuardianAlreadyExistsException extends Rfc9457Exception {
    constructor(email) {
        super({
            type: 'https://api.tiloo.app/errors/guardian-already-exists',
            title: 'Guardian already exists',
            status: 409,
            detail: `A guardian with email ${email} already exists.`,
            code: 'GUARDIAN_ALREADY_EXISTS',
        });
    }
}
export class AccountLockedException extends Rfc9457Exception {
    constructor() {
        super({
            type: 'https://api.tiloo.app/errors/account-locked',
            title: 'Account locked',
            status: 403,
            detail: 'Too many failed login attempts. Please try again later.',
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
            detail: 'This account has been deactivated.',
            code: 'INACTIVE_ACCOUNT',
        });
    }
}
//# sourceMappingURL=exceptions.js.map