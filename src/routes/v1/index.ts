import { Router } from "express";
import ticketRouter from "./ticket.router.js";
import userRouter from "./user.router.js";

const v1router = Router();

v1router.use("/users", userRouter);
v1router.use("/tickets", ticketRouter);

export default v1router