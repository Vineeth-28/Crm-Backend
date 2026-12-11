import { Router } from "express";
import userController from "../../controller/user.controller.js";
import createUserValidator from "../../validators/user.validator.js";

const userRouter = Router();

userRouter.get("/", userController.getAllUsers);
userRouter.post("/", createUserValidator, userController.createUser);
userRouter.get("/:id", userController.getUser);

export default userRouter;