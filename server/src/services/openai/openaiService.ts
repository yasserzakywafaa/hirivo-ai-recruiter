import CONFIG from "../../config";
import OpenAI from "openai";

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
  model = CONFIG.OPENAI_MODEL_NAME || CONFIG.DEFAULT_OPENAI_MODEL_NAME,
  temperature = 1,
  responseFormat = { type: "json_object" },
}: GetOpenAICompletionArgs<TResponse>): Promise<TResponse> => {
  const openai = new OpenAI({
    apiKey: CONFIG.OPENAI_API_KEY,
  });

  console.log("🤖 Sending prompt to OpenAI via reusable service...");

  const openaiResponse = await openai.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
    response_format: responseFormat,
    temperature,
  });

  const openaiResponseContent = openaiResponse.choices[0]?.message?.content;

  console.log("✅ OpenAI response received.");

  if (!openaiResponseContent) {
    console.error("❌ OpenAI returned an empty response content.");
    throw new Error("OpenAI returned an empty response.");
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
    // Create a File object from the buffer
    const file = new File([fileBuffer as unknown as BlobPart], fileName, {
      type: fileName.endsWith(".pdf")
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    // Upload the file to OpenAI
    const uploadedFile = await openai.files.create({
      file: file,
      purpose: "assistants", // or "vision" depending on your use case
    });

    console.log(`📁 File uploaded successfully: ${uploadedFile.id}`);

    // Use the file in a chat completion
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

    // Clean up: delete the uploaded file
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
      }`,
    );
  }
};
