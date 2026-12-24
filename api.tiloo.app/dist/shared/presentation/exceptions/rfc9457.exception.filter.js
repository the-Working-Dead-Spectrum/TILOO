var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var Rfc9457ExceptionFilter_1;
import { Catch, HttpException, HttpStatus, Logger, } from '@nestjs/common';
import { Rfc9457Exception } from './rfc9457.exception.js';
let Rfc9457ExceptionFilter = Rfc9457ExceptionFilter_1 = class Rfc9457ExceptionFilter {
    logger = new Logger(Rfc9457ExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const rfc9457 = this.toRfc9457(exception);
        response.status(rfc9457.status).json(rfc9457);
    }
    toRfc9457(exception) {
        if (exception instanceof Rfc9457Exception) {
            return {
                type: exception.type,
                title: exception.title,
                status: exception.status,
                detail: exception.detail,
                code: exception.code,
                ...(exception.traceId && { traceId: exception.traceId }),
            };
        }
        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const response = exception.getResponse();
            let message;
            let code;
            if (typeof response === 'string') {
                message = response;
                code = this.statusToCode(status);
            }
            else if (typeof response === 'object' && response !== null) {
                const resp = response;
                message = resp.message ?? 'Unknown error';
                code = resp.code ?? this.statusToCode(status);
            }
            else {
                message = 'Unknown error';
                code = this.statusToCode(status);
            }
            const statusTitles = {
                400: 'Bad Request',
                401: 'Unauthorized',
                403: 'Forbidden',
                404: 'Not Found',
                409: 'Conflict',
                410: 'Gone',
                422: 'Unprocessable Entity',
                429: 'Too Many Requests',
                500: 'Internal Server Error',
            };
            return {
                type: `https://api.tiloo.app/errors/${code.toLowerCase()}`,
                title: statusTitles[status] ?? 'Error',
                status,
                detail: message,
                code,
            };
        }
        this.logger.error('Unhandled exception', exception instanceof Error ? exception.stack : String(exception));
        return {
            type: 'https://api.tiloo.app/errors/internal',
            title: 'Internal Server Error',
            status: HttpStatus.INTERNAL_SERVER_ERROR,
            detail: 'An unexpected error occurred.',
            code: 'INTERNAL',
        };
    }
    statusToCode(status) {
        const codes = {
            400: 'VALIDATION_FAILED',
            401: 'TOKEN_EXPIRED',
            403: 'FORBIDDEN',
            404: 'NOT_FOUND',
            409: 'POLICY_VERSION_CONFLICT',
            410: 'PAIRING_EXPIRED',
            422: 'AGE_BAND_MISMATCH',
            429: 'RATE_LIMITED',
            500: 'INTERNAL',
        };
        return codes[status] ?? 'ERROR';
    }
};
Rfc9457ExceptionFilter = Rfc9457ExceptionFilter_1 = __decorate([
    Catch()
], Rfc9457ExceptionFilter);
export { Rfc9457ExceptionFilter };
//# sourceMappingURL=rfc9457.exception.filter.js.map