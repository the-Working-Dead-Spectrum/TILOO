import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';

export interface CursorPaginationOptions {
  cursor?: string;
  limit?: number;
  direction?: 'next' | 'prev';
}

@Injectable()
export class CursorPaginationPipe implements PipeTransform<any> {
  transform(value: any, _metadata: ArgumentMetadata): any {
    const cursor = value.cursor ? String(value.cursor) : undefined;
    const limit = value.limit ? Math.min(parseInt(String(value.limit), 10) || 20, 100) : 20;
    const direction = value.direction === 'prev' ? 'prev' : 'next';

    return {
      cursor,
      limit,
      direction,
    };
  }
}
