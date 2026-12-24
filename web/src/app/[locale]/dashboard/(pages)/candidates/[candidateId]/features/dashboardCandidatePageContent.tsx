"use client";

import { Box, Container, Skeleton, Typography } from "@mui/material";

import CandidateInfo from "./CandidateInfo";
import { useDashboardCandidatesContext } from "../../store/Provider";
import { useLoadById } from "@/src/lib/hooks/useLoadById";
import { useOpenedPage } from "@/src/lib/hooks/useOpenedPage";

const DashboardCandidatePageContent = ({
  candidateId,
}: {
  candidateId: string;
}) => {
  const {
    store: {
      state: { candidate, candidateJobApplications },
    },
    manager: { fetchCandidatePage },
  } = useDashboardCandidatesContext();
  const { morph, openedName } = useOpenedPage();
  const status = useLoadById(candidateId, fetchCandidatePage);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box style={morph("card")}>
        {status === "loading" ? (
          <Box sx={{ p: 4 }}>
            <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
              <Skeleton variant="circular" width={120} height={120} />
              <Box sx={{ flex: 1 }}>
                {openedName ? (
                  <Typography
                    variant="h4"
                    component="h1"
                    fontWeight="bold"
                    color="primary.main"
                    sx={{ width: "fit-content" }}
                    style={morph("title")}
                  >
                    {openedName}
                  </Typography>
                ) : (
                  <Skeleton variant="text" width={250} height={40} />
                )}
                <Skeleton
                  variant="text"
                  width={200}
                  height={24}
                  sx={{ mt: 1 }}
                />
                <Skeleton
                  variant="text"
                  width={180}
                  height={24}
                  sx={{ mt: 1 }}
                />
              </Box>
            </Box>
            <Skeleton variant="rectangular" height={300} />
          </Box>
        ) : (
          <CandidateInfo
            candidate={status === "ready" ? candidate : null}
            candidateJobApplications={candidateJobApplications}
            titleStyle={morph("title")}
          />
        )}
      </Box>
    </Container>
  );
};

export default DashboardCandidatePageContent;
