"use client";

import "swiper/css";
import "swiper/css/effect-cards";

import {
  Box,
  Button,
  Step,
  StepButton,
  Stepper,
  Typography,
} from "@mui/material";
import { ComponentStep, StepLabelEnum } from "./store/state";
import { Swiper, SwiperSlide } from "swiper/react";

import AssessmentReport from "./features/AssessmentReport";
import CandidateDetails from "./features/CandidateDetails";
import JobDescriptionForm from "./features/JobDescriptionForm";
import type { Swiper as SwiperCore } from "swiper";
import VideoInterview from "./features/VideoInterview";
import routes from "@/src/lib/application/routes";
import { useDemoContext } from "./store/Provider";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

const DemoPageContent = () => {
  const router = useRouter();
  const t = useTranslations();
  const { isMobile } = useDeviceSize();

  const {
    store: {
      state: {
        isFetching,
        isSwiperReady,
        stepper: { activeStep },
        swiperInstance,
      },
      setComponentsSteps,
      setStepperInfo,
      setIsSwiperReady,
      setSwiperInstance,
      resetFormState,
    },
  } = useDemoContext();

  const componentSteps: ComponentStep[] = [
    {
      step: 0,
      label: t(StepLabelEnum.JOB_DETAILS),
      description: t("DEMO.STEPS.JOB_DETAILS.DESCRIPTION"),
      component: <JobDescriptionForm isFetching={isFetching} />,
    },
    {
      step: 1,
      label: t(StepLabelEnum.CANDIDATE_DETAILS),
      description: t("DEMO.STEPS.CANDIDATE_DETAILS.DESCRIPTION"),
      component: <CandidateDetails isFetching={isFetching} />,
    },
    // {
    //   step: 2,
    //   label: t(StepLabelEnum.CANDIDATE_RELEVANCY),
    //   description: t("DEMO.STEPS.CANDIDATE_RELEVANCY.DESCRIPTION"),
    //   component: <CandidateRelevancy isFetching={isFetching} />,
    // },
    {
      step: 2,
      label: t(StepLabelEnum.AI_INTERVIEW),
      description: t("DEMO.STEPS.AI_INTERVIEW.DESCRIPTION"),
      component: <VideoInterview />,
    },
    {
      step: 3,
      label: t(StepLabelEnum.ASSESSMENT_REPORT),
      description: t("DEMO.STEPS.ASSESSMENT_REPORT.DESCRIPTION"),
      component: <AssessmentReport />,
    },
  ];

  const handleStepClick = (stepIndex: number) => () => {
    if (swiperInstance) {
      swiperInstance.slideTo(stepIndex);
    }
  };

  const handleSwiperInit = (swiper: SwiperCore) => {
    setSwiperInstance(swiper);

    // Ensure our activeStep state is synchronized with Swiper's initial activeIndex.
    // This is crucial if the context's initial activeStep might differ from Swiper's default (0).
    if (activeStep !== swiper.activeIndex) {
      setStepperInfo("activeStep", swiper.activeIndex);
      setStepperInfo(
        "activeStepLabel",
        componentSteps?.[swiper.activeIndex]?.label as StepLabelEnum
      );
    }

    // Give Swiper a moment to complete its initial DOM setup, then call update.
    // This can help resolve issues where initial styles for effects like "cards"
    // are not fully applied or are different from styles after interaction.
    requestAnimationFrame(() => {
      if (swiper && !swiper.destroyed) {
        swiper.update();
        // Trigger a re-render of this component after Swiper has updated
        setIsSwiperReady(true);
      }
    });
  };

  const handleOnSlideChange = (swiper: SwiperCore) => {
    setStepperInfo("activeStep", swiper.activeIndex);
    setStepperInfo(
      "activeStepLabel",
      componentSteps?.[swiper.activeIndex]?.label as StepLabelEnum
    );
  };

  const handleOnConversationsListClick = () => {
    router.push(routes.tryDemoInterviews);
  };

  useEffect(() => {
    setComponentsSteps(componentSteps);

    return () => {
      setComponentsSteps([]);
      setStepperInfo("activeStep", 0);
      setSwiperInstance(null);
      resetFormState();
      setIsSwiperReady(false);
    };
  }, []);

  return (
    <Box sx={{ p: { xs: 2, sm: 8 }, my: { xs: 4 }, position: "relative" }}>
      <Typography
        variant="h4"
        component="h1"
        color="primary"
        gutterBottom
        sx={{ mb: 4, textAlign: "center", fontWeight: "bold" }}
      >
        {t("DEMO.TITLE")}
      </Typography>

      <Stepper
        activeStep={activeStep}
        alternativeLabel={!isMobile}
        orientation={isMobile ? "vertical" : "horizontal"}
        sx={{ my: 3 }}
      >
        {componentSteps.map((step, index) => (
          <Step key={step.label} completed={index < activeStep}>
            <StepButton color="inherit" onClick={handleStepClick(index)}>
              {step.label}
              <br />
              <Typography color="primary">{step.description}</Typography>
            </StepButton>
          </Step>
        ))}
      </Stepper>

      <Box
        sx={{
          p: isMobile ? 0 : 3,
          margin: "auto",
          marginTop: { xs: 0, sm: "2rem" },
          overflow: isMobile ? "hidden" : "visible",
          "& .swiper-wrapper": {
            // transformStyle: isMobile ? "" : "flat !important",
            height: "100% !important",
          },
        }}
      >
        <Box sx={{ width: "100%", display: "flex", mb: 4 }}>
          <Button
            color="primary"
            variant="contained"
            sx={{ margin: "auto" }}
            onClick={handleOnConversationsListClick}
          >
            {t("DEMO.CHECK_PREVIOUS_INTERVIEWS")}
          </Button>
        </Box>

        <Swiper
          spaceBetween={10}
          slidesPerView={1}
          autoHeight={true}
          direction="horizontal"
          allowTouchMove={false} // Disable swipe/drag
          simulateTouch={false} // Disable mouse drag simulation of touch
          effect={isMobile ? "slide" : "spaceBetween"}
          modules={isMobile ? [] : []}
          onSwiper={handleSwiperInit}
          onSlideChange={handleOnSlideChange}
        >
          {componentSteps.map((step, index) => (
            <SwiperSlide
              key={step.label}
              style={{ padding: isMobile ? "0" : "8px" }}
            >
              {/* Show overlay only on non-active slides */}
              {isSwiperReady && index !== activeStep && (
                <div className="overlay" />
              )}

              {step.component}
            </SwiperSlide>
          ))}
        </Swiper>
      </Box>
    </Box>
  );
};

export default DemoPageContent;
