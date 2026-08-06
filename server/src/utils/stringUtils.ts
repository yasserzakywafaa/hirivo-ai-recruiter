import CONFIG from "../config";

/**
 * Create a slug from a text
 */
export const getSlugFromText = (text: string) => {
  let slug: string = "";
  const latinChars = /[A-Za-z]/;
  const nonLatinChars = /[^A-Za-z\s]/;

  if (latinChars.test(text)) {
    // For Latin-based languages, do full slugification
    slug = text.trim().toLowerCase();

    // Replace accents and diacritics
    slug = slug.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    // Replace all non-alphanumeric characters with hyphens and clean up
    slug = slug
      .replace(/[^a-z0-9]+/g, "-") // Replace any sequence of non-alphanumeric chars with a single hyphen
      .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens

    return slug;
  } else if (nonLatinChars.test(text)) {
    // For non-Latin languages, only replace spaces with hyphens
    slug = text.trim().toLowerCase().replace(/\s+/g, "-");
    return slug;
  }

  return slug;
};

/**
 * Helper function to append docs link to messages
 */
export const appendDocsLink = (message: string): string => {
  const API_DOCS_LINK = `${CONFIG.APP_URL}/documentation/api`;

  return `${message} See documentation for details: ${API_DOCS_LINK}`;
};
