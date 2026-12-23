import CONFIG from "../../config";
import { handleOpenRouterAIRequest } from "../../utils/openRouterClient";

interface GetOpenAICompletionArgs<TResponse> {
  prompt: string;
  model?: string;
  temperature?: number;
  responseFormat?: { type: "json_object" };
}

interface GetOpenAIFileExtractionArgs {
  fileBuffer: Buffer;
  fileName: string;
  prompt?: string;
  model?: string;
  temperature?: number;
}

export const getAIChatCompletion = async <TResponse>({
  prompt,
  model = CONFIG.OPENROUTER_DEFAULT_MODEL_NAME,
  temperature = 1,
  responseFormat = { type: "json_object" },
}: GetOpenAICompletionArgs<TResponse>): Promise<TResponse> => {
  console.log("🤖 Sending prompt to OpenRouter via reusable service...");

  const openaiResponse = await handleOpenRouterAIRequest(model, [
    { role: "user", content: prompt },
  ], {
    response_format: responseFormat,
  });

  const openaiResponseContent = openaiResponse.choices[0]?.message?.content;

  console.log("✅ OpenRouter response received.");

  if (!openaiResponseContent) {
    console.error("❌ OpenRouter returned an empty response content.");
    throw new Error("OpenRouter returned an empty response.");
  }

  return JSON.parse(openaiResponseContent) as TResponse;
};

/**
 * Reads the text of a PDF with the AI model (scanned or image-only files)
 */
export const getPdfTextWithAI = async ({
  fileBuffer,
  fileName,
  prompt = "Extract all text from this resume/CV. Return only the text content, no formatting or explanations. If this appears to be a resume or CV, extract all relevant information including personal details, work experience, education, skills, and any other relevant content.",
  model = CONFIG.OPENROUTER_DEFAULT_MODEL_NAME,
  temperature = 1,
}: GetOpenAIFileExtractionArgs): Promise<string> => {
  console.log("🤖 Sending PDF to OpenRouter for text extraction...");

  const response = await handleOpenRouterAIRequest(
    model,
    [
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "file",
            file: {
              filename: fileName,
              file_data: `data:application/pdf;base64,${fileBuffer.toString("base64")}`,
            },
          },
        ],
      },
    ],
    // No token limit: a long CV must not be cut off.
    { temperature, max_tokens: null },
  );

  const extractedText = response.choices[0]?.message?.content?.trim();
  if (!extractedText) {
    throw new Error("OpenRouter returned no text for the PDF");
  }

  console.log("✅ PDF text extraction successful!");
  return extractedText;
};
