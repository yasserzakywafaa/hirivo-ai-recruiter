import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Card,
  CardContent,
  Stack,
  Theme,
  ThemeProvider,
  Typography,
} from "@mui/material";

import { CheckCircle } from "@mui/icons-material";
import { borderRadius } from "@/src/lib/application/shared/themes";
import { useTranslations } from "next-intl";

interface InterviewPageCompletedSectionProps {
  companyTheme: Theme;
}

const InterviewPageCompletedSection = ({
  companyTheme,
}: InterviewPageCompletedSectionProps) => {
  const t = useTranslations(
    "PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.ALREADY_INTERVIEWED"
  );

  return (
    <ThemeProvider theme={companyTheme}>
      <Box sx={{ py: { xs: 4, sm: 8 }, textAlign: "center" }}>
        {/* Main Status Card */}
        <Card
          sx={{
            mb: 6,
            borderRadius: `${borderRadius}px`,
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            border: "2px solid",
            borderColor: "success.main",
            background: "linear-gradient(135deg, #f8fffe 0%, #f0fff4 100%)",
            maxWidth: 800,
            mx: "auto",
          }}
        >
          <CardContent sx={{ p: 6 }}>
            <Stack spacing={4} alignItems="center">
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: "success.main",
                  margin: "0 auto",
                  mb: 3,
                  boxShadow: "0 4px 20px rgba(76, 175, 80, 0.3)",
                }}
              >
                <CheckCircle sx={{ fontSize: 40, color: "white" }} />
              </Avatar>

              <Box sx={{ textAlign: "center" }}>
                <Typography
                  variant="h4"
                  component="h2"
                  color="success.main"
                  gutterBottom
                  sx={{ fontWeight: "bold", mb: 2 }}
                >
                  {t("TITLE")}
                </Typography>

                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ maxWidth: 600, mx: "auto", lineHeight: 1.6 }}
                >
                  {t("SUBTITLE")}
                </Typography>
              </Box>

              {/* Status Icon and Title */}
              <Box sx={{ textAlign: "center" }}>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ maxWidth: 600, mx: "auto", lineHeight: 1.6 }}
                >
                  {t("STATUS_DESCRIPTION")}
                </Typography>
              </Box>

              {/* Important Notice */}
              <Alert
                severity="info"
                sx={{
                  width: "100%",
                  maxWidth: 600,
                  backgroundColor: "rgba(25, 118, 210, 0.08)",
                  border: "1px solid",
                  borderColor: "info.main",
                }}
                icon={<></>}
              >
                <AlertTitle sx={{ fontWeight: "bold" }}>
                  {t("IMPORTANT_NOTICE.TITLE")}
                </AlertTitle>
                <Typography variant="body2" color="text.secondary">
                  {t("IMPORTANT_NOTICE.DESCRIPTION")}
                </Typography>
              </Alert>

              {/* Footer Message */}
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  fontStyle: "italic",
                  textAlign: "center",
                  maxWidth: 500,
                  mx: "auto",
                  mt: 2,
                }}
              >
                {t("FOOTER_QUOTE")}
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </ThemeProvider>
  );
};

export default InterviewPageCompletedSection;
