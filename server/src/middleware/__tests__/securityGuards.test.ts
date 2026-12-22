import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toPublicCompanyAdmin } from "../../controllers/CompaniesController";
import { UnsafeUrlError, assertPublicHttpUrl, publicOnlyLookup } from "../../utils/ssrf";
import { pickSessionUpdate } from "../../controllers/InterviewController";
import { apiGuard } from "../apiGuards";
import {
  canAccessCompany,
  isPublicDemoInterview,
  requireAnyRole,
  requireCompanyParamAccess,
  optionalAuth,
  requireSelfParam,
} from "../companyAccess";
import { pickProfileUpdate } from "../../utils/profileUpdate";

const run = (handler: any, req: Record<string, unknown>) =>
  new Promise<{ status?: number; passed: boolean }>((resolve) => {
    let status: number | undefined;
    const res: any = {
      headersSent: false,
      locals: {},
      status: (code: number) => ((status = code), res),
      json: () => (resolve({ status, passed: false }), res),
      clearCookie: () => res,
      cookie: () => res,
    };
    handler(
      { method: "GET", headers: {}, cookies: {}, params: {}, query: {}, body: {}, ...req },
      res,
      () => resolve({ status, passed: true }),
    );
  });

const member = { _id: "u1", roles: ["company_admin"], companyId: "c1" };
const admin = { _id: "a1", roles: ["super_admin"], companyId: "c9" };

describe("company access", () => {
  it("lets members reach their own company and platform admins any company", () => {
    assert.equal(canAccessCompany(member as any, "c1"), true);
    assert.equal(canAccessCompany(member as any, "c2"), false);
    assert.equal(canAccessCompany(admin as any, "c2"), true);
    assert.equal(canAccessCompany(undefined, "c1"), false);
    assert.equal(canAccessCompany({ roles: ["user"] } as any, undefined), false);
  });

  it("does not let a company admin open another company", async () => {
    assert.equal((await run(requireCompanyParamAccess, { user: member, params: { companyId: "c2" } })).status, 403);
    assert.equal((await run(requireCompanyParamAccess, { user: member, params: { companyId: "c1" } })).passed, true);
    assert.equal((await run(requireCompanyParamAccess, { params: { companyId: "c1" } })).status, 401);
  });

  it("checks roles from the roles array or a legacy role", async () => {
    const guard = requireAnyRole("admin");
    assert.equal((await run(guard, { user: { roles: ["admin"] } })).passed, true);
    assert.equal((await run(guard, { user: { role: "admin" } })).passed, true);
    assert.equal((await run(guard, { user: { roles: ["user"] } })).status, 403);
  });

  it("treats only unlinked interviews as public demos", () => {
    assert.equal(isPublicDemoInterview({ companyId: "", jobId: null }), true);
    assert.equal(isPublicDemoInterview({ companyId: "c1" }), false);
    assert.equal(isPublicDemoInterview({ jobApplicationId: "j1" }), false);
  });
});

describe("apiGuard", () => {
  it("rejects anonymous candidate, admin, openai and integrations calls", async () => {
    for (const path of [
      "/api/v1/candidates",
      "/api/v1/candidates/64b000000000000000000001/download-resume",
      "/api/v1/admin/users",
      "/api/v1/openai/create/data",
      "/api/v1/integrations/PLATFORM/publish",
    ]) {
      assert.equal((await run(apiGuard, { path, url: path })).status, 401, path);
    }
  });

  it("leaves public routes alone", async () => {
    for (const path of ["/api/v1/interviews/public", "/api/v1/public/integrations/x/publish", "/api/v1/jobs"]) {
      assert.equal((await run(apiGuard, { path, url: path })).passed, true, path);
    }
  });
});

describe("public company admin view", () => {
  it("keeps only minutes and Gmail status", () => {
    const view = toPublicCompanyAdmin({
      _id: "u1",
      email: "boss@example.com",
      minutesCounter: 5,
      subscription: { maxAllowed: 60, id: "sub_1" } as any,
      topups: [{ remainingMinutes: 10, amount: 99 } as any],
      integrations: { GMAIL: { isConnected: true, accountName: "hr@example.com", tokens: "secret" } as any },
    } as any);
    assert.deepEqual(view, {
      _id: "u1",
      minutesCounter: 5,
      subscription: { maxAllowed: 60 },
      topups: [{ remainingMinutes: 10 }],
      integrations: { GMAIL: { isConnected: true, accountName: "hr@example.com" } },
    });
  });
});

describe("integration URLs", () => {
  it("blocks private, metadata and non-http targets", async () => {
    for (const url of ["http://127.0.0.1/", "http://169.254.169.254/latest", "file:///etc/passwd", "http://10.0.0.5"]) {
      await assert.rejects(assertPublicHttpUrl(url), UnsafeUrlError, url);
    }
    await assert.doesNotReject(assertPublicHttpUrl("https://example.com", { resolve: async () => ["93.184.215.14"] }));
  });
});

describe("own-account routes", () => {
  it("only the signed-in user (or a platform admin) may update or change the password of /users/:userId", async () => {
    const guard = requireSelfParam();
    assert.equal((await run(guard, { params: { userId: "u2" } })).status, 401);
    assert.equal((await run(guard, { params: { userId: "u1" }, user: member })).passed, true);
    assert.equal((await run(guard, { params: { userId: "u2" }, user: member })).status, 404);
    assert.equal((await run(guard, { params: { userId: "u2" }, user: admin })).passed, true);
  });

  it("profile updates keep only profile fields and refuse operator keys", () => {
    assert.deepEqual(
      pickProfileUpdate({ preferences: { theme: "dark" }, roles: ["super_admin"], companyId: "c2", password: "x" }),
      { preferences: { theme: "dark" } },
    );
    assert.equal(pickProfileUpdate({ roles: ["super_admin"] }), undefined);
    assert.equal(pickProfileUpdate({ preferences: { $set: { roles: ["admin"] } } }), undefined);
    assert.equal(pickProfileUpdate({ "preferences.theme": "dark" }), undefined);
  });
});

describe("review follow-ups", () => {
  it("public session updates cannot change ownership or result links", () => {
    assert.deepEqual(
      pickSessionUpdate({
        candidateInfo: { name: "A" },
        locale: "en",
        companyId: "",
        jobId: "",
        transcriptId: "t1",
        evaluationId: "e1",
      }),
      { candidateInfo: { name: "A" }, locale: "en" },
    );
    assert.deepEqual(pickSessionUpdate(undefined), {});
  });

  it("optionalAuth: a stale session cookie carries on anonymously", async () => {
    assert.equal((await run(optionalAuth, {})).passed, true);
    const expired = await run(optionalAuth, { cookies: { accessToken: "not-a-jwt" } });
    assert.equal(expired.passed, true);
  });

  it("the connect-time lookup refuses private answers", async () => {
    const result = await new Promise<{ error: unknown }>((resolve) =>
      publicOnlyLookup("localhost", { all: true }, (error) => resolve({ error })),
    );
    assert.ok(result.error instanceof UnsafeUrlError);
  });
});

describe("pickProfileUpdate nesting", () => {
  it("rejects very deep nesting without overflowing the stack", () => {
    let deep: Record<string, unknown> = {};
    for (let i = 0; i < 10_000; i++) deep = { a: deep };
    assert.doesNotThrow(() => pickProfileUpdate({ preferences: deep }));
    assert.equal(pickProfileUpdate({ preferences: deep }), undefined);
  });
});
