import axiosInstance from "@/src/lib/api/axiosInstance";

/**
 * Downloads a signed-in-only file through axiosInstance, so an expired access
 * token is refreshed (401 → refresh → retry) instead of failing like a plain
 * link would.
 */
export const downloadWithAuth = async (url: string, fileName: string) => {
  const response = await axiosInstance.get<Blob>(url, { responseType: "blob" });
  const objectUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
};
