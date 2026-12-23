/**
 * Company-scoped access rules.
 *
 * - Platform admins (`admin`, `super_admin`) reach everything.
 * - Other signed-in users reach their own company's data only
 *   (`user.companyId`), including company admins.
 * - Records of another company answer 404, so ids can't be probed.
 */
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { ObjectId } from "mongodb";

import {
  DBCollectionsEnum,
  getDocumentFromDb,
  getDocumentsByQueryFromDb,
} from "../models/mongoDb";
import { User, UserRoleEnum } from "../models/types/user";
import { TokenService } from "../services/tokenService";

type MaybeUser = Partial<User> & { _id?: unknown; role?: unknown };

const PLATFORM_ADMIN_ROLES: string[] = [UserRoleEnum.admin, UserRoleEnum.super_admin];

/** Roles from `roles` (array) or a legacy single `role`. */
export const rolesOf = (user: MaybeUser | undefined | null): string[] => {
  if (!user) return [];
  if (Array.isArray(user.roles)) return user.roles.map(String);
  return typeof user.role === "string" ? [user.role] : [];
};

export const hasAnyRole = (user: MaybeUser | undefined | null, roles: string[]) =>
  rolesOf(user).some((role) => roles.includes(role));

export const isPlatformAdmin = (user: MaybeUser | undefined | null) =>
  hasAnyRole(user, PLATFORM_ADMIN_ROLES);

const str = (value: unknown): string | undefined =>
  value === undefined || value === null || value === "" ? undefined : String(value);

export const canAccessCompany = (
  user: MaybeUser | undefined | null,
  companyId: unknown,
): boolean => {
  if (!user) return false;
  if (isPlatformAdmin(user)) return true;
  const own = str(user.companyId);
  return !!own && own === str(companyId);
};

/** 401 without a user, 403 unless one of `roles` (roles array or legacy role). */
export const requireAnyRole =
  (...roles: string[]): RequestHandler =>
  (request, response, next) => {
    const user = request.user as MaybeUser | undefined;
    if (!user) {
      response.status(401).json({ message: "Unauthorized" });
      return;
    }
    if (!hasAnyRole(user, roles)) {
      response.status(403).json({ message: "Forbidden" });
      return;
    }
    next();
  };

export const requirePlatformAdmin = requireAnyRole(...PLATFORM_ADMIN_ROLES);

/**
 * `params.companyId` must be the caller's company (platform admins pass).
 * Unlike the old `requireSameCompany`, a company admin of another company
 * does not pass.
 */
export const requireCompanyParamAccess: RequestHandler = (request, response, next) => {
  const user = request.user as MaybeUser | undefined;
  if (!user) {
    response.status(401).json({ message: "Unauthorized" });
    return;
  }
  const { companyId } = request.params;
  if (!companyId) {
    response.status(400).json({ message: "Company ID is required" });
    return;
  }
  if (!canAccessCompany(user, companyId)) {
    response.status(403).json({ message: "Forbidden: not your company" });
    return;
  }
  next();
};

/**
 * Sets `request.user` when a valid access token cookie is present; carries on
 * anonymously when there are no session cookies; answers 401 when a session
 * cookie is present but does not verify. For routes that also serve public
 * records.
 */
export const optionalAuth: RequestHandler = async (request, response, next) => {
  let accessToken: string | undefined;
  let refreshToken: string | undefined;
  try {
    ({ accessToken, refreshToken } = TokenService.extractTokenFromCookies(request) as {
      accessToken?: string;
      refreshToken?: string;
    });
  } catch {
    // No readable cookies: anonymous.
  }
  if (!accessToken && !refreshToken) {
    next();
    return;
  }
  try {
    if (!accessToken) throw new Error("Access token missing");
    const decoded = TokenService.verifyAccessToken(accessToken) as { userId?: string };
    if (decoded?.userId && ObjectId.isValid(decoded.userId)) {
      const user = await getDocumentFromDb(new ObjectId(decoded.userId), DBCollectionsEnum.users);
      if (user) request.user = user as Request["user"];
    }
  } catch {
    // The access token no longer verifies (usually expired): carry on
    // anonymously so public reads still work. When the refresh cookie is still
    // valid, mark the session stale: guards that would deny a private record
    // (and the company-admin read) answer 401, the web client refreshes once
    // and retries as the signed-in user. A refresh cookie that doesn't verify
    // either is ignored, so public pages never bounce to the login.
    try {
      if (refreshToken && TokenService.verifyRefreshToken(refreshToken)) {
        response.locals.staleSession = true;
      }
    } catch {
      // Expired or invalid refresh token: plain anonymous.
    }
  }
  next();
};

/** 404 for a private record; 401 when the caller's session cookie was stale, so the client refreshes. */
const denyPrivate = (response: Response, message = "Not found") => {
  if (response.locals.staleSession) {
    response.status(401).json({ message: "Unauthorized" });
    return;
  }
  response.status(404).json({ message });
};

