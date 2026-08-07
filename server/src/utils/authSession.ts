import { Response } from "express";
import { User } from "../models/types/user";
import { TokenService } from "../services/tokenService";

export const issueAuthSession = (response: Response, user: User): string => {
  const userId = user._id?.toString() ?? user.userId;

  if (!userId || !user.email) {
    throw new Error("User missing id or email");
  }

  const tokenPair = TokenService.generateTokenPair({
    userId,
    email: user.email,
  });

  TokenService.setTokenCookies(response, tokenPair);

  return tokenPair.accessToken;
};
