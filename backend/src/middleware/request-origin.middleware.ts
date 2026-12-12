import type { NextFunction, Request, Response } from "express";
import { isAllowedRequestOrigin } from "../utils/request-origin.js";

export const createValidateRequestOrigin = (allowedOrigins: string[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!isAllowedRequestOrigin(req.method, req.get("Origin"), allowedOrigins)) {
      res.status(403).json({ message: "Request origin is not allowed" });
      return;
    }

    next();
  };
