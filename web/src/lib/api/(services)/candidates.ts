import END_POINTS from "../../application/shared/endpoints";
import { Candidate } from "../../types/candidate";
import axiosInstance from "../axiosInstance";

export const getCandidateById = async (
  candidateId: string
): Promise<Candidate> => {
  try {
    // axiosInstance sends the session cookie and refreshes it on 401.
    const response = await axiosInstance.get<{ results: Candidate }>(
      END_POINTS.CANDIDATE.GET_CANDIDATE_BY_ID(candidateId)
    );
    return response.data.results;
  } catch (error) {
    console.error(`❌ Error fetching candidate by Id:`, error);

    throw error;
  }
};
