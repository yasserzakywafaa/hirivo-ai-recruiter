import CONFIG from "../config";
import { getOpenAIFileTextExtraction } from "../services/openai/openaiService";
import mammoth from "mammoth";
import pdf from "pdf-parse";

/**
 * Extracts text content from a file buffer with OpenAI fallback.
 */
export async function extractTextFromFile(
  fileBuffer: Buffer,
  mimeType: string,
  fileName?: string
): Promise<string> {
  if (mimeType === "application/pdf") {
    try {
      const data = await pdf(fileBuffer);
      const extractedText = data.text.trim();
      console.log("🔍 extractedText:>>>", extractedText.substring(0, 50));

      // Check if text is empty or contains only whitespace/empty characters
      if (!extractedText || extractedText.length < 10) {
        console.warn(
          "⚠️  PDF contains no extractable text or very little text. This might be:"
        );
        console.warn("   - An image-based/scanned PDF");
        console.warn("   - A PDF with complex formatting");
        console.warn("   - A corrupted PDF file");
        console.warn("   - A PDF with only images/graphics");

        // Try OpenAI File API as fallback
        if (CONFIG.OPENAI_API_KEY) {
          console.log("🔄 Attempting OpenAI File API extraction...");
          try {
            const visionExtractedText = await getOpenAIFileTextExtraction({
              fileBuffer,
              fileName: fileName || "resume.pdf",
              prompt:
                "Extract all text from this resume/CV. Return only the text content, no formatting or explanations. If this appears to be a resume or CV, extract all relevant information including personal details, work experience, education, skills, and any other relevant content.",
            });

            if (visionExtractedText?.trim()) {
              console.log("✅ OpenAI File extraction successful!");
              return visionExtractedText.trim();
            }
          } catch (openaiError) {
            console.error("❌ OpenAI File API failed:", openaiError);
            // Continue to return the original extracted text (even if empty)
          }
        }
      }

      console.log("✅ PDF parsing successful!");
      return extractedText || data.text;
    } catch (error) {
      console.error("Error parsing PDF:", error);

      // If PDF parsing fails completely, try OpenAI File API as last resort
      if (CONFIG.OPENAI_API_KEY) {
        console.log(
          "🔄 PDF parsing failed, attempting OpenAI File API as fallback..."
        );
        try {
          const visionExtractedText = await getOpenAIFileTextExtraction({
            fileBuffer,
            fileName: fileName || "resume.pdf",
            prompt:
              "Extract all text from this resume/CV. Return only the text content, no formatting or explanations. If this appears to be a resume or CV, extract all relevant information including personal details, work experience, education, skills, and any other relevant content.",
          });

          if (visionExtractedText?.trim()) {
            console.log("✅ OpenAI File extraction successful as fallback!");
            return visionExtractedText.trim();
          }
        } catch (openaiError) {
          console.error(
            "❌ OpenAI File API fallback also failed:",
            openaiError
          );
        }
      }

      throw new Error(
        `Failed to parse PDF content. ${
          error instanceof Error ? error.message : ""
        }`.trim()
      );
    }
  } else if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    try {
      const { value } = await mammoth.extractRawText({ buffer: fileBuffer });
      console.log("✅ DOCX parsing successful!");
      return value;
    } catch (error) {
      console.error("Error parsing DOCX:", error);
      throw new Error(
        `Failed to parse DOCX content. ${
          error instanceof Error ? error.message : ""
        }`.trim()
      );
    }
  } else {
    const errorMessage = `Unsupported file type for text extraction: ${mimeType}. Please use PDF or DOCX.`;
    console.warn(errorMessage);
    throw new Error(errorMessage);
  }
}
