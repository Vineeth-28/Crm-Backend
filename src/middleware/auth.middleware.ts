import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import { verifyJwt } from "../utils/auth.utils.js";

const unauthorized = (res: Parameters<RequestHandler>[1], message: string) =>
  res.status(StatusCodes.UNAUTHORIZED).json({
    success: false,
    message,
    data: null,
    error: { message },
  });

const forbidden = (res: Parameters<RequestHandler>[1], role: string) =>
  res.status(StatusCodes.FORBIDDEN).json({
    success: false,
    message: `${role} access required`,
    data: null,
    error: { message: `${role} access required` },
  });

export const requireAuth: RequestHandler = (req, res, next) => {
  const authorization = req.get("authorization");
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];

  if (!token) {
    return unauthorized(res, "Authentication required");
  }

  let payload;
  try {
    payload = verifyJwt(token);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return unauthorized(res, "Invalid or expired token");
    }

    return next(error);
  }

  if (
    typeof payload === "string" ||
    typeof payload.id !== "string" ||
    typeof payload.email !== "string" ||
    !Array.isArray(payload.role) ||
    !payload.role.every((role): role is string => typeof role === "string")
  ) {
    return unauthorized(res, "Invalid token claims");
  }

  req.authUser = {
    id: payload.id,
    email: payload.email,
    roles: payload.role,
  };
  return next();
};

const requireRole = (
  allowedRoles: string[],
  roleLabel: string,
): RequestHandler => {
  const authorize: RequestHandler = (req, res, next) => {
    if (!req.authUser) {
      return unauthorized(res, "Authentication required");
    }

    if (!req.authUser.roles.some((role) => allowedRoles.includes(role))) {
      return forbidden(res, roleLabel);
    }

    return next();
  };

  return (req, res, next) => {
    if (req.authUser) {
      return authorize(req, res, next);
    }

    return requireAuth(req, res, (error) => {
      if (error) {
        return next(error);
      }

      return authorize(req, res, next);
    });
  };
};

export const requireAdmin: RequestHandler = requireRole(["ADMIN"], "Admin");

export const requireEngineerOrAdmin: RequestHandler = requireRole(
  ["ENGINEER", "ADMIN"],
  "Engineer or admin",
);
