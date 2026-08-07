import {
  CandidateInfo,
  CustomTavusConfig,
  JobDetails,
  RelevantCandidate,
  SessionInterview,
  VideoInterview,
  VideoInterviewConversation,
} from "@/src/lib/types/interview";
import {
  Notify,
  ToastTypes,
} from "@/src/components/shared/Notification/Notification";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { AxiosResponse } from "axios";
import { DemoStore } from "./store";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import axiosInstance from "@/src/lib/api/axiosInstance";
import { useEffect } from "react";

export interface DemoManager {
  handleSubmitJobDetailsForm: (
    state: JobDetails,
    locale?: string
  ) => Promise<string>;
  handleSubmitCandidateInfoForm: (
    state: CandidateInfo,
    locale: string,
    interviewId?: string
  ) => Promise<void>;
  handleSubmitRelevantCandidateForm: (
    state: RelevantCandidate,
    locale: string
  ) => Promise<void>;
  handleFetchAndUpdateConversationStatus: (
    conversationId: string
  ) => Promise<void>;
  handleEndConversation: (conversationId: string) => Promise<void>;
}

export const useDemoManager = (store: DemoStore): DemoManager => {
  let intervalId: NodeJS.Timeout;

  // Job Details
  const handleSubmitJobDetailsForm = async (
    jobDetailsState: JobDetails,
    locale?: string
  ): Promise<string> => {
    store.setIsFetching(true);
    let currentInterviewId = store.state.interviewId || "";
    const payload: Partial<SessionInterview> = {
      date: new Date(),
      jobDetails: jobDetailsState,
      candidateInfo: store.state.candidateInfo,
      candidateRelevancy: store.state.candidateRelevancy,
    };

    try {
      let response;
      if (currentInterviewId) {
        // Update existing session
        response = await axiosInstance.put(
          `${END_POINTS.INTERVIEW.SESSION.UPDATE(currentInterviewId)}`,
          { sessionData: payload },
          {
            headers: {
              "Content-Type": "application/json",
              "X-Custom-Header": new Date().toISOString(),
            },
          }
        );
      } else {
        // Create new session
        response = await axiosInstance.post(
          END_POINTS.INTERVIEW.SESSION.START,
          { sessionData: payload },
          {
            headers: {
              "Content-Type": "application/json",
              "X-Custom-Header": new Date().toISOString(),
            },
          }
        );

        if (response.data && response.data.interviewId) {
          currentInterviewId = response.data.interviewId;
          store.setInterviewId(response.data.interviewId);
        }
      }

      store.goToNextStep();
    } catch (error) {
      console.error("❌  Error!  ", error);
      Notify({
        content: `Oops! Something went wrong.\n${error}`,
        type: ToastTypes.Error,
      });
    } finally {
      store.setIsFetching(false);
    }

    return currentInterviewId;
  };

  // Candidate Info
  const handleSubmitCandidateInfoForm = async (
    candidateInfoState: CandidateInfo,
    locale: string,
    interviewId?: string
  ) => {
    store.setIsFetching(true);
    const payload: Partial<SessionInterview> = {
      // interviewId: interviewId,
      // jobDetails: jobDetails,
      interviewId: interviewId || store.state.interviewId,
      jobDetails: store.state.jobDetails,
      candidateInfo: candidateInfoState,
      candidateRelevancy: store.state.candidateRelevancy,
      // dynamic PAL
      customTavusConfig: {
        palId: APP_CONSTANTS.TAVUS_PAL.PAL_ID_BY_LOCALE(
          locale as LocaleCodeEnum
        ),
        faceId: APP_CONSTANTS.TAVUS_PAL.FACE_ID,
        useDynamicConfig: APP_CONSTANTS.TAVUS_PAL.USE_DYNAMIC_CONFIG,
      } as CustomTavusConfig,
      locale: locale as LocaleCodeEnum,
    };

    const bodyPayload = new FormData();
    if (candidateInfoState.resume) {
      bodyPayload.append(
        `${APP_CONSTANTS.REQUEST_FILE_NAME}`,
        candidateInfoState.resume
      );
    }
    bodyPayload.append("sessionData", JSON.stringify(payload));

    try {
      const response = await axiosInstance.post(
        END_POINTS.INTERVIEW.CANDIDATE.PARSE_INFO,
        bodyPayload,
        {
          // PDF parse + OpenAI relevancy often exceeds the default 10s axios timeout
          timeout: 90000,
          headers: {
            "Content-Type": "multipart/form-data",
            "X-Custom-Header": new Date().toISOString(),
          },
        }
      );

      payload.candidateRelevancy = {
        ...payload.candidateRelevancy,
        relevantCandidate: store.state.candidateRelevancy.relevantCandidate,
        isRelevant: response.data.isRelevant,
        relevancyReason: response.data.reason,
      };

      store.setCandidateRelevancy("isRelevant", response.data.isRelevant);
      store.setCandidateRelevancy("relevancyReason", response.data.reason);

      // Call Tavus API to render the AI Interview in the next step.
      const conversationResponse: AxiosResponse<
        VideoInterviewConversation,
        any
      > = await axiosInstance.post(
        END_POINTS.INTERVIEW.VIDEO_INTERVIEW.START,
        { sessionData: { interviewId: store.state.interviewId, ...payload } },
        {
          // Tavus conversation creation can exceed the default 10s axios timeout
          timeout: 60000,
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
        }
      );
      const newVideoInterviewState = {
        isStarted: true,
        isCompleted: false,
        conversation: {
          conversationId: conversationResponse.data.conversationId,
          conversationName: conversationResponse.data.conversationName,
          conversationUrl: conversationResponse.data.conversationUrl,
          status: conversationResponse.data.status,
          callbackUrl: conversationResponse.data.callbackUrl,
          createdAt: conversationResponse.data.createdAt,
        },
        screenshotsUrls: [],
      };

      store.setVideoInterviewInfo(newVideoInterviewState);
      store.setIsVideoDialogOpen(true);
      // store.goToNextStep();

      store.goToNextStep();
    } catch (error) {
      console.error("❌  Error!  ", error);
      store.setIsVideoDialogOpen(false);
      Notify({
        content: `Oops! Something went wrong!`,
        type: ToastTypes.Error,
      });
      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  // Candidate Relevancy
  const handleSubmitRelevantCandidateForm = async (
    candidateRelevancyState: RelevantCandidate,
    locale: string
  ) => {
    store.setIsFetching(true);
    const currentInterviewId = store.state.interviewId;
    const payload: Partial<SessionInterview> = {
      date: new Date(),
      jobDetails: store.state.jobDetails,
      candidateInfo: store.state.candidateInfo,
      candidateRelevancy: {
        isRelevant: store.state.candidateRelevancy.isRelevant,
        relevancyReason: store.state.candidateRelevancy.relevancyReason,
        relevantCandidate: candidateRelevancyState,
      },
      // dynamic PAL
      customTavusConfig: {
        palId: APP_CONSTANTS.TAVUS_PAL.PAL_ID_BY_LOCALE(
          locale as LocaleCodeEnum
        ),
        faceId: APP_CONSTANTS.TAVUS_PAL.FACE_ID,
        useDynamicConfig: APP_CONSTANTS.TAVUS_PAL.USE_DYNAMIC_CONFIG,
      } as CustomTavusConfig,
      locale: locale as LocaleCodeEnum,
    };

    try {
      let response;
      if (currentInterviewId) {
        // Update existing session
        response = await axiosInstance.put(
          `${END_POINTS.INTERVIEW.SESSION.UPDATE(currentInterviewId)}`,
          { sessionData: payload },
          {
            headers: {
              "Content-Type": "application/json",
              "X-Custom-Header": new Date().toISOString(),
            },
          }
        );
      } else {
        // Create new session
        response = await axiosInstance.post(
          END_POINTS.INTERVIEW.SESSION.START,
          { sessionData: payload },
          {
            headers: {
              "Content-Type": "application/json",
              "X-Custom-Header": new Date().toISOString(),
            },
          }
        );

        if (response.data && response.data.interviewId) {
          store.setInterviewId(response.data.interviewId);
        }
      }
    } catch (error) {
      console.error("❌  Error!  ", error);

      store.setIsVideoDialogOpen(false);
      Notify({
        content: `Oops! Something went wrong!`,
        type: ToastTypes.Error,
      });

      throw error;
    } finally {
      store.setIsFetching(false);
    }
  };

  const handleFetchAndUpdateConversationStatus = async (
    conversationId: string
  ): Promise<void> => {
    if (!conversationId) {
      console.warn("⚠️ Polling skipped: conversationId is not available.");
      return;
    }

    try {
      const response = await axiosInstance.get<VideoInterviewConversation>(
        END_POINTS.INTERVIEW.VIDEO_INTERVIEW.GET_CONVERSATION_STATUS(
          conversationId
        )
      );
      const conversationData = response.data;

      store.setVideoInterviewInfo({
        ...store.state.videoInterview,
        isCompleted: conversationData.status === "ended",
        conversation: conversationData,
      });
    } catch (error) {
      console.error(
        `❌ Error polling conversation status for ${conversationId}:`,
        error
      );
      throw error;
    }
  };

  const handleEndConversation = async (conversationId: string) => {
    if (!conversationId) {
      console.warn(
        "⚠️ Ending conversation skipped: conversationId is not available."
      );
      return;
    }

    try {
      const response = await axiosInstance.post<VideoInterview>(
        END_POINTS.INTERVIEW.VIDEO_INTERVIEW.END,
        { conversationId },
        {
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
        }
      );

      clearInterval(intervalId);
      console.log("ℹ️ Cleared polling interval.");

      store.setVideoInterviewInfo({
        ...store.state.videoInterview,
        ...response.data,
      });
    } catch (error) {
      console.error(`❌ Error ending conversation ${conversationId}:`, error);
      throw error;
    }
  };

  useEffect(() => {
    if (store.state.videoInterview) {
      intervalId = setInterval(async () => {
        if (
          store.state.videoInterview.conversation &&
          store.state.videoInterview.isStarted
        ) {
          await handleFetchAndUpdateConversationStatus(
            store.state.videoInterview.conversation.conversationId
          );
        }
      }, 10000);

      if (store.state.videoInterview.isCompleted) {
        clearInterval(intervalId);
      }
    }

    return () => clearInterval(intervalId);
  }, [store.state.videoInterview?.conversation]);

  return {
    handleSubmitJobDetailsForm,
    handleSubmitCandidateInfoForm,
    handleSubmitRelevantCandidateForm,
    handleFetchAndUpdateConversationStatus,
    handleEndConversation,
  };
};
