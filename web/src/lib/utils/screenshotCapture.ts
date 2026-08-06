import html2canvas from "html2canvas";

export interface ScreenshotOptions {
  quality?: number;
  format?: string;
  width?: number;
  height?: number;
}

export interface ScreenshotResult {
  dataUrl: string;
  blob: Blob;
  timestamp: number;
}

export const takeScreenshot = async (
  element: HTMLElement = document.body,
  options: ScreenshotOptions = {}
): Promise<ScreenshotResult> => {
  const { quality = 1, format = "image/png", width, height } = options;

  const canvas = await html2canvas(element, {
    allowTaint: true,
    useCORS: true,
    scale: 1,
    logging: false,
    removeContainer: true,
    backgroundColor: "#000000",
    width: width || element.scrollWidth,
    height: height || element.scrollHeight,
  });

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) =>
        b ? resolve(b) : reject(new Error("Failed to convert canvas to blob")),
      format,
      quality
    );
  });

  const dataUrl = canvas.toDataURL(format, quality);

  return {
    dataUrl,
    blob,
    timestamp: Date.now(),
  };
};

export const blobToFile = (blob: Blob, filename: string): File => {
  return new File([blob], filename, { type: blob.type });
};

export const generateScreenshotFilename = (
  prefix: string = "screenshot"
): string => {
  const timestamp = Date.now();
  return `${prefix}-timestamp-${timestamp}.png`;
};
