"use client";

import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import { Job, JobStatus } from "@/src/lib/types/job";

import ApplyForJobButton from "../features/ApplyForJobButton";
import { Company } from "@/src/lib/types/company";
import Image from "next/image";
import { ThemeProvider } from "@mui/material/styles";
import { createCompanyTheme } from "@/src/lib/utils/createCompanyTheme";
import { useTranslations } from "next-intl";

interface ClientJobsPageContentProps {
  jobs: Job[];
  company: Company;
  companySlug: string;
}

const ClientJobsPageContent = ({
  jobs,
  company,
  companySlug,
}: ClientJobsPageContentProps) => {
  const t = useTranslations("PAGES.COMPANY_JOBS");
  const companyTheme = createCompanyTheme(company.mainColor, "light");

  return (
    <ThemeProvider theme={companyTheme}>
      <Box sx={{ maxWidth: 800, mx: "auto", px: 2, py: 4 }}>
        {company.logo && (
          <Box
            sx={{
              mb: 4,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Image
              src={company.logo || ""}
              alt={company.name}
              width={100}
              height={100}
              style={{
                width: "100%",
                maxWidth: "20%",
                height: "auto",
                objectFit: "contain",
              }}
            />
          </Box>
        )}

        <Typography variant="h4" mb={2}>
          {t("TITLE")}
          <Typography
            component="span"
            variant="h4"
            style={{
              fontWeight: 700,
              marginRight: "0.5rem",
              marginLeft: "0.5rem",
            }}
          >
            {company.name.toUpperCase()}
          </Typography>
        </Typography>

        <Stack spacing={2}>
          {jobs
            .filter((job) => job.status === JobStatus.ACTIVE)
            .map((job) => (
              <Card
                key={job._id}
                variant="outlined"
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { sm: "center" },
                  justifyContent: "space-between",
                  p: 2,
                  boxShadow: "none",
                  borderRadius: 2,
                }}
              >
                <CardContent sx={{ flex: 1, minWidth: 0, p: 0 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    color="primary"
                    sx={{ mb: 0.5, wordBreak: "break-word" }}
                  >
                    {job.jobParams.title}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 1,
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {job.jobParams.location}
                    </Typography>
                  </Box>
                </CardContent>
                <Box sx={{ mt: { xs: 2, sm: 0 } }}>
                  {job._id && companySlug && (
                    <ApplyForJobButton job={job} companySlug={companySlug} />
                  )}
                </Box>
              </Card>
            ))}
        </Stack>
      </Box>
    </ThemeProvider>
  );
};

export default ClientJobsPageContent;
