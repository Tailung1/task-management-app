import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AppConfig } from "../config.js";
import { isUuid } from "../utils/request.validation.js";
import { findAuthTokenVersion } from "../db/queries/auth.query.js";
import { readAuthCookie } from "../utils/auth-cookie.js";

function readBearerToken(authorization: string | undefined): string | null {
  if (!authorization) return null;

  const [scheme, token, extra] = authorization.split(" ");
  return scheme === "Bearer" && token && !extra ? token : null;
}

export const createAuthenticate = (jwtSecret: AppConfig["jwtSecret"]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    let decoded: string | jwt.JwtPayload;
    try {
      const token =
        readAuthCookie(req.headers.cookie) ?? readBearerToken(req.headers.authorization);
      if (!token) {
        res.status(401).json({
          message: "Authentication required",
        });
        return;
      }

      decoded = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
    } catch {
      res.status(401).json({
        message: "Invalid or expired token",
      });
      return;
    }

    if (
      typeof decoded !== "object" ||
      !isUuid(decoded.userId) ||
      typeof decoded.authTokenVersion !== "number" ||
      !Number.isSafeInteger(decoded.authTokenVersion) ||
      decoded.authTokenVersion < 0
    ) {
      res.status(401).json({ message: "Invalid or expired token" });
      return;
    }

    try {
      const currentVersion = await findAuthTokenVersion(decoded.userId);
      if (currentVersion === null || decoded.authTokenVersion !== currentVersion) {
        res.status(401).json({ message: "Invalid or expired token" });
        return;
      }

      req.user = { id: decoded.userId };
      next();
    } catch (error) {
      next(error);
    }
  };
