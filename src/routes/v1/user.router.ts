import { Router } from "express";
import userController from "../../controller/user.controller.js";
import {
  requireAdmin,
  requireAuth,
} from "../../middleware/auth.middleware.js";
import {
  createUserValidator,
  signInValidator,
} from "../../validators/auth.validators.js";

const userRouter = Router();

userRouter.get("/", requireAuth, requireAdmin, userController.getAllUsers);
userRouter.get("/:id", userController.getUser);
userRouter.post("/signup", createUserValidator, userController.createUser);
userRouter.post("/signin", signInValidator, userController.SignIn);

export default userRouter;