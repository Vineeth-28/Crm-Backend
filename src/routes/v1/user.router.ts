import { Router } from "express";
import userController from "../../controller/user.controller.js";
import {
  createUserValidator,
  signInValidator,
} from "../../validators/user.validator.js";

const userRouter = Router();

userRouter.get("/", userController.getAllUsers);
userRouter.get("/:id", userController.getUser);
userRouter.post("/signup", createUserValidator, userController.createUser);
userRouter.post("/signin", signInValidator, userController.SignIn);

export default userRouter;