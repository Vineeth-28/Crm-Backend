import { Router } from "express";
import ticketController from "../../controller/ticket.controller.js";
import {
  requireAuth,
  requireEngineerOrAdmin,
} from "../../middleware/auth.middleware.js";
import {
  createTicketValidator,
  updateTicketValidator,
} from "../../validators/auth.validators.js";

const ticketRouter = Router();

ticketRouter.post(
  "/",
  requireAuth,
  createTicketValidator,
  ticketController.create,
);
ticketRouter.patch(
  "/:id",
  requireAuth,
  requireEngineerOrAdmin,
  updateTicketValidator,
  ticketController.update,
);

export default ticketRouter;
