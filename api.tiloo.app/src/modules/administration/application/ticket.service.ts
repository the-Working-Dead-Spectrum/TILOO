import { Injectable, Inject } from '@nestjs/common';
import type {
  TicketRepository,
  Ticket,
  TicketFilter,
  CreateTicketInput,
  UpdateTicketInput,
  TicketResponse,
  CreateTicketResponseInput,
} from '../domain/interfaces.js';
import { AdminNotFoundException } from '../domain/exceptions.js';

@Injectable()
export class TicketService {
  constructor(
    @Inject('TicketRepository') private readonly ticketRepository: TicketRepository,
  ) {}

  async listTickets(filters: TicketFilter): Promise<Ticket[]> {
    return this.ticketRepository.findAll(filters);
  }

  async getTicket(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepository.findById(id);
    if (!ticket) {
      throw new AdminNotFoundException('Ticket', id);
    }
    return ticket;
  }

  async createTicket(data: CreateTicketInput): Promise<Ticket> {
    return this.ticketRepository.create(data);
  }

  async updateTicket(id: string, data: UpdateTicketInput): Promise<Ticket> {
    const existing = await this.ticketRepository.findById(id);
    if (!existing) {
      throw new AdminNotFoundException('Ticket', id);
    }
    return this.ticketRepository.update(id, data);
  }

  async getTicketResponses(ticketId: string): Promise<TicketResponse[]> {
    return this.ticketRepository.findResponses(ticketId);
  }

  async createTicketResponse(
    data: CreateTicketResponseInput,
    authorId: string,
    authorEmail: string,
  ): Promise<TicketResponse> {
    return this.ticketRepository.createResponse(data, authorId, authorEmail);
  }
}
