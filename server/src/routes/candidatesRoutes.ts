import CandidatesController from "../controllers/CandidatesController";
// Sign-in for every /api/v1/candidates route comes from apiGuard (server.ts).
import {
  requireCandidateAccess,
  requireCompanyParamAccess,
  requirePlatformAdmin,
} from "../middleware/companyAccess";
import END_POINTS from "../models/endpoints";
import { authenticateToken } from "../middleware/authMiddleware";
import { Router } from "express";

const candidatesRouter = Router();

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_ALL_CANDIDATES,
  requirePlatformAdmin,
  CandidatesController.getAllCandidates
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_CANDIDATES_BY_COMPANY_ID(":companyId"),
  requireCompanyParamAccess,
  CandidatesController.getCandidatesByCompanyId
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_CANDIDATES_BY_COMPANY_ID_WITH_JOB_DETAILS(
    ":companyId"
  ),
  requireCompanyParamAccess,
  CandidatesController.getCandidatesByCompanyIdWithJobDetails
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_CANDIDATE_BY_ID(":candidateId"),
  requireCandidateAccess("candidateId", { mode: "read" }),
  CandidatesController.getCandidateById
);

candidatesRouter.get(
  END_POINTS.JOBS.JOB_APPLICATIONS.GET_ALL_JOB_APPLICATIONS_BY_CANDIDATE_ID(
    ":candidateId"
  ),
  // Under /api/v1/jobs, so not covered by apiGuard's /api/v1/candidates prefix.
  authenticateToken,
  requireCandidateAccess("candidateId", { mode: "read" }),
  CandidatesController.getCandidateJobApplications
);

candidatesRouter.delete(
  END_POINTS.CANDIDATE.DELETE_CANDIDATE(":candidateId"),
  requireCandidateAccess(),
  CandidatesController.deleteCandidate
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.DOWNLOAD_RESUME(":candidateId"),
  requireCandidateAccess("candidateId", { mode: "read" }),
  CandidatesController.downloadResume
);

export default candidatesRouter;
