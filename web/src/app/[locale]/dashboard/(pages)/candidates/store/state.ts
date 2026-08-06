import {
  Candidate,
  CandidateStatus,
  CandidateWithJobDetails,
} from "@/src/lib/types/candidate";
import { Job, JobApplication } from "@/src/lib/types/job";

import { PagingInfo } from "@/src/lib/types/types";

export interface DashboardCandidatesInitialState {
  isFetching: boolean;
  candidatesWithJobDetails: CandidateWithJobDetails[];
  candidate: Candidate;
  paging: PagingInfo;
  candidateJobApplications: CandidateJobApplications[];
}

export interface CandidateJobApplications extends JobApplication {
  job: Job;
}

export const getDashboardCandidateDetailsPageInitialState = (): Candidate => {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    pictureUrl: "",
    candidateResume: {
      resumeUrl: "",
      resumeOriginalName: "",
      resumeParsedText: "",
    },
    status: CandidateStatus.PENDING_INTERVIEW,
    createdAt: new Date(),
    updatedAt: new Date(),
    jobs: [],
    companyId: "",
    candidateRelevancy: {
      isRelevant: true,
      reason: "",
      score: 0,
    },
    overallScore: 0,
  };
};

export const getDashboardCandidatesInitialState =
  (): DashboardCandidatesInitialState => {
    return {
      isFetching: false,
      candidatesWithJobDetails: [],
      candidateJobApplications: [],
      candidate: getDashboardCandidateDetailsPageInitialState(),
      paging: {
        pageNumber: 1,
        pageSize: 20,
        totalCount: 0,
        totalPagesCount: 0,
      },
    };
  };
