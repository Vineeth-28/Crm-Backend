import { validate } from "class-validator";
import { StatusCodes } from "http-status-codes";
import type { RequestHandler } from "express";
import { CreateUserDto } from "../dtos/user.dto.js";
import {SignInDto} from '../dtos/sign.dto.js'

const createUserValidator: RequestHandler = async (req, res, next) => {
  const incomingRequest = Object.assign(new CreateUserDto(), req.body);
  const errors = await validate(incomingRequest, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Invalid user data",
      errors: errors.map(({ property, constraints }) => ({
        property,
        constraints: Object.values(constraints ?? {}),
      })),
    });
  }

  return next();
};

const SignInValidator: RequestHandler = async (req, res, next) => {
  const incomingRequest = Object.assign(new SignInDto(), req.body.email,req.body.password
);
  const errors = await validate(incomingRequest, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Invalid user data",
      errors: errors.map(({ property, constraints }) => ({
        property,
        constraints: Object.values(constraints ?? {}),
      })),
    });
  }

  return next();
};

export default SignInValidator ;