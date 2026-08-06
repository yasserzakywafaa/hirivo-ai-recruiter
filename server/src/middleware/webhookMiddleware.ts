import { NextFunction, Request, Response } from "express";

import CONFIG from "../config";
import { ObjectId } from "mongodb";
import { RequestUser } from "./authMiddleware";
import { UserRoleEnum } from "../models/types/user";
import crypto from "crypto";

export const webhookAuthMiddleware = async (
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> => {
  console.log("🔑 Webhook middleware. Authenticating...");
  const signature = request.headers["x-webhook-signature"] as string;
  const payload = JSON.stringify(request.body);

  if (!CONFIG.N8N_WEBHOOK_SECRET) {
    response.status(401).json({ error: "❌ N8N webhook secret is not set" });
    return;
  }

  const expectedSignature = crypto
    .createHash("sha256")
    .update(payload + CONFIG.N8N_WEBHOOK_SECRET)
    .digest("hex");

  if (signature !== expectedSignature) {
    response.status(401).json({ error: "❌ Invalid webhook signature" });
    return;
  }

  // Attach minimal admin user - only what's actually needed
  request.user = {
    _id: CONFIG.IS_DEV
      ? new ObjectId("684832704c5cd28ca2378697")
      : new ObjectId("6849cc1d1c00b04020f24886"),
    roles: [UserRoleEnum.admin],
  } as RequestUser;

  console.log(
    `✅ Webhook middleware. Authenticated for admin: ${request.user._id}`
  );
  next();
};
