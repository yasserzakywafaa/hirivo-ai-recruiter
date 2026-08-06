/**
 * Generate random string
 */
export const getRandomString = (length = 8, prefix = "") => {
  let str = "";

  while (str.length <= length) {
    const [character] = Math.random().toString(36).substr(2),
      isTrue = Math.floor(Math.random() * 2) === 0;

    if (character) {
      str += character[isTrue ? "toLowerCase" : "toUpperCase"]();
    }
  }

  return `${prefix}_${str}`;
};

/**
 * Get query params
 */
export const getQueryParams = (params: string) => {
  return String(params)
    .split(/\?|&/g)
    .filter((str) => str)
    .map((str) => {
      const [key, value] = str.split("=");

      if (key) {
        return { [key]: value };
      } else {
        throw new Error("Invalid query string");
      }
    })
    .reduce((p, n) => ({ ...p, ...n }), {});
};

/**
 * Replace spaces in a string with dash
 */
export const replaceSpaceWithDash = (string: string) => {
  // return string.split(" ").join("-").toLowerCase();
  return string.split(" ").join("-");
};

/**
 * Convert string to slug
 */
export const getSlugFromText = (string: string) => {
  return string
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .trim();
};

/**
 * Strip HTML tags from a string and return clean text
 */
export const stripHtmlTags = (html: string): string => {
  if (!html) return "";

  // Remove HTML tags
  const withoutTags = html.replace(/<[^>]*>/g, "");

  // Decode HTML entities
  const decoded = withoutTags
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&hellip;/g, "...")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"');

  // Clean up extra whitespace and normalize
  return decoded.replace(/\s+/g, " ").replace(/\n+/g, " ").trim();
};

/**
 * Format salary
 */
export const formatSalary = (salary: number, currency: string = "USD") => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(salary);
};
