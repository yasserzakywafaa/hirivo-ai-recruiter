import CONFIG from "../../config";
import OpenAI from "openai";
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

export const getOpenAIChatCompletion = async <TResponse>({
  prompt,
  model = CONFIG.OPENROUTER_DEFAULT_MODEL_NAME ||
    CONFIG.OPENAI_MODEL_NAME ||
    CONFIG.DEFAULT_OPENAI_MODEL_NAME,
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
 * Extracts text from PDF using OpenAI File API
 */
export const getOpenAIFileTextExtraction = async ({
  fileBuffer,
  fileName,
  prompt = "Extract all text from this resume/CV. Return only the text content, no formatting or explanations. If this appears to be a resume or CV, extract all relevant information including personal details, work experience, education, skills, and any other relevant content.",
  model = CONFIG.OPENAI_MODEL_NAME || CONFIG.DEFAULT_OPENAI_MODEL_NAME,
  temperature = 1,
}: GetOpenAIFileExtractionArgs): Promise<string> => {
  const openai = new OpenAI({
    apiKey: CONFIG.OPENAI_API_KEY,
    baseURL: CONFIG.OPENAI_BASE_URL,
  });

  console.log("🤖 Uploading file to OpenAI for text extraction...");

  try {
    const file = new File([fileBuffer as unknown as BlobPart], fileName, {
      type: fileName.endsWith(".pdf")
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    const uploadedFile = await openai.files.create({
      file: file,
      purpose: "assistants",
    });

    console.log(`📁 File uploaded successfully: ${uploadedFile.id}`);

    const response = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
            {
              type: "file",
              file: {
                file_id: uploadedFile.id,
              },
            },
          ],
        },
      ],
      temperature,
    });

    const extractedText = response.choices[0]?.message?.content;

    if (!extractedText?.trim()) {
      throw new Error("OpenAI File API returned empty text");
    }

    console.log("✅ OpenAI File text extraction successful!");

    try {
      await openai.files.delete(uploadedFile.id);
      console.log("🗑️ Uploaded file cleaned up successfully");
    } catch (cleanupError) {
      console.warn("⚠️ Failed to clean up uploaded file:", cleanupError);
    }

    return extractedText.trim();
  } catch (error) {
    console.error("❌ OpenAI File API error:", error);
    throw new Error(
      `OpenAI File API failed: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};
