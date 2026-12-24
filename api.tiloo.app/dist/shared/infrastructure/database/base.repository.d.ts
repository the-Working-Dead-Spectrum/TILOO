import { Pool } from 'pg';
export declare class BaseRepository {
    protected readonly pool: Pool;
    protected readonly tableName: string;
    constructor(pool: Pool, tableName: string);
    findUnique(args: any): Promise<any>;
    findMany(args?: any): Promise<any[]>;
    create(args: any): Promise<any>;
    update(args: any): Promise<any>;
    delete(args: any): Promise<void>;
    count(args?: any): Promise<number>;
    findFirst(args: any): Promise<any>;
    upsert(args: any): Promise<any>;
    private buildWhere;
}
