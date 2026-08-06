// Parse query string to filter object
export const parseQueryString = (queryString: string) => {
  const params = new URLSearchParams(queryString);
  const filters: any = {};
  for (const [key, value] of params.entries()) {
    try {
      filters[key] = JSON.parse(value);
    } catch (e) {
      filters[key] = value;
    }
  }

  return filters;
};

// Prefix the locale to the URL provided
export const withLocale = (path: string, locale: string) => {
  return `/${locale}${path}`;
};

// Build a Next.js `metadataBase` from an env-derived URL string. When the URL
// env vars aren't configured the value is an empty string, and `new URL("")`
// throws — which crashes the whole page render. Returning `undefined` in that
// case lets Next fall back to resolving relative metadata URLs safely.
export const toMetadataBase = (value?: string): URL | undefined => {
  try {
    return value ? new URL(value) : undefined;
  } catch {
    return undefined;
  }
};
