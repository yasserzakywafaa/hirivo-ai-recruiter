export const prefillResume = async (resumeFileName: string): Promise<File> => {
  try {
    let requestUrl: string;
    const path = `/sample_resumes/${resumeFileName}`;
    if (
      typeof window !== "undefined" &&
      window.location &&
      window.location.origin
    ) {
      requestUrl = new URL(path, window.location.origin).href;
    } else {
      requestUrl = path;
      console.warn(
        `[prefillResume] window.location.origin not available. Using relative path "${path}" for fetch. This might cause 'Failed to parse URL' if an absolute URL is required by the fetch implementation.`
      );
    }

    const response = await fetch(requestUrl);

    if (!response.ok) {
      throw new Error(
        `❌ Failed to fetch sample resume: ${response.statusText} (URL: ${requestUrl})`
      );
    }
    const blob = await response.blob();
    const sampleResumeFile = new File([blob], resumeFileName, {
      type: "application/pdf",
    });
    return sampleResumeFile;
  } catch (error) {
    console.error("❌ Error prefilling resume:", error);
    throw error;
  }
};
