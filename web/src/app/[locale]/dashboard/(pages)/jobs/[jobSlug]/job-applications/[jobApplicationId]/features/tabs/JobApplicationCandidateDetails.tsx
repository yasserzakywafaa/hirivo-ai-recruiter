import CandidateRelevancyCard from "@/src/components/dashboard/CandidateRelevancyCard";
import CandidateResumeSummary from "@/src/components/dashboard/CandidateResumeSummary";
import { Candidate } from "@/src/lib/types/candidate";
import { Grid } from "@mui/material";

interface JobApplicationCandidateDetailsProps {
  candidate: Candidate;
}

const JobApplicationCandidateDetails = (
  props: JobApplicationCandidateDetailsProps
) => {
  const { candidate } = props;

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, sm: 12 }}>
        <CandidateRelevancyCard candidate={candidate} />
      </Grid>

      <Grid size={{ xs: 12, sm: 12 }}>
        <CandidateResumeSummary candidate={candidate} />
      </Grid>
    </Grid>
  );
};

export default JobApplicationCandidateDetails;
