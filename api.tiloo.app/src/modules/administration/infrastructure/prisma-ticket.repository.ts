import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import type {
  TicketRepository,
  Ticket,
  TicketFilter,
  CreateTicketInput,
  UpdateTicketInput,
  TicketResponse,
  CreateTicketResponseInput,
} from '../domain/interfaces.js';

@Injectable()
export class PrismaTicketRepository implements TicketRepository {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }

  async findAll(filters: TicketFilter): Promise<Ticket[]> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.status) {
      conditions.push(`status = $${paramIndex++}`);
      values.push(filters.status);
    }
    if (filters.assigneeId) {
      conditions.push(`assignee_id = $${paramIndex++}`);
      values.push(filters.assigneeId);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;
    values.push(limit, offset);

    const result = await this.pool.query(
      `SELECT id, title, description, family_id as "familyId", status,
              assignee_id as "assigneeId", created_by_id as "createdById",
              created_at as "createdAt", updated_at as "updatedAt",
              resolved_at as "resolvedAt"
       FROM support_ticket${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      values,
    );
    return result.rows.map((r: any) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<Ticket | null> {
    const result = await this.pool.query(
      `SELECT id, title, description, family_id as "familyId", status,
              assignee_id as "assigneeId", created_by_id as "createdById",
              created_at as "createdAt", updated_at as "updatedAt",
              resolved_at as "resolvedAt"
       FROM support_ticket WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return this.mapToDomain(result.rows[0]);
  }

  async create(data: CreateTicketInput): Promise<Ticket> {
    const result = await this.pool.query(
      `INSERT INTO support_ticket (title, description, family_id, assignee_id, status, created_by_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'ouvert', $5, NOW(), NOW())
       RETURNING id, title, description, family_id as "familyId", status,
                 assignee_id as "assigneeId", created_by_id as "createdById",
                 created_at as "createdAt", updated_at as "updatedAt",
                 resolved_at as "resolvedAt"`,
      [data.title, data.description, data.familyId, data.assigneeId, data.createdById],
    );
    return this.mapToDomain(result.rows[0]);
  }

  async update(id: string, data: UpdateTicketInput): Promise<Ticket> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMap: Record<string, string> = {
      title: 'title',
      description: 'description',
      status: 'status',
      assigneeId: 'assignee_id',
    };

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;
      const dbField = fieldMap[key] ?? key;
      setClause.push(`${dbField} = $${paramIndex++}`);
      values.push(value);
    }

    if (data.status === 'resolu') {
      setClause.push(`resolved_at = NOW()`);
    }

    setClause.push(`updated_at = NOW()`);
    values.push(id);

    const result = await this.pool.query(
      `UPDATE support_ticket SET ${setClause.join(', ')} WHERE id = $${paramIndex}
       RETURNING id, title, description, family_id as "familyId", status,
                 assignee_id as "assigneeId", created_by_id as "createdById",
                 created_at as "createdAt", updated_at as "updatedAt",
                 resolved_at as "resolvedAt"`,
      values,
    );
    if (result.rows.length === 0) return null as any;
    return this.mapToDomain(result.rows[0]);
  }

  async findResponses(ticketId: string): Promise<TicketResponse[]> {
    const result = await this.pool.query(
      `SELECT id, ticket_id as "ticketId", author_id as "authorId", author_email as "authorEmail",
              message, created_at as "createdAt"
       FROM ticket_response WHERE ticket_id = $1 ORDER BY created_at ASC`,
      [ticketId],
    );
    return result.rows.map((r: any) => this.mapToResponseDomain(r));
  }

  async createResponse(data: CreateTicketResponseInput, authorId: string, authorEmail: string): Promise<TicketResponse> {
    const result = await this.pool.query(
      `INSERT INTO ticket_response (ticket_id, author_id, author_email, message, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id, ticket_id as "ticketId", author_id as "authorId", author_email as "authorEmail",
                 message, created_at as "createdAt"`,
      [data.ticketId, authorId, authorEmail, data.message],
    );
    return this.mapToResponseDomain(result.rows[0]);
  }

  private mapToDomain(record: any): Ticket {
    return {
      id: record.id,
      title: record.title,
      description: record.description,
      familyId: record.familyId,
      status: record.status,
      assigneeId: record.assigneeId,
      createdById: record.createdById,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      resolvedAt: record.resolvedAt,
    };
  }

  private mapToResponseDomain(record: any): TicketResponse {
    return {
      id: record.id,
      ticketId: record.ticketId,
      authorId: record.authorId,
      authorEmail: record.authorEmail,
      message: record.message,
      createdAt: record.createdAt,
    };
  }
}
