import { SupportedLanguages } from "../../utils/languages";

export const getEvaluationPrompt = (
  jobDescription: string,
  resumeParsedText: string,
  transcriptContent: string,
  perceptionContent: string,
  language: SupportedLanguages | string,
  isPoorData: boolean
) => {
  const prompt = `
      You are an expert AI recruiting assistant. Evaluate the candidate for the job using a weighted scoring system based on the available information. Your response MUST be in the following language: ${language}.

      SCORING INSTRUCTIONS:
      - Assign an "overallScore" out of 100, calculated as a weighted sum of the following categories:
        - Resume Relevance: 30%
        - Interview Transcript Quality: 40%
        - Perception Analysis (Appearance, Behavior, Screen Activity, Emotional State): 25% (divided equally among these subcategories)
        - General Notes & Summary: 5%
      - Always provide detailed feedback for each available category, even if some data is missing.
      - If transcript is empty, has only 1-2 messages, or is very short (< 3 exchanges), set transcript score to 0-10 out of 40.
      - If perception data is empty, invalid, or shows camera was off, set perception score to 0-5 out of 25.
      - If both transcript AND perception are poor, cap the overall score at 50 maximum.
      - Your evaluation should be fair and robust, making the best use of the information provided.
      ${
        isPoorData
          ? "WARNING: This interview has very poor data quality (empty/short transcript and/or invalid perception data). Cap the overall score at 50 maximum and clearly state the data limitations in your notes."
          : ""
      }

      Job Description:
      ---
      ${jobDescription}
      ---

      Candidate's Parsed Resume:
      ---
      ${resumeParsedText}
      ---

      Interview Transcript:
      ---
      ${transcriptContent}
      ---

      Perception Analysis Data (from video interview):
      ---
      ${perceptionContent}
      ---
      
      
      Based on all the above information, provide your evaluation in the following JSON format. Ensure all textual feedback (appearance, behaviorAndAction, screenActivity, emotionalState, notes) is in ${language}:
      {
        "overallScore": <number_out_of_100_integer_or_float>,
        "appearance": "<detailed_feedback_string>",
        "behaviorAndAction": "<detailed_feedback_string>",
        "screenActivity": "<detailed_feedback_string>",
        "emotionalState": "<detailed_feedback_string>",
        "notes": "<general_notes_and_summary_string_including_relevance_to_job_description_and_resume_transcript>"
      }
    `;

  return prompt;
};
