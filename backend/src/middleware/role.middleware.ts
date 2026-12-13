import { NextFunction, Request, Response } from "express";

type Role = "user" | "admin";

// Allows the request through only when the authenticated user has one of the
// given roles. Must run after the `authenticate` middleware.
export const authorizeRoles =
  (...allowedRoles: Role[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Your account type is not allowed to perform this action",
      });
    }

    next();
  };
