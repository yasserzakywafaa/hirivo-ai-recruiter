"use client";

import {
  ComponentStep,
  DemoInitialState,
  StepLabelEnum,
  Stepper,
  getDemoInitialState,
} from "./state";

import type { Swiper as SwiperCore } from "swiper";
import { VideoInterview } from "@/src/lib/types/interview";
import { useLocale } from "next-intl";
import { useState } from "react";

export interface DemoStore {
  state: DemoInitialState;
  resetFormState: () => void;
  setIsFetching: (isFetching: boolean) => void;
  setInterviewId: (interviewId: string) => void;
  setIsSwiperReady: (isSwiperReady: boolean) => void;
  setComponentsSteps: (componentSteps: ComponentStep[]) => void;
  goToNextStep: () => void;
  goToPrevStep: () => void;
  navigateToStep: (stepIndex: number) => void;
  setStepperInfo: (key: string, value: string | number | boolean) => void;
  setSwiperInstance: (swiper: SwiperCore | null) => void;
  setJobDetailsForm: (key: string, value: string) => void;
  setCandidateInfoForm: (key: string, value: string | File) => void;
  setCandidateRelevancy: (key: string, value: string) => void;
  setRelevantCandidateInfo: (key: string, value: string) => void;
  setVideoInterviewInfo: (videoInterviewInfo: VideoInterview) => void;
  setIsVideoDialogOpen: (isVideoDialogOpen: boolean) => void;
}

const useDemoStore = (): DemoStore => {
  const locale = useLocale();
  const initialState = getDemoInitialState(locale);
  const [state, setState] = useState<DemoInitialState>(initialState);

  const setIsFetching = (isFetching: boolean) => {
    setState((prev) => ({
      ...prev,
      isFetching,
    }));
  };

  const setInterviewId = (interviewId: string) => {
    setState((prev) => ({
      ...prev,
      interviewId,
    }));
  };

  const setComponentsSteps = (componentSteps: ComponentStep[]) => {
    setState((prev) => ({
      ...prev,
      componentSteps,
    }));
  };

  const setIsSwiperReady = (isSwiperReady: boolean) => {
    setState((prev) => ({
      ...prev,
      isSwiperReady,
    }));
  };

  const setJobDetailsForm = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      jobDetails: {
        ...prev.jobDetails,
        [key]: value,
      },
    }));
  };

  const setCandidateInfoForm = (key: string, value: string | File) => {
    setState((prev) => ({
      ...prev,
      candidateInfo: {
        ...prev.candidateInfo,
        [key]: value,
      },
    }));
  };

  const setCandidateRelevancy = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      candidateRelevancy: {
        ...prev.candidateRelevancy,
        [key]: value,
      },
    }));
  };

  const setRelevantCandidateInfo = (key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      candidateRelevancy: {
        ...prev.candidateRelevancy,
        relevantCandidate: {
          ...prev.candidateRelevancy.relevantCandidate,
          [key]: value,
        },
      },
    }));
  };

  const setVideoInterviewInfo = (videoInterviewInfo: VideoInterview) => {
    setState((prev) => ({
      ...prev,
      videoInterview: videoInterviewInfo,
    }));
  };

  const setStepperInfo = (key: string, value: string | number | boolean) => {
    setState((prev) => ({
      ...prev,
      stepper: {
        ...prev.stepper,
        [key]: value,
      },
    }));
  };

  const setSwiperInstance = (swiper: SwiperCore | null) => {
    setState((prev) => ({
      ...prev,
      swiperInstance: swiper,
    }));
  };

  const goToNextStep = () => {
    const updatedStepper: Stepper = {
      ...state.stepper,
      activeStep: state.stepper.activeStep + 1,
      activeStepLabel: state.componentSteps?.[state.stepper.activeStep + 1]
        ?.label as StepLabelEnum,
      isFirstStep: state.stepper.activeStep === state.stepper.totalSteps - 1,
      isLastStep: state.stepper.activeStep === state.stepper.totalSteps - 1,
    };

    setState((prev) => {
      return {
        ...prev,
        stepper: updatedStepper,
      };
    });

    if (state.swiperInstance) {
      const nextStep = Math.min(
        state.stepper.activeStep + 1,
        state.componentSteps.length - 1
      );
      state.swiperInstance.slideTo(nextStep);
    }
  };

  const goToPrevStep = () => {
    const updatedStepper: Stepper = {
      ...state.stepper,
      activeStep: state.stepper.activeStep - 1,
      isFirstStep: state.stepper.activeStep === state.stepper.totalSteps - 1,
      isLastStep: state.stepper.activeStep === state.stepper.totalSteps - 1,
    };

    setState((prev) => {
      return {
        ...prev,
        stepper: updatedStepper,
      };
    });

    if (state.swiperInstance) {
      const prevStep = Math.max(state.stepper.activeStep - 1, 0);
      state.swiperInstance.slideTo(prevStep);
    }
  };

  const navigateToStep = (stepIndex: number) => {
    setStepperInfo("activeStep", stepIndex);
    if (stepIndex === 0) {
      setStepperInfo("isFirstStep", true);
    }
  };

  const setIsVideoDialogOpen = (isVideoDialogOpen: boolean) => {
    setState((prev) => ({
      ...prev,
      isVideoDialogOpen,
    }));
  };

  const resetFormState = () => {
    setState(initialState);
  };

  // useEffect(() => {
  //   console.log("state:>>>", { state });
  // }, [state]);

  return {
    state,
    resetFormState,
    setIsFetching,
    setInterviewId,
    setComponentsSteps,
    setIsSwiperReady,
    setSwiperInstance,
    goToNextStep,
    goToPrevStep,
    navigateToStep,
    setStepperInfo,
    setJobDetailsForm,
    setCandidateInfoForm,
    setCandidateRelevancy,
    setRelevantCandidateInfo,
    setVideoInterviewInfo,
    setIsVideoDialogOpen,
  };
};

export default useDemoStore;
