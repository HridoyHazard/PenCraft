export const formatDate = (value, { short = false, withTime = false } = {}) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const options = short
    ? { month: "short", day: "numeric", year: "numeric" }
    : { month: "long", day: "numeric", year: "numeric" };

  if (withTime) {
    options.hour = "numeric";
    options.minute = "2-digit";
  }

  return new Intl.DateTimeFormat("en-US", options).format(date);
};

export const readingTime = (content = "") => {
  const words = String(content).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  if (!error) return fallback;
  if (error.status === "FETCH_ERROR") {
    return "Unable to reach the server. Check your connection and try again.";
  }
  if (error.status === "PARSING_ERROR" || error.status === "CUSTOM_ERROR") {
    return fallback;
  }
  if (typeof error.data?.message === "string") return error.data.message;
  if (typeof error.error === "string" && error.error) return error.error;
  if (typeof error.message === "string" && error.message) return error.message;
  return fallback;
};

export const getInitials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "P";
