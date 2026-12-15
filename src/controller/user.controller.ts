import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import UserService from "../services/user.service.js";
import UserRepository from "../repositories/user.repository.js";
import { AppError, InternalServerError } from "../errors/app.error.js";
import type { user } from "@prisma/client";
const userService: UserService = new UserService(new UserRepository());

const publicUser = (
  userRecord: user,
): Pick<
  user,
  "id" | "email" | "name" | "roles" | "ticketsAssigned" | "ticketsCreated"
> => ({
  id: userRecord.id,
  email: userRecord.email,
  name: userRecord.name,
  roles: userRecord.roles,
  ticketsAssigned: userRecord.ticketsAssigned,
  ticketsCreated: userRecord.ticketsCreated,
});

const errorResponse = (error: unknown) => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
    };
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return {
      statusCode: StatusCodes.CONFLICT,
      message: "A user with this email already exists",
    };
  }

  const internalError = new InternalServerError();
  return {
    statusCode: internalError.statusCode,
    message: internalError.message,
  };
};

const getUser = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const response = await userService.get(req.params.id);
    if (!response) {
      return res.status(StatusCodes.NOT_FOUND).json({
        message: "User not found",
        data: null,
        error: {},
        success: false,
      });
    }

    return res.status(StatusCodes.OK).json({
      message: "Successfully fetched the User",
      data: publicUser(response),
      error: {},
      success: true,
    });
  } catch (error) {
    console.error("Failed to fetch user", error);
    const handledError = errorResponse(error);
    return res.status(handledError.statusCode).json({
      message: handledError.message,
      data: null,
      error: { message: handledError.message },
      success: false,
    });
  }
};

const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const response = await userService.getAll();
    return res.status(StatusCodes.OK).json({
      message: "Successfully fetched the Users",
      data: response.map(publicUser),
      error: {},
      success: true,
    });
  } catch (error) {
    console.error("Failed to fetch users", error);
    const handledError = errorResponse(error);
    return res.status(handledError.statusCode).json({
      message: handledError.message,
      data: null,
      error: { message: handledError.message },
      success: false,
    });
  }
};
const createUser = async (_req: Request, res: Response) => {
  try {
    const response = await userService.create(_req.body);
    return res.status(StatusCodes.OK).json({
      message: "Created  the Users",
      data: publicUser(response),
      error: {},
      success: true,
    });
  } catch (error) {
    console.error("Failed to create user", error);
    const handledError = errorResponse(error);
    return res.status(handledError.statusCode).json({
      message: handledError.message,
      data: null,
      error: { message: handledError.message },
      success: false,
    });
  }
};

const SignIn = async (_req: Request, res: Response) => {
  try {
    const response = await userService.signIn(_req.body);
    return res.status(StatusCodes.OK).json({
      message: "Successfully Signed ",
      data: response,
      error: {},
      success: true,
    });
  } catch (error) {
    console.error("Failed to sign in", error);
    const handledError = errorResponse(error);
    return res.status(handledError.statusCode).json({
      message: handledError.message,
      data: null,
      error: { message: handledError.message },
      success: false,
    });
  }
};

export default { getUser, getAllUsers, createUser , SignIn};
