import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { AuthenticatedRequest } from "../types/express.js";

export const verifyToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      res.status(401).json({ error: "No token provided" });
      return;
    }

    const decoded = jwt.verify(token, process.env.BACKEND_JWT_SECRET!) as {
      sub: string;
      role: string;
      email: string;
    };

    req.user = decoded;
    next();
  } catch (err: any) {
    console.error("Token verification failed:", err.message);
    res.status(403).json({ error: "Invalid or expired token" });
  }
};
