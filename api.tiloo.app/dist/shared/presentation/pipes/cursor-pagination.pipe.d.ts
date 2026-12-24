import { PipeTransform, ArgumentMetadata } from '@nestjs/common';
export interface CursorPaginationOptions {
    cursor?: string;
    limit?: number;
    direction?: 'next' | 'prev';
}
export declare class CursorPaginationPipe implements PipeTransform<any> {
    transform(value: any, _metadata: ArgumentMetadata): any;
}
