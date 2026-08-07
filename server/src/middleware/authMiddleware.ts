import { DBCollectionsEnum, getDocumentFromDb } from "../models/mongoDb";
import { RequestHandler } from "express";

import { ObjectId } from "mongodb";
import { TokenService } from "../services/tokenService";
import { User } from "../models/types/user";
import {
  createCookieAuthMiddleware,
  TokenPayload,
} from "@yasserzakywafaa/server-core";

export type RequestUser = User & { _id: ObjectId };

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}

const coreAuthMiddleware = createCookieAuthMiddleware<User, TokenPayload>({
  tokenService: TokenService,
  resolveUser: async (decoded) =>
    (await getDocumentFromDb(
      new ObjectId(decoded.userId),
      DBCollectionsEnum.users
    )) as User,
  messages: {
    missingToken: "No access token provided",
    invalidToken: "Invalid access token",
    userNotFound: "User not found",
  },
  clearCookiesOnFailure: false,
  resolverErrors: "unauthorized",
});

export const authenticateToken: RequestHandler = (request, response, next) => {
  const { accessToken } = TokenService.extractTokenFromCookies(request);

  if (!accessToken) {
    TokenService.clearTokenCookies(response);
    response.status(401).json({ message: "No access token provided" });
    return;
  }

  coreAuthMiddleware(request, response, next);
};
