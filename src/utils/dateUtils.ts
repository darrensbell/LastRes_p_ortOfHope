// [15] Centralized Date Formatting
// Uses Intl.DateTimeFormat with caching for performance

const formatters: Record<string, Intl.DateTimeFormat> = {};

const getFormatter = (options: Intl.DateTimeFormatOptions = {}) => {
  const key = JSON.stringify(options);
  if (!formatters[key]) {
    formatters[key] = new Intl.DateTimeFormat("en-GB", options);
  }
  return formatters[key];
};

export const formatDate = (date: string | Date | null): string => {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return getFormatter({
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
};

export const formatShortDate = (date: string | Date | null): string => {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return getFormatter({ day: "numeric", month: "short" }).format(d);
};

export const formatDayDate = (date: string | Date | null): string => {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return getFormatter({
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
};

export const formatDateTime = (date: string | Date | null): string => {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return getFormatter({
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

// FIX-014: Relative Dates
export const formatRelativeDate = (date: string | Date | null): string => {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const diffDays = Math.round(diff / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === -1) return "Yesterday";
  if (diffDays === 1) return "Tomorrow";

  if (diffDays > -7 && diffDays < 7) {
    // Return weekday (e.g. "Friday")
    return new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(d);
  }

  return formatShortDate(d);
};
