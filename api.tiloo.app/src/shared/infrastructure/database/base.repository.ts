import { Pool } from 'pg';

export class BaseRepository {
  protected readonly pool: Pool;
  protected readonly tableName: string;

  constructor(pool: Pool, tableName: string) {
    this.pool = pool;
    this.tableName = tableName;
  }

  async findUnique(args: any): Promise<any> {
    const { where, include, select } = args;
    const conditions = this.buildWhere(where);
    const fields = select ? Object.keys(select).join(', ') : '*';
    const query = `SELECT ${fields} FROM ${this.tableName} WHERE ${conditions} LIMIT 1`;
    const result = await this.pool.query(query, Object.values(where));
    return result.rows[0] || null;
  }

  async findMany(args: any = {}): Promise<any[]> {
    const { where, include, select, orderBy, take, skip } = args;
    const conditions = this.buildWhere(where);
    const fields = select ? Object.keys(select).join(', ') : '*';
    let query = `SELECT ${fields} FROM ${this.tableName}`;
    const params: any[] = [];
    if (conditions) {
      query += ` WHERE ${conditions}`;
      params.push(...Object.values(where));
    }
    if (orderBy) {
      const [key, dir] = Object.entries(orderBy)[0];
      query += ` ORDER BY ${key} ${dir}`;
    }
    if (take) {
      query += ` LIMIT $${params.length + 1}`;
      params.push(take);
    }
    if (skip) {
      query += ` OFFSET $${params.length + 1}`;
      params.push(skip);
    }
    const result = await this.pool.query(query, params);
    return result.rows;
  }

  async create(args: any): Promise<any> {
    const { data } = args;
    const fields = Object.keys(data).join(', ');
    const placeholders = Object.keys(data)
      .map((_, i) => `$${i + 1}`)
      .join(', ');
    const query = `INSERT INTO ${this.tableName} (${fields}) VALUES (${placeholders}) RETURNING *`;
    const result = await this.pool.query(query, Object.values(data));
    return result.rows[0];
  }

  async update(args: any): Promise<any> {
    const { where, data } = args;
    const setClause = Object.keys(data)
      .map((key, i) => `${key} = $${i + 1}`)
      .join(', ');
    const conditions = this.buildWhere(where);
    const paramOffset = Object.keys(data).length;
    const query = `UPDATE ${this.tableName} SET ${setClause} WHERE ${conditions} RETURNING *`;
    const params = [...Object.values(data), ...Object.values(where)];
    const result = await this.pool.query(query, params);
    return result.rows[0];
  }

  async delete(args: any): Promise<void> {
    const { where } = args;
    const conditions = this.buildWhere(where);
    const query = `DELETE FROM ${this.tableName} WHERE ${conditions}`;
    await this.pool.query(query, Object.values(where));
  }

  async count(args: any = {}): Promise<number> {
    const { where } = args;
    const conditions = this.buildWhere(where);
    let query = `SELECT COUNT(*) FROM ${this.tableName}`;
    const params: any[] = [];
    if (conditions) {
      query += ` WHERE ${conditions}`;
      params.push(...Object.values(where));
    }
    const result = await this.pool.query(query, params);
    return parseInt(result.rows[0].count, 10);
  }

  async findFirst(args: any): Promise<any> {
    const { where, orderBy } = args;
    const conditions = this.buildWhere(where);
    const fields = '*';
    let query = `SELECT ${fields} FROM ${this.tableName}`;
    const params: any[] = [];
    if (conditions) {
      query += ` WHERE ${conditions}`;
      params.push(...Object.values(where));
    }
    if (orderBy) {
      const [key, dir] = Object.entries(orderBy)[0];
      query += ` ORDER BY ${key} ${dir}`;
    }
    query += ` LIMIT 1`;
    const result = await this.pool.query(query, params);
    return result.rows[0] || null;
  }

  async upsert(args: any): Promise<any> {
    const { where, update, create } = args;
    // Try update first, then insert if not found
    const existing = await this.findUnique({ where });
    if (existing) {
      return this.update({ where, data: update });
    }
    return this.create({ data: create });
  }

  private buildWhere(where: any): string {
    if (!where) return '1=1';
    const conditions: string[] = [];
    let paramIndex = 1;
    for (const [key, value] of Object.entries(where)) {
      if (value === undefined) continue;
      conditions.push(`${key} = $${paramIndex++}`);
    }
    return conditions.length > 0 ? conditions.join(' AND ') : '1=1';
  }
}
