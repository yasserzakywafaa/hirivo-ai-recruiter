"use client";

import { ArrowBack, ArrowForward } from "@mui/icons-material";
import { Job, JobStatus } from "@/src/lib/types/job";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@mui/material";
import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";

const ApplyForJobButton = ({
  job,
  companySlug,
}: {
  job: Job;
  companySlug: string;
}) => {
  const isJobActive = job.status === JobStatus.ACTIVE;
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("PAGES.COMPANY_JOBS");
  const handleOnApplyClick = () => {
    router.push(routes.jobs.job(companySlug, job.slug));
  };

  return (
    <Button
      variant="contained"
      color="primary"
      onClick={handleOnApplyClick}
      endIcon={
        locale === "ar" ? <ArrowBack sx={{ mr: 1 }} /> : <ArrowForward />
      }
      sx={{
        minWidth: 100,
        borderRadius: 2,
        textTransform: "none",
      }}
      disabled={!isJobActive}
    >
      {t("APPLY")}
    </Button>
  );
};

export default ApplyForJobButton;
