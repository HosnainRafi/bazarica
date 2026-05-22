import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/express.js";

export const authorizeRole = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role;

    if (userRole === "admin") {
      next();
      return;
    }

    if (!userRole || !allowedRoles.includes(userRole)) {
      res.status(403).json({ error: "Forbidden: Access denied" });
      return;
    }

    next();
  };
};
