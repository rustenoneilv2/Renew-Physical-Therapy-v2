import type { Request, Response, NextFunction } from "express";

export function adminAuth(req: Request, res: Response, next: NextFunction) {
  const adminSecret = req.headers["x-admin-secret"];
  const expectedSecret = process.env.ADMIN_SECRET || "admin-secret-key";

  if (!adminSecret) {
    return res.status(401).json({ error: "Admin authentication required" });
  }

  if (adminSecret !== expectedSecret) {
    return res.status(403).json({ error: "Invalid admin credentials" });
  }

  next();
}
