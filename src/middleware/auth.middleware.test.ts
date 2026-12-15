import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from "express";
import { generateJwt } from "../utils/auth.utils.js";
import {
  requireAdmin,
  requireEngineerOrAdmin,
} from "./auth.middleware.js";

function createRequest(authorization?: string) {
  return {
    get: (name: string) =>
      name.toLowerCase() === "authorization" ? authorization : undefined,
  } as Request;
}

function createResponse() {
  const result: { statusCode?: number; body?: unknown } = {};
  const response = {
    status(statusCode: number) {
      result.statusCode = statusCode;
      return this;
    },
    json(body: unknown) {
      result.body = body;
      return this;
    },
  };
  return { response: response as unknown as Response, result };
}

function runMiddleware(
  authorization?: string,
  middleware: RequestHandler = requireAdmin,
) {
  const { response, result } = createResponse();
  let nextCalled = false;
  const next = (() => {
    nextCalled = true;
  }) as NextFunction;

  middleware(createRequest(authorization), response, next);
  return { nextCalled, ...result };
}

test("rejects requests without a bearer token", () => {
  const result = runMiddleware();

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 401);
});

test("rejects authenticated users without the admin role", () => {
  const token = generateJwt({
    id: "user-1",
    email: "user@example.com",
    role: ["USER"],
  });
  const result = runMiddleware(`Bearer ${token}`);

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
});

test("allows authenticated admins", () => {
  const token = generateJwt({
    id: "admin-1",
    email: "admin@example.com",
    role: ["ADMIN"],
  });
  const result = runMiddleware(`Bearer ${token}`);

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
});

test("allows engineers to access engineer-or-admin routes", () => {
  const token = generateJwt({
    id: "engineer-1",
    email: "engineer@example.com",
    role: ["ENGINEER"],
  });
  const result = runMiddleware(
    `Bearer ${token}`,
    requireEngineerOrAdmin,
  );

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
});
