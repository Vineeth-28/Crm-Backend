import assert from "node:assert/strict";
import { test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import createUserValidator, {
  signInValidator,
} from "./user.validator.js";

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

async function validateBody(body: unknown) {
  const { response, result } = createResponse();
  let nextCalled = false;
  const next = (() => {
    nextCalled = true;
  }) as NextFunction;

  await createUserValidator(
    { body } as Request,
    response,
    next,
  );

  return { nextCalled, ...result };
}

test("accepts a valid user payload", async () => {
  const result = await validateBody({
    name: "Alex",
    email: "alex@example.com",
    password: "password123",
  });

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
});

test("rejects invalid fields and unknown properties", async () => {
  const result = await validateBody({
    name: "",
    email: "not-an-email",
    password: "short",
    isAdmin: true,
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
  assert.deepEqual(
    (result.body as { errors: Array<{ property: string }> }).errors.map(
      ({ property }) => property,
    ),
    ["isAdmin", "name", "email", "password"],
  );
});

test("sign-in validator accepts email and password", async () => {
  const { response, result } = createResponse();
  let nextCalled = false;
  const next = (() => {
    nextCalled = true;
  }) as NextFunction;

  await signInValidator(
    {
      body: {
        email: "alex@example.com",
        password: "password123",
      },
    } as Request,
    response,
    next,
  );

  assert.equal(nextCalled, true);
  assert.equal(result.statusCode, undefined);
});
