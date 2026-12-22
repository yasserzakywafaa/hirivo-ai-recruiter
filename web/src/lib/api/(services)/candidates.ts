import END_POINTS from "../../application/shared/endpoints";
import { Candidate } from "../../types/candidate";

export const getCandidateById = async (
  candidateId: string
): Promise<Candidate> => {
  try {
    const response = await fetch(
      END_POINTS.CANDIDATE.GET_CANDIDATE_BY_ID(candidateId),
      // The API is signed-in only and may run on another origin.
      { credentials: "include" }
    );
    if (!response.ok) {
      throw new Error("❌ Failed to fetch candidate!");
    }
    const results = await response.json();
    return results.results;
  } catch (error) {
    console.error(`❌ Error fetching candidate by Id:`, error);

    throw error;
  }
};
