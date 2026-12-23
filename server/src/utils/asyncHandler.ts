import { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Express 4 does not catch a rejected async handler: the error would stop the
 * whole server. This sends it to the central error handler instead.
 */
export const asyncHandler =
  (
    handler: (request: Request, response: Response, next: NextFunction) => Promise<unknown>
  ): RequestHandler =>
  (request, response, next) => {
    handler(request, response, next).catch(next);
  };
