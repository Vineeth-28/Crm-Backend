import { Router } from "express";
import userController from "../../controller/user.controller.js";
import createUserValidator from "../../validators/user.validator.js";
import SignInValidator from "../../validators/user.validator.js";

const userRouter = Router();

userRouter.get("/", userController.getAllUsers);
userRouter.get("/:id", userController.getUser);
userRouter.post("/signup", createUserValidator, userController.createUser);
userRouter.post("/signin",SignInValidator, userController.SignIn);

export default userRouter;