import assert from "node:assert/strict";
import { test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import {
  createTicketValidator,
  updateTicketValidator,
} from "./auth.validators.js";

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

async function validateWith(
  validator: (req: Request, res: Response, next: NextFunction) => unknown,
  body: unknown,
) {
  const { response, result } = createResponse();
  let nextCalled = false;
  const next = (() => {
    nextCalled = true;
  }) as NextFunction;

  await validator({ body } as Request, response, next);
  return { nextCalled, ...result };
}

test("accepts a ticket with required creation fields", async () => {
  const result = await validateWith(createTicketValidator, {
    title: "Unable to sign in",
    description: "Customer cannot access the portal",
    clientName: "Example Corp",
  });

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
});

test("rejects ticket creation fields that should be assigned by the server", async () => {
  const result = await validateWith(createTicketValidator, {
    title: "Unable to sign in",
    description: "Customer cannot access the portal",
    clientName: "Example Corp",
    assignedTo: "attacker@example.com",
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
});

test("rejects invalid ticket statuses", async () => {
  const result = await validateWith(updateTicketValidator, {
    status: "DONE",
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
});
