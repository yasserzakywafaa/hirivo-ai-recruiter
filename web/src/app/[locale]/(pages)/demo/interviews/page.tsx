import { Container, Stack, Typography } from "@mui/material";

import InterviewsTable from "./InterviewsTable";
import { SessionInterview } from "@/src/lib/types/interview";
import { getAllPublicInterviews } from "@/src/lib/api/(services)/interviewConversations";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

const InterviewsPage = async () => {
  let interviews: SessionInterview[] = [];
  const t = await getTranslations("DEMO.INTERVIEWS");

  try {
    interviews = await getAllPublicInterviews();
  } catch (error) {
    notFound();
  }

  return (
    <Container sx={{ my: 8 }}>
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {t("TITLE")}
      </Typography>

      {interviews && interviews.length > 0 ? (
        <InterviewsTable interviews={interviews} />
      ) : (
        <Stack margin={4} spacing={4} alignItems="center">
          <Typography variant="body1">{t("NO_INTERVIEWS_FOUND")}</Typography>
        </Stack>
      )}
    </Container>
  );
};

export default InterviewsPage;
