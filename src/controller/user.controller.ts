import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import UserService from "../services/user.service.js";
import UserRepository from "../repositories/user.repository.js";
import type { CreateUserDto } from "../dtos/user.dto.js";
const userService: UserService = new UserService(new UserRepository());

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
      data: response,
      error: {},
      success: true,
    });
  } catch (error) {
    console.error("Failed to fetch user", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Something went wrong",
      data: null,
      error: { message: "Unable to fetch the User" },
      success: false,
    });
  }
};

const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const response = await userService.getAll();
    return res.status(StatusCodes.OK).json({
      message: "Successfully fetched the Users",
      data: response,
      error: {},
      success: true,
    });
  } catch (error) {
    console.error("Failed to fetch users", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Something went wrong",
      data: null,
      error: { message: "Unable to fetch Users" },
      success: false,
    });
  }
};
const createUser = async (_req: Request, res: Response) => {
  try {
    const response = await userService.create(_req.body);
    return res.status(StatusCodes.OK).json({
      message: "Created  the Users",
      data: response,
      error: {},
      success: true,
    });
  } catch (error) {
    console.error("Failed to fetch users", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Something went wrong",
      data: null,
      error: { message: "Unable to create User" },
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
    console.error("Failed to fetch users", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      message: "Something went wrong",
      data: null,
      error: { message: "Unable to create User" },
      success: false,
    });
  }
};

export default { getUser, getAllUsers, createUser , SignIn};
