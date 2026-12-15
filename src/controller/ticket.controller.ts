import { StatusCodes } from "http-status-codes";
import type { Request, Response } from "express";
import { AppError, InternalServerError } from "../errors/app.error.js";
import TicketRepository from "../repositories/ticket.repository.js";
import UserRepository from "../repositories/user.repository.js";
import MailingService from "../services/mailing.service.js";
import TicketService from "../services/ticket.service.js";

const ticketService = new TicketService(
  new TicketRepository(),
  new UserRepository(),
  new MailingService(),
);

const respondWithError = (res: Response, error: unknown) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      data: null,
      error: { message: error.message },
    });
  }

  console.error("Ticket request failed", error);
  const internalError = new InternalServerError();
  return res.status(internalError.statusCode).json({
    success: false,
    message: internalError.message,
    data: null,
    error: { message: internalError.message },
  });
};

const create = async (req: Request, res: Response) => {
  if (!req.authUser) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      success: false,
      message: "Authentication required",
      data: null,
      error: { message: "Authentication required" },
    });
  }

  try {
    const result = await ticketService.create(req.body, req.authUser.id);
    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Ticket created",
      data: result.ticket,
      notificationStatus: result.notificationStatus,
      error: {},
    });
  } catch (error) {
    return respondWithError(res, error);
  }
};

const update = async (req: Request<{ id: string }>, res: Response) => {
  if (!req.authUser) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      success: false,
      message: "Authentication required",
      data: null,
      error: { message: "Authentication required" },
    });
  }

  try {
    const response = await ticketService.update(
      req.params.id,
      req.body,
      req.authUser.email,
    );
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Ticket updated",
      data: response,
      error: {},
    });
  } catch (error) {
    return respondWithError(res, error);
  }
};

export default { create, update };
