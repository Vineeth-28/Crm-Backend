import { validate } from "class-validator";
import { StatusCodes } from "http-status-codes";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { CreateUserDto } from "../dtos/user.dto.js";
import { SignInDto } from "../dtos/sign.dto.js";
import { CreateTicketDto } from "../dtos/create-ticket.dto.js";
import { UpdateTicketDto } from "../dtos/update-ticket.dto.js";

async function validateDto(
  req: Request,
  res: Response,
  next: NextFunction,
  dto: object,
  message: string,
) {
  const errors = await validate(dto, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message,
      errors: errors.map(({ property, constraints }) => ({
        property,
        constraints: Object.values(constraints ?? {}),
      })),
    });
    return;
  }

  req.body = Object.assign(dto, req.body);
  next();
}

export const createUserValidator: RequestHandler = async (req, res, next) => {
  await validateDto(
    req,
    res,
    next,
    Object.assign(new CreateUserDto(), req.body),
    "Invalid user data",
  );
};

export const signupValidator = createUserValidator;
export const signUpValidator = createUserValidator;

export const signInValidator: RequestHandler = async (req, res, next) => {
  await validateDto(
    req,
    res,
    next,
    Object.assign(new SignInDto(), req.body),
    "Invalid user data",
  );
};

export const signinValidator = signInValidator;
export const signInAuthValidator = signInValidator;

export const createTicketValidator: RequestHandler = async (req, res, next) => {
  await validateDto(
    req,
    res,
    next,
    Object.assign(new CreateTicketDto(), req.body),
    "Invalid ticket data",
  );
};

export const updateTicketValidator: RequestHandler = async (req, res, next) => {
  await validateDto(
    req,
    res,
    next,
    Object.assign(new UpdateTicketDto(), req.body),
    "Invalid ticket data",
  );
};

export default createUserValidator;
