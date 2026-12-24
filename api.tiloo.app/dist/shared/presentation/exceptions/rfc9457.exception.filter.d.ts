import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
export declare class Rfc9457ExceptionFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
    private toRfc9457;
    private statusToCode;
}
