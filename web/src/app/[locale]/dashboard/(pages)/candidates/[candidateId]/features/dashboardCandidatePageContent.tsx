"use client";

import { Box, Container, Skeleton } from "@mui/material";

import CandidateInfo from "./CandidateInfo";
import { useDashboardCandidatesContext } from "../../store/Provider";
import { useEffect } from "react";

const DashboardCandidatePageContent = ({
  candidateId,
}: {
  candidateId: string;
}) => {
  const {
    store: {
      state: { candidate, isFetching, candidateJobApplications },
    },
    manager: { fetchCandidateInfo, fetchCandidateJobApplications },
  } = useDashboardCandidatesContext();

  const setUp = async () => {
    await fetchCandidateInfo(candidateId);
    await fetchCandidateJobApplications(candidateId);
  };

  useEffect(() => {
    setUp();
  }, [candidateId]);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Box>
        {isFetching ? (
          <Box sx={{ p: 4 }}>
            <Box sx={{ display: "flex", gap: 3, mb: 4 }}>
              <Skeleton variant="circular" width={120} height={120} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width={250} height={40} />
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
            candidate={candidate}
            candidateJobApplications={candidateJobApplications}
          />
        )}
      </Box>
    </Container>
  );
};

export default DashboardCandidatePageContent;
