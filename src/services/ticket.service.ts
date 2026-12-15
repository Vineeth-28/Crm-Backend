import { Role, ticket } from "@prisma/client";
import { StatusCodes } from "http-status-codes";
import type { CreateTicketDto } from "../dtos/create-ticket.dto.js";
import type { UpdateTicketDto } from "../dtos/update-ticket.dto.js";
import { AppError } from "../errors/app.error.js";
import TicketRepository from "../repositories/ticket.repository.js";
import UserRepository from "../repositories/user.repository.js";
import MailingService, {
  type TicketNotificationStatus,
} from "./mailing.service.js";

class TicketService {
  constructor(
    private readonly ticketRepository: Pick<
      TicketRepository,
      "create" | "get" | "update"
    >,
    private readonly userRepository: Pick<
      UserRepository,
      | "get"
      | "getAvailableEngineer"
      | "getUserByEmail"
      | "addCreatedTicket"
      | "addAssignedTicket"
      | "removeAssignedTicket"
    >,
    private readonly mailingService: Pick<
      MailingService,
      "sendTicketCreatedEmail"
    >,
  ) {}

  async create(
    details: CreateTicketDto,
    userId: string,
  ): Promise<{ ticket: ticket; notificationStatus: TicketNotificationStatus }> {
    const [creator, engineer] = await Promise.all([
      this.userRepository.get(userId),
      this.userRepository.getAvailableEngineer(),
    ]);

    if (!creator) {
      throw new AppError("User not found", StatusCodes.NOT_FOUND);
    }
    if (!engineer) {
      throw new AppError(
        "No engineer is available to assign this ticket",
        StatusCodes.CONFLICT,
      );
    }

    const createdTicket = await this.ticketRepository.create({
      ...details,
      createdBy: creator.email,
      assignedTo: engineer.email,
    });

    await Promise.all([
      this.userRepository.addCreatedTicket(creator.id, createdTicket.id),
      this.userRepository.addAssignedTicket(engineer.id, createdTicket.id),
    ]);

    const notificationStatus =
      await this.mailingService.sendTicketCreatedEmail(
        creator.email,
        createdTicket.id,
      );

    return { ticket: createdTicket, notificationStatus };
  }

  async update(
    ticketId: string,
    details: UpdateTicketDto,
    actingUserEmail: string,
  ): Promise<ticket> {
    const existingTicket = await this.ticketRepository.get(ticketId);
    if (!existingTicket) {
      throw new AppError("Ticket not found", StatusCodes.NOT_FOUND);
    }

    let newAssigneeId: string | undefined;
    if (details.assignedTo !== undefined) {
      const newAssignee = await this.userRepository.getUserByEmail(
        details.assignedTo,
      );
      if (
        !newAssignee ||
        !newAssignee.roles.some(
          (role) => role === Role.ADMIN || role === Role.ENGINEER,
        )
      ) {
        throw new AppError(
          "assignedTo must be an admin or engineer email",
          StatusCodes.BAD_REQUEST,
        );
      }
      newAssigneeId = newAssignee.id;
    }

    const updatedTicket = await this.ticketRepository.update(ticketId, {
      ...details,
      ...(details.assignedTo !== undefined ? { assignee: actingUserEmail } : {}),
      updatedAt: new Date(),
    });

    if (details.assignedTo !== undefined && existingTicket.assignedTo !== details.assignedTo) {
      const previousAssignee = existingTicket.assignedTo
        ? await this.userRepository.getUserByEmail(existingTicket.assignedTo)
        : null;

      await Promise.all([
        previousAssignee
          ? this.userRepository.removeAssignedTicket(
              previousAssignee.id,
              ticketId,
            )
          : Promise.resolve(),
        newAssigneeId
          ? this.userRepository.addAssignedTicket(newAssigneeId, ticketId)
          : Promise.resolve(),
      ]);
    }

    return updatedTicket;
  }
}

export default TicketService;
