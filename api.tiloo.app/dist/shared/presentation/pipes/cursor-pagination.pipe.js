var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
let CursorPaginationPipe = class CursorPaginationPipe {
    transform(value, _metadata) {
        const cursor = value.cursor ? String(value.cursor) : undefined;
        const limit = value.limit ? Math.min(parseInt(String(value.limit), 10) || 20, 100) : 20;
        const direction = value.direction === 'prev' ? 'prev' : 'next';
        return {
            cursor,
            limit,
            direction,
        };
    }
};
CursorPaginationPipe = __decorate([
    Injectable()
], CursorPaginationPipe);
export { CursorPaginationPipe };
//# sourceMappingURL=cursor-pagination.pipe.js.map