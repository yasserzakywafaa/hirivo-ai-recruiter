import {
  CandidateInfo,
  CandidateRelevancy,
  CustomTavusConfig,
  JobDetails,
  VideoInterview,
} from "@/src/lib/types/interview";

import { JSX } from "react";
import type { Swiper as SwiperCore } from "swiper";

export interface DemoInitialState {
  isFetching: boolean;
  stepper: Stepper;
  componentSteps: ComponentStep[];
  isSwiperReady: boolean; // State to help trigger a re-render after Swiper is ready
  swiperInstance: SwiperCore | null;
  interviewId: string | undefined;
  evaluationId: string | undefined;
  jobDetails: JobDetails;
  candidateInfo: CandidateInfo;
  candidateRelevancy: CandidateRelevancy;
  videoInterview: VideoInterview;
  customTavusConfig?: CustomTavusConfig;
  isVideoDialogOpen: boolean;
}

export interface Stepper {
  activeStep: number;
  activeStepLabel?: StepLabelEnum;
  totalSteps: number;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export enum StepLabelEnum {
  JOB_DETAILS = "DEMO.STEPS.JOB_DETAILS.LABEL",
  CANDIDATE_DETAILS = "DEMO.STEPS.CANDIDATE_DETAILS.LABEL",
  CANDIDATE_RELEVANCY = "DEMO.STEPS.CANDIDATE_RELEVANCY.LABEL",
  AI_INTERVIEW = "DEMO.STEPS.AI_INTERVIEW.LABEL",
  ASSESSMENT_REPORT = "DEMO.STEPS.ASSESSMENT_REPORT.LABEL",
}

export interface ComponentStep {
  step: number;
  label: string;
  description: string;
  component: JSX.Element;
}

export const getMockJobDetails = (): JobDetails => {
  return {
    jobTitle: "SEO Specialist",
    jobSlug: "seo-specialist",
    jobDescription: `Key Responsibilities:

Conduct keyword research and analysis.
Optimize website content and landing pages for SEO.
Monitor and analyze SEO performance metrics.
Stay up-to-date with the latest SEO trends and algorithm changes.
Qualifications:

Proven experience in SEO.
Strong understanding of Google Analytics, Google Search Console, and SEO tools.
Excellent analytical and problem-solving skills.
Ability to work independently and as part of a team.`,
  };
};

export const getCandidateNamesByLocale = (locale: string) => {
  switch (locale) {
    case "en":
      return {
        firstName: "John",
        lastName: "Doe",
      };
    case "de":
      return {
        firstName: "Max",
        lastName: "Mustermann",
      };
    case "ar":
      return {
        firstName: "محمد",
        lastName: "أحمد",
      };
    default:
      return {
        firstName: "John",
        lastName: "Doe",
      };
  }
};

export const getDemoInitialState = (locale: string): DemoInitialState => {
  const { jobTitle, jobDescription, jobSlug } = getMockJobDetails();
  const { firstName, lastName } = getCandidateNamesByLocale(locale);

  return {
    isFetching: false,
    stepper: {
      activeStep: 0,
      totalSteps: 3,
      isFirstStep: true,
      isLastStep: false,
    },
    isSwiperReady: false,
    componentSteps: [],
    swiperInstance: null,
    interviewId: undefined,
    jobDetails: {
      jobTitle: jobTitle,
      jobSlug: jobSlug,
      jobDescription: jobDescription,
    },
    candidateInfo: {
      firstName,
      lastName,
      resume: "",
      resumeParsedText: "",
    },
    candidateRelevancy: {
      isRelevant: undefined,
      relevancyReason: "",
      relevantCandidate: {
        noticePeriod: "",
        expectedSalary: "",
        timeZone: "",
        workMode: "",
      },
    },
    videoInterview: {
      isStarted: false,
      isCompleted: true,
      conversation: {
        callbackUrl: "",
        conversationId: "",
        conversationName: "",
        personaId: "",
        // conversationUrl: "https://tavus.daily.co/c46051454d56",
        conversationUrl: "",
        createdAt: "",
        updatedAt: "",
        conversationalContext: "",
        replicaId: "",
        status: "",
      },
      screenshotsUrls: [],
    },
    evaluationId: undefined,
    isVideoDialogOpen: false,
  };
};
