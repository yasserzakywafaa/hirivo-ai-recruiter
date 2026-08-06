import CandidatesController from "../controllers/CandidatesController";
import END_POINTS from "../models/endpoints";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";

const candidatesRouter = Router();

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_ALL_CANDIDATES,
  CandidatesController.getAllCandidates
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_CANDIDATES_BY_COMPANY_ID(":companyId"),
  CandidatesController.getCandidatesByCompanyId
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_CANDIDATES_BY_COMPANY_ID_WITH_JOB_DETAILS(
    ":companyId"
  ),
  CandidatesController.getCandidatesByCompanyIdWithJobDetails
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.GET_CANDIDATE_BY_ID(":candidateId"),
  CandidatesController.getCandidateById
);

candidatesRouter.get(
  END_POINTS.JOBS.JOB_APPLICATIONS.GET_ALL_JOB_APPLICATIONS_BY_CANDIDATE_ID(
    ":candidateId"
  ),
  CandidatesController.getCandidateJobApplications
);

candidatesRouter.delete(
  END_POINTS.CANDIDATE.DELETE_CANDIDATE(":candidateId"),
  authenticateToken,
  CandidatesController.deleteCandidate
);

candidatesRouter.get(
  END_POINTS.CANDIDATE.DOWNLOAD_RESUME(":candidateId"),
  CandidatesController.downloadResume
);

export default candidatesRouter;
