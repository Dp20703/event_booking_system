import { NextFunction, Request, Response } from "express";

import { authorizeRoles } from "../../src/middleware/role.middleware";

const run = (user?: { role: "user" | "admin" }) => {
  const req = { user } as unknown as Request;
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const res = { status } as unknown as Response;
  const next = jest.fn() as unknown as NextFunction;

  authorizeRoles("user")(req, res, next);

  return { status, json, next };
};

describe("authorizeRoles", () => {
  it("allows a user with a permitted role", () => {
    const { next, status } = run({ role: "user" });

    expect(next).toHaveBeenCalledTimes(1);
    expect(status).not.toHaveBeenCalled();
  });

  it("rejects an admin when only users are allowed", () => {
    const { next, status } = run({ role: "admin" });

    expect(status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a request with no authenticated user", () => {
    const { next, status } = run(undefined);

    expect(status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
