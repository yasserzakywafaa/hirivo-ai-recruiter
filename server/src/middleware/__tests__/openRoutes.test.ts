import assert from "node:assert/strict";
import { describe, it } from "node:test";
import express from "express";
import type { AddressInfo } from "node:net";

import END_POINTS from "../../models/endpoints";
import { interviewLinkEmailLimiter } from "../rateLimiter";
import { asyncHandler } from "../../utils/asyncHandler";
import googleRoutes from "../../routes/googleRoutes";
import jobsRoutes from "../../routes/jobsRoutes";
import publicApiRoutes from "../../routes/publicApiRoutes";
import { INTERVIEW_PAGE_FIELDS } from "../../services/interview/interviewService";
import { buildCandidateInterviewEmail } from "../../services/interview/interviewEmailService";

const id = "64b000000000000000000001";

const call = async (method: string, path: string, body?: unknown) => {
  const app = express();
  app.use(express.json());
  app.use(publicApiRoutes, googleRoutes, jobsRoutes);
  const server = app.listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    return response.status;
  } finally {
    server.close();
  }
};

describe("routes that used to be open", () => {
  it("needs a signed-in user to create or delete an API key", async () => {
    assert.equal(await call("POST", END_POINTS.PUBLIC_API.GENERATE_API_KEY, { userId: id }), 401);
    assert.equal(await call("DELETE", END_POINTS.PUBLIC_API.DELETE_API_KEY, { userId: id }), 401);
  });

  it("does not send email for a user id in the request", async () => {
    const body = { userId: id, candidateEmail: "x@example.com", interviewLink: "https://evil.example" };
    assert.equal(await call("POST", END_POINTS.GOOGLE.SEND_INTERVIEW_LINK_EMAIL, body), 401);
  });

  it("needs a signed-in recruiter to read an application", async () => {
    assert.equal(await call("GET", END_POINTS.JOBS.JOB_APPLICATIONS.GET_JOB_APPLICATION_BY_ID(id)), 401);
  });
});

describe("interview link email limit", () => {
  const send = async (user: unknown, body: unknown) => {
    const app = express();
    app.use(express.json());
    app.use((request, _response, next) => {
      (request as any).user = user;
      next();
    });
    app.post("/send", interviewLinkEmailLimiter, (_request, response) => void response.sendStatus(200));
    const server = app.listen(0);
    try {
      const { port } = server.address() as AddressInfo;
      const statuses: number[] = [];
      for (let i = 0; i < 6; i++) {
        const response = await fetch(`http://127.0.0.1:${port}/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        statuses.push(response.status);
      }
      return statuses;
    } finally {
      server.close();
    }
  };

  it("limits application links, also for signed-in users", async () => {
    assert.deepEqual(await send({ _id: "u1" }, { candidateEmail: "a@example.com" }), Array(6).fill(200));
    assert.equal((await send({ _id: "u1" }, { jobApplicationId: id })).at(-1), 429);
  });
});

describe("bad requests do not stop the server", () => {
  it("answers 400 when an application has no CV", async () => {
    assert.equal(await call("POST", END_POINTS.JOBS.APPLY_FOR_JOB(id), {}), 400);
  });

  it("sends a rejected handler to the error handler", async () => {
    const error = new Error("rejected");
    const received = await new Promise((resolve) => {
      asyncHandler(async () => {
        throw error;
      })({} as any, {} as any, resolve);
    });
    assert.equal(received, error);
  });
});

describe("candidate pages", () => {
  it("never read the CV, phone number or whole records", () => {
    assert.deepEqual(Object.keys(INTERVIEW_PAGE_FIELDS.candidate), [
      "_id", "firstName", "lastName", "email", "candidateRelevancy",
    ]);
    assert.deepEqual(Object.keys(INTERVIEW_PAGE_FIELDS.jobApplication), ["_id", "status"]);
    assert.equal("createdBy" in INTERVIEW_PAGE_FIELDS.job, false);
  });

  it("builds the email from the stored application", () => {
    const email = buildCandidateInterviewEmail(id, {
      job: { slug: "dev", jobParams: { title: "Dev", interviewProcess: { interviewLanguage: "de" } } } as any,
      company: { name: "Acme", slug: "acme" } as any,
      candidate: { firstName: "A", lastName: "B", email: "a@example.com" } as any,
    });
    assert.equal(email.candidateEmail, "a@example.com");
    assert.ok(email.interviewLink.endsWith(`/de/jobs/acme/dev/${id}/interview`));
  });
});
