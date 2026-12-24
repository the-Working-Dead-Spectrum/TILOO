import { Rfc9457Exception } from '../../../shared/presentation/exceptions/rfc9457.exception.js';
export declare class GuardianNotFoundException extends Rfc9457Exception {
    constructor();
}
export declare class InvalidCredentialsException extends Rfc9457Exception {
    constructor();
}
export declare class GuardianAlreadyExistsException extends Rfc9457Exception {
    constructor(email: string);
}
export declare class AccountLockedException extends Rfc9457Exception {
    constructor();
}
export declare class InactiveAccountException extends Rfc9457Exception {
    constructor();
}