const loadById = async (id: string, collection: DBCollectionsEnum) =>
  ObjectId.isValid(id) ? ((await getDocumentFromDb(new ObjectId(id), collection)) as Record<string, unknown> | null) : null;

/**
 * Candidate records are de-duplicated across companies (by email and name), so
 * a record created by one company can carry another company's applications.
 */
const hasApplicationFromCompany = async (candidateId: string, companyId: unknown) => {
  const company = str(companyId);
  if (!company) return false;
  const applications = (await getDocumentsByQueryFromDb(
    {
      $and: [
        { $or: [{ candidateId }, { candidateId: new ObjectId(candidateId) }] },
        { $or: [{ companyId: company }, ...(ObjectId.isValid(company) ? [{ companyId: new ObjectId(company) }] : [])] },
      ],
    },
    DBCollectionsEnum.jobs_applications,
  )) as Array<{ jobId?: unknown }>;
  // Older applications stored a client-sent companyId: trust the job's company.
  for (const application of applications) {
    const jobId = str(application.jobId);
    const job = jobId ? await loadById(jobId, DBCollectionsEnum.jobs) : null;
    if (job && str(job.companyId) === company) return true;
  }
  return false;
};

/**
 * `params[param]` names a candidate of the caller's company. For reads
 * (`mode: "read"`), a candidate who applied to one of the caller's company's
 * jobs also counts. 404 otherwise.
 */
export const requireCandidateAccess =
  (param = "candidateId", { mode = "write" }: { mode?: "read" | "write" } = {}): RequestHandler =>
  async (request: Request, response: Response, next: NextFunction) => {
    const id = request.params[param];
    if (!id || !ObjectId.isValid(id)) {
      response.status(400).json({ message: `'${param}' is invalid` });
      return;
    }
    try {
      const candidate = await loadById(id, DBCollectionsEnum.candidates);
      const user = request.user as MaybeUser;
      const allowed =
        !!candidate &&
        (canAccessCompany(user, candidate.companyId) ||
          (mode === "read" && !!user && (await hasApplicationFromCompany(id, (user as { companyId?: unknown }).companyId))));
      if (!allowed) {
        response.status(404).json({ message: "Candidate not found" });
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };

/** `params[param]` names an application to a job of the caller's company. 404 otherwise. */
export const requireJobApplicationAccess =
  (param = "jobApplicationId"): RequestHandler =>
  async (request: Request, response: Response, next: NextFunction) => {
    try {
      const application = await loadById(String(request.params[param]), DBCollectionsEnum.jobs_applications);
      // Older applications stored a client-sent companyId: trust the job's company.
      const job = application ? await loadById(String(application.jobId), DBCollectionsEnum.jobs) : null;
      if (!job || !canAccessCompany(request.user as MaybeUser, job.companyId)) {
        response.status(404).json({ message: "Job application not found" });
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };

/** Demo interviews: not tied to a company, job, user or job application. */
export const isPublicDemoInterview = (interview: Record<string, unknown>) =>
  ["companyId", "jobId", "userId", "jobApplicationId"].every((key) => !str(interview[key]));

const findInterview = async (
  by: "interview" | "transcript" | "evaluation",
  id: string,
): Promise<Record<string, unknown> | null> => {
  if (by === "interview") return loadById(id, DBCollectionsEnum.interviews);
  const field = by === "transcript" ? "transcriptId" : "evaluationId";
  const [interview] = await getDocumentsByQueryFromDb(
    { $or: [{ [field]: new ObjectId(id) }, { [field]: id }] },
    DBCollectionsEnum.interviews,
  );
  return (interview as Record<string, unknown>) ?? null;
};

/**
 * The interview behind `params[param]` (an interview, transcript or
 * evaluation id) must be a public demo interview, or belong to the caller's
 * company. Pair with `optionalAuth`. 404 otherwise.
 */
export const requireInterviewAccess =
  (by: "interview" | "transcript" | "evaluation", param: string): RequestHandler =>
  async (request: Request, response: Response, next: NextFunction) => {
    const id = request.params[param];
    if (!id || !ObjectId.isValid(id)) {
      response.status(400).json({ message: `'${param}' is invalid` });
      return;
    }
    try {
      const interview = await findInterview(by, id);
      const allowed =
        !!interview &&
        (isPublicDemoInterview(interview) ||
          canAccessCompany(request.user as MaybeUser, interview.companyId));
      if (!allowed) {
        denyPrivate(response);
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };

/**
 * `/users/:userId` routes act on the signed-in user only; platform admins may
 * act on anyone. Another user's id answers 404 so ids cannot be probed.
 */
export const requireSelfParam =
  (param = "userId"): RequestHandler =>
  (request, response, next) => {
    const user = request.user;
    if (!user?._id) {
      response.status(401).json({ message: "Unauthorized" });
      return;
    }
    if (String(user._id) === String(request.params[param]) || isPlatformAdmin(user)) {
      next();
      return;
    }
    response.status(404).json({ message: "Not found" });
  };
