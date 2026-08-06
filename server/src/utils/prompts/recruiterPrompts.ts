interface CandidateRelevancyPromptArgs {
  jobTitle: string;
  jobDescription: string;
  resumeText: string;
}

export const generateCandidateRelevancyPrompt = ({
  jobTitle,
  jobDescription,
  resumeText,
}: CandidateRelevancyPromptArgs): string => {
  return `
You are an expert HR assistant and recruiter. Your task is to evaluate if a candidate is relevant for a given job position based on their resume and the job details.

Job Title: ${jobTitle}

Job Description:
${jobDescription}

Candidate's Resume Text:
${resumeText}

Based on the information above, please determine if the candidate is relevant for the job.
Provide your response strictly as a JSON object with two keys:
1. "isRelevant": A boolean value (true if relevant, false otherwise).
2. "reason": A concise explanation for your decision (e.g., "Candidate has strong experience in X and Y required for the role." or "Candidate lacks experience in key area Z mentioned in the job description.").
3. "score": A number between 0 and 100 indicating the candidate's relevance to the job.

JSON Response:
`;
};
