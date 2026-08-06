import { NextFunction, Request, Response } from "express";

import AuthController from "../controllers/AuthController";
import CONFIG from "../config";
import { ObjectId } from "mongodb";
import { User } from "../models/types/user";
import { handleRefreshToken } from "../services/auth/auth";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}

export type RequestUser = User & { _id: ObjectId };

export const authenticateToken = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  let token: string | undefined;
  const authHeader = request.headers["authorization"];

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if (request.cookies.token) {
    token = request.cookies.token;
  }

  // console.log("🍪 authenticateToken:>>>", {
  //   // token: token?.slice(0, 15),
  //   // authHeader,
  //   // cookies: request.cookies,
  //   origin: request.headers.origin,
  //   host: request.headers.host,
  // });

  if (!token) {
    console.error("❌ No token provided!");
    return response.status(401).json({ message: "❌ No token provided!" });
  }

  try {
    const decoded = jwt.verify(token, CONFIG.JWT_SECRET!) as User & {
      _id: ObjectId;
    };
    if (!decoded._id) {
      console.error("❌ Invalid token format!");
      return response.status(403).json({ message: "❌ Invalid token format!" });
    }
    request.user = decoded;
    return next();
  } catch (error: any) {
    if (error instanceof jwt.TokenExpiredError) {
      console.log("🔄 Token expired, attempting refresh...");

      try {
        const refreshResult = await handleRefreshToken(token);
        if (refreshResult.token) {
          const maxAge = 7 * 24 * 60 * 60; // 7 days
          AuthController.setAuthCookie(
            request,
            response,
            refreshResult.token,
            maxAge
          );

          const newDecoded = jwt.verify(
            refreshResult.token,
            CONFIG.JWT_SECRET!
          ) as User & {
            _id: ObjectId;
          };
          request.user = newDecoded;
          return next();
        }
      } catch (refreshError: any) {
        console.error("❌ Token refresh failed!", {
          errorMessage: refreshError.message,
          errorName: refreshError.name,
        });
        return response.status(403).json({ message: "❌ Invalid token!" });
      }
    }

    console.error("❌ Invalid token!", {
      errorMessage: error.message,
      errorName: error.name,
    });
    return response.status(403).json({ message: "❌ Invalid token!" });
  }
};
