export const getClientIdFromGoogleAnalyticsCookie = () => {
  const gaCookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("_ga="));

  if (gaCookie) {
    const cookieParts = gaCookie.split(".");
    const clientId = `${cookieParts[2]}.${cookieParts[3]}`; // Extract the Client ID

    return clientId;
  } else {
    console.log("_ga cookie not found.");

    return null;
  }
};

export const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()!.split(";").shift() || null;
  return null;
};

export const setCookie = (name: string, value: string, days: number) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; expires=${expires}; path=/`;
};
