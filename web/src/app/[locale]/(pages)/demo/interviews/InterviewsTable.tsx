"use client";

import {
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from "@mui/material";
import { useLocale, useTranslations } from "next-intl";

import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { SessionInterview } from "@/src/lib/types/interview";
import routes from "@/src/lib/application/routes";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { useRouter } from "next/navigation";

interface InterviewsTableProps {
  interviews: SessionInterview[];
}

const InterviewsTable = ({ interviews }: InterviewsTableProps) => {
  const router = useRouter();
  const locale = useLocale();
  const { isMobile } = useDeviceSize();
  const t = useTranslations("DEMO.INTERVIEWS");

  const handleViewDetailsClick = (interviewId: string) => async () => {
    router.push(routes.tryDemoInterview(interviewId));
  };

  return (
    <TableContainer component={Paper} elevation={3}>
      <Table
        sx={{ minWidth: !isMobile ? 650 : "unset" }}
        aria-label="Interviews list table"
      >
        <TableBody>
          {interviews.map((interview, index) => {
            if (
              !interview.videoInterview ||
              !interview.videoInterview.conversation
            ) {
              return null;
            }
            const { conversation } = interview.videoInterview;

            return (
              <TableRow
                key={index}
                sx={{
                  "&:last-child td, &:last-child th": { border: 0 },
                }}
              >
                <TableCell component="th" scope="row">
                  <Stack direction="column" alignItems="flex-start">
                    {isMobile ? (
                      <Button
                        variant="text"
                        sx={{ paddingX: 0, textAlign: "left" }}
                        onClick={handleViewDetailsClick(
                          interview.interviewId as string
                        )}
                      >
                        {conversation.conversationName}
                      </Button>
                    ) : (
                      <Typography variant="body1">
                        {conversation.conversationName}
                      </Typography>
                    )}

                    <Typography variant="caption">
                      {new Date(interview.date).toLocaleDateString()}
                    </Typography>
                  </Stack>
                </TableCell>

                {!isMobile && (
                  <TableCell
                    align={locale === LocaleCodeEnum.ARABIC ? "left" : "right"}
                  >
                    <Button
                      color="primary"
                      variant="outlined"
                      onClick={handleViewDetailsClick(
                        interview.interviewId as string
                      )}
                    >
                      {t("GRID.VIEW_DETAILS")}
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
export default InterviewsTable;
