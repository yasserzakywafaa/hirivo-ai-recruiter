"use client";

import { Button } from "@mui/material";
import { CandidateInfo } from "@/src/lib/types/interview";
import LoaderLogoDots from "@/src/components/shared/Loader/LoaderLogo/LoaderLogoDots";
import VideoInterviewDialog from "@/src/app/[locale]/(pages)/demo/features/VideoInterviewDialog";
import { Videocam } from "@mui/icons-material";
import { buttonPadding } from "@/src/lib/application/shared/themes";
import { getCandidateNamesByLocale } from "@/src/app/[locale]/(pages)/demo/store/state";
import { prefillResume } from "@/src/lib/utils/prefileResume";
import { useDemoContext } from "@/src/app/[locale]/(pages)/demo/store/Provider";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import useLocalDirection from "@/src/lib/hooks/useLocalDirection";
import { useLocale } from "next-intl";
// import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";

const HeroStartVideoButton = ({ label }: { label: string }) => {
  const locale = useLocale();
  const hasRTL = useLocalDirection();
  const { isMobile } = useDeviceSize();
  const {
    store: {
      state: {
        isFetching,
        jobDetails,
        interviewId,
        candidateInfo,
        isVideoDialogOpen,
        videoInterview: { isCompleted, conversation },
      },
      setIsFetching,
      setCandidateInfoForm,
      setIsVideoDialogOpen,
    },
    manager: {
      handleSubmitJobDetailsForm,
      handleSubmitCandidateInfoForm,
      handleEndConversation,
    },
  } = useDemoContext();

  const getCandidateInfo = async (): Promise<CandidateInfo> => {
    const sampleResumeFile = await prefillResume(
      "seo_specialist_sample_resume.pdf"
    );
    setCandidateInfoForm("resume", sampleResumeFile);

    const { firstName, lastName } = getCandidateNamesByLocale(locale);
    const updatedCandidateInfo: CandidateInfo = {
      ...candidateInfo,
      firstName,
      lastName,
      resume: sampleResumeFile,
    };

    return updatedCandidateInfo;
  };

  const handleStartVideo = async (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    event.preventDefault();

    setIsFetching(true);
    try {
      const currentInterviewId = await handleSubmitJobDetailsForm(jobDetails);

      const updatedCandidateInfo = await getCandidateInfo();

      try {
        await handleSubmitCandidateInfoForm(
          updatedCandidateInfo,
          locale,
          currentInterviewId
        );
        setIsVideoDialogOpen(true);
      } catch (error) {
        console.error("❌ Error during submit candidate info:", error);
        setIsVideoDialogOpen(false);
      }
    } catch (error) {
      console.error("❌ Error during start video process:", error);
      throw error;
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <>
      <Button
        size={isMobile ? "small" : "large"}
        color="primary"
        variant="contained"
        startIcon={<Videocam sx={{ marginLeft: hasRTL ? 2 : 0 }} />}
        loading={isFetching}
        loadingIndicator={<LoaderLogoDots />}
        sx={{
          backgroundColor: "#33c65c",
          padding: { xs: "0.5rem", sm: "0.75rem", md: buttonPadding },
          "&:hover": {
            backgroundColor: "#28a745",
          },
        }}
        onClick={handleStartVideo}
      >
        {label}
      </Button>

      {conversation && isVideoDialogOpen && (
        <VideoInterviewDialog
          interviewId={interviewId || ""}
          isOpen={isVideoDialogOpen}
          conversation={conversation}
          candidateInfo={candidateInfo}
          isCompleted={isCompleted}
          setIsVideoDialogOpen={setIsVideoDialogOpen}
          handleEndConversation={handleEndConversation}
        />
      )}
    </>
  );
};

export default HeroStartVideoButton;
