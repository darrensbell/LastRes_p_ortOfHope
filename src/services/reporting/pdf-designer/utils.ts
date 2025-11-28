import { EventDetailData } from "../../../types";

// Find the date of the last recorded transaction to simulate "Yesterday" in static datasets
export const getLastTradingDate = (
  history: EventDetailData["salesHistory"],
): Date => {
  if (!history || history.length === 0) return new Date();

  // Sort by date desc
  const sorted = [...history].sort((a, b) => {
    return (
      new Date(b.transaction_date || "").getTime() -
      new Date(a.transaction_date || "").getTime()
    );
  });

  const lastDateStr = sorted[0].transaction_date;
  if (!lastDateStr) return new Date();

  return new Date(lastDateStr);
};

export const getDayBefore = (date: Date): Date => {
  const d = new Date(date);
  d.setDate(d.getDate() - 1);
  return d;
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatCurrency = (val: number | null): string => {
  if (val === null || val === undefined) return "£0";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
};

export const formatNumber = (val: number | null): string => {
  if (val === null || val === undefined) return "0";
  return new Intl.NumberFormat("en-GB").format(val);
};
