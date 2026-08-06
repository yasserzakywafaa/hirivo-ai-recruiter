import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Card,
  CardContent,
  Divider,
  Stack,
  Theme,
  ThemeProvider,
  Typography,
} from "@mui/material";

import { Cancel } from "@mui/icons-material";
import { borderRadius } from "@/src/lib/application/shared/themes";
import { useTranslations } from "next-intl";

interface InterviewPageMotMatchedSectionProps {
  companyTheme: Theme;
}

const InterviewPageNotMatchedSection = ({
  companyTheme,
}: InterviewPageMotMatchedSectionProps) => {
  const t = useTranslations("PAGES.COMPANY_JOBS.INTERVIEW_FOR_JOB.NOT_MATCHED");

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
            borderColor: "error.main",
            background: "linear-gradient(135deg, #fff5f5 0%, #fef2f2 100%)",
            maxWidth: 900,
            mx: "auto",
          }}
        >
          <CardContent sx={{ p: 6 }}>
            <Stack spacing={4} alignItems="center">
              {/* Status Description */}
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: "error.main",
                  margin: "0 auto",
                  mb: 3,
                  boxShadow: "0 4px 20px rgba(244, 67, 54, 0.3)",
                }}
              >
                <Cancel sx={{ fontSize: 40, color: "white" }} />
              </Avatar>

              <Typography
                variant="h3"
                component="h1"
                color="error.main"
                gutterBottom
                sx={{ fontWeight: "bold", mb: 2 }}
              >
                {t("TITLE")}
              </Typography>

              <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
                {t("SUBTITLE")}
              </Typography>

              <Box sx={{ textAlign: "center", maxWidth: 700 }}>
                <Typography
                  variant="h5"
                  component="h2"
                  color="text.primary"
                  gutterBottom
                  sx={{ fontWeight: "bold", mb: 3 }}
                >
                  {t("STATUS_DESCRIPTION")}
                </Typography>
              </Box>

              {/* Important Notice */}
              <Alert
                severity="warning"
                sx={{
                  width: "100%",
                  maxWidth: 700,
                  backgroundColor: "rgba(255, 152, 0, 0.08)",
                  border: "1px solid",
                  borderColor: "warning.main",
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

              <Divider sx={{ width: "100%", maxWidth: 600 }} />

              {/* Encouragement Section */}
              <Box
                sx={{
                  backgroundColor: "rgba(25, 118, 210, 0.05)",
                  borderRadius: `${borderRadius}px`,
                  p: 4,
                  width: "100%",
                  maxWidth: 700,
                  border: "1px solid",
                  borderColor: "info.light",
                }}
              >
                <Typography
                  variant="h6"
                  color="text.primary"
                  gutterBottom
                  sx={{ textAlign: "center", mb: 2, fontWeight: "bold" }}
                >
                  {t("ENCOURAGEMENT.TITLE")}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ textAlign: "center", lineHeight: 1.6 }}
                >
                  {t("ENCOURAGEMENT.MESSAGE")}
                </Typography>
              </Box>

              {/* Footer Message */}
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  fontStyle: "italic",
                  textAlign: "center",
                  maxWidth: 600,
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

export default InterviewPageNotMatchedSection;
