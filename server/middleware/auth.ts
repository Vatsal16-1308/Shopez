import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db, User } from "../db/store.ts";

const JWT_SECRET = process.env.JWT_SECRET || "shopez_jwt_secret_key_2026";

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export function protect(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string };

      const users = db.getUsers();
      const user = users.find((u) => u.id === decoded.id);

      if (!user) {
        res.status(401).json({ message: "Not authorized, user not found" });
        return;
      }

      req.user = user;
      next();
    } catch (error) {
      console.error("JWT verification error", error);
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    res.status(401).json({ message: "Not authorized, no token" });
  }
}

export function admin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Not authorized as an admin" });
  }
}

export function generateToken(id: string): string {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: "30d" });
}
