export const decodeAccessTokenPayload = (
  token: string
): Record<string, unknown> => {
  const base64Url = token.split(".")[1];
  const base64 = base64Url?.replace(/-/g, "+").replace(/_/g, "/");
  const jsonPayload = base64
    ? decodeURIComponent(
        window
          .atob(base64)
          .split("")
          .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join("")
      )
    : "";

  return JSON.parse(jsonPayload) as Record<string, unknown>;
};

export const getUserIdFromAccessToken = (token: string): string | undefined => {
  const payload = decodeAccessTokenPayload(token);
  const userId = payload.userId ?? payload._id;

  return typeof userId === "string" ? userId : undefined;
};
