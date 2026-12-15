import { PrismaClient, ticket } from "@prisma/client";
import type { CreateTicketDto } from "../dtos/create-ticket.dto.js";
import type { UpdateTicketDto } from "../dtos/update-ticket.dto.js";

const prisma = new PrismaClient();

class TicketRepository {
  async create(
    ticketDetails: CreateTicketDto & {
      createdBy: string;
      assignedTo: string;
    },
  ): Promise<ticket> {
    return prisma.ticket.create({
      data: ticketDetails,
    });
  }

  async get(ticketId: string): Promise<ticket | null> {
    return prisma.ticket.findUnique({
      where: { id: ticketId },
    });
  }

  async update(
    ticketId: string,
    ticketDetails: UpdateTicketDto & { assignee?: string; updatedAt: Date },
  ): Promise<ticket> {
    return prisma.ticket.update({
      where: { id: ticketId },
      data: ticketDetails,
    });
  }
}

export default TicketRepository;
