import {
  optionalAuth,
  requireCompanyParamAccess,
  requireInterviewAccess,
  requirePlatformAdmin,
} from "../middleware/companyAccess";
import {
  resumeUploadMiddleware,
  upload,
} from "../middleware/fileUploadMiddleware";

import END_POINTS from "../models/endpoints";
import InterviewController from "../controllers/InterviewController";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";

const interviewRouter = Router();

// Define API routes
interviewRouter.post(
  END_POINTS.INTERVIEW.SESSION.START,
  InterviewController.saveSessionData
);
interviewRouter.put(
  END_POINTS.INTERVIEW.SESSION.UPDATE(":interviewId"),
  // Public for demo interviews; a company interview needs a member of it.
  optionalAuth,
  requireInterviewAccess("interview", "interviewId"),
  InterviewController.updateSessionData
);

interviewRouter.post(
  END_POINTS.INTERVIEW.CANDIDATE.PARSE_INFO,
  resumeUploadMiddleware,
  InterviewController.candidateRelevancyCheck
);

interviewRouter.post(
  END_POINTS.INTERVIEW.VIDEO_INTERVIEW.START,
  InterviewController.startVideoInterview
);

interviewRouter.post(
  END_POINTS.INTERVIEW.VIDEO_INTERVIEW.END,
  InterviewController.endVideoInterview
);

interviewRouter.post(
  END_POINTS.WEBHOOKS.TAVUS,
  InterviewController.videoInterviewWebhook
);

interviewRouter.get(
  END_POINTS.INTERVIEW.VIDEO_INTERVIEW.GET_CONVERSATION_STATUS(
    ":conversationId"
  ),
  InterviewController.getTavusConversationById
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_ALL_INTERVIEWS,
  authenticateToken,
  requirePlatformAdmin,
  InterviewController.getAllInterviews
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_ALL_PUBLIC_INTERVIEWS,
  InterviewController.getAllPublicInterviews
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEWS_BY_COMPANY_ID(":companyId"),
  authenticateToken,
  requireCompanyParamAccess,
  InterviewController.getInterviewsByCompanyId
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_BY_ID(":interviewId"),
  optionalAuth,
  requireInterviewAccess("interview", "interviewId"),
  InterviewController.getInterviewById
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_INTERVIEW_WITH_DETAILS_BY_ID(":interviewId"),
  optionalAuth,
  requireInterviewAccess("interview", "interviewId"),
  InterviewController.getInterviewWithDetailsById
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_TRANSCRIPT(":transcriptId"),
  optionalAuth,
  requireInterviewAccess("transcript", "transcriptId"),
  InterviewController.getConversationTranscriptById
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_CONVERSATION_EVALUATION(":evaluationId"),
  optionalAuth,
  requireInterviewAccess("evaluation", "evaluationId"),
  InterviewController.getCandidateEvaluationById
);

interviewRouter.get(
  END_POINTS.INTERVIEW.RESULTS.GET_CALL_DURATION(":interviewId"),
  optionalAuth,
  requireInterviewAccess("interview", "interviewId"),
  InterviewController.getCallDurationByInterviewId
);

interviewRouter.post(
  END_POINTS.INTERVIEW.RESULTS.PROCESS_BILLING(":interviewId"),
  authenticateToken,
  InterviewController.processInterviewBilling
);

interviewRouter.post(
  END_POINTS.INTERVIEW.VIDEO_INTERVIEW.UPLOAD_SCREENSHOT(":interviewId"),
  upload.single("screenshot"),
  InterviewController.uploadScreenshot
);

export default interviewRouter;
