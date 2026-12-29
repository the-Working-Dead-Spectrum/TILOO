import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma.service.js';
import { sql } from '../../../shared/infrastructure/database/sql.js';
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
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: TicketFilter): Promise<Ticket[]> {
    const conditions: any[] = [];
    if (filters.status) {
      conditions.push(sql`status = ${filters.status}`);
    }
    if (filters.assigneeId) {
      conditions.push(sql`assignee_id = ${filters.assigneeId}`);
    }
    const whereClause = conditions.length > 0 ? sql`WHERE ${sql.join(conditions, ' AND ')}` : sql``;
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const result = await this.prisma.$queryRaw(sql`
      SELECT id, title, description, family_id as "familyId", status,
              assignee_id as "assigneeId", created_by_id as "createdById",
              created_at as "createdAt", updated_at as "updatedAt",
              resolved_at as "resolvedAt"
       FROM support_ticket ${whereClause}
       ORDER BY created_at DESC
       LIMIT ${limit} OFFSET ${offset}
    `);
    return (result as any[]).map((r) => this.mapToDomain(r));
  }

  async findById(id: string): Promise<Ticket | null> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, title, description, family_id as "familyId", status,
              assignee_id as "assigneeId", created_by_id as "createdById",
              created_at as "createdAt", updated_at as "updatedAt",
              resolved_at as "resolvedAt"
       FROM support_ticket WHERE id = ${id}
    `);
    const rows = result as any[];
    if (rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  async create(data: CreateTicketInput): Promise<Ticket> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO support_ticket (title, description, family_id, assignee_id, status, created_by_id, created_at, updated_at)
      VALUES (${data.title}, ${data.description}, ${data.familyId}, ${data.assigneeId}, 'ouvert', ${data.createdById}, NOW(), NOW())
      RETURNING id, title, description, family_id as "familyId", status,
                assignee_id as "assigneeId", created_by_id as "createdById",
                created_at as "createdAt", updated_at as "updatedAt",
                resolved_at as "resolvedAt"
    `);
    return this.mapToDomain((result as any[])[0]);
  }

  async update(id: string, data: UpdateTicketInput): Promise<Ticket> {
    const setParts: any[] = [];

    const fieldMap: Record<string, string> = {
      title: 'title',
      description: 'description',
      status: 'status',
      assigneeId: 'assignee_id',
    };

    for (const [key, value] of Object.entries(data ?? {})) {
      if (value === undefined) continue;
      const dbField = fieldMap[key] ?? key;
      // Valeur paramétrée (pas d'interpolation brute): protection contre l'injection SQL.
      setParts.push(sql`${sql.raw(dbField)} = ${value}`);
    }

    if (data.status === 'resolu') {
      setParts.push(sql.raw(`resolved_at = NOW()`));
    }

    setParts.push(sql.raw(`updated_at = NOW()`));

    const result = await this.prisma.$queryRaw(sql`
      UPDATE support_ticket SET ${sql.join(setParts, ', ')}
      WHERE id = ${id}
      RETURNING id, title, description, family_id as "familyId", status,
                assignee_id as "assigneeId", created_by_id as "createdById",
                created_at as "createdAt", updated_at as "updatedAt",
                resolved_at as "resolvedAt"
    `);
    const rows = result as any[];
    if (rows.length === 0) return null as any;
    return this.mapToDomain(rows[0]);
  }

  async findResponses(ticketId: string): Promise<TicketResponse[]> {
    const result = await this.prisma.$queryRaw(sql`
      SELECT id, ticket_id as "ticketId", author_id as "authorId", author_email as "authorEmail",
              message, created_at as "createdAt"
       FROM ticket_response WHERE ticket_id = ${ticketId} ORDER BY created_at ASC
    `);
    return (result as any[]).map((r) => this.mapToResponseDomain(r));
  }

  async createResponse(data: CreateTicketResponseInput, authorId: string, authorEmail: string): Promise<TicketResponse> {
    const result = await this.prisma.$queryRaw(sql`
      INSERT INTO ticket_response (ticket_id, author_id, author_email, message, created_at)
      VALUES (${data.ticketId}, ${authorId}, ${authorEmail}, ${data.message}, NOW())
      RETURNING id, ticket_id as "ticketId", author_id as "authorId", author_email as "authorEmail",
                message, created_at as "createdAt"
    `);
    return this.mapToResponseDomain((result as any[])[0]);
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
