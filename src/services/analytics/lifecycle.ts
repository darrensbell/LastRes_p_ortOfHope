import { supabase } from "../../supabaseClient/client";
import { DateSalesMetric } from "../../ai/forecasting/types";
import { ViewLifecyclePerformance } from "../../types";

export interface LifecycleBucket {
  label: string;
  minDays: number;
  maxDays: number | null; // null means infinity
  revenue: number;
  tickets: number;
}

const BUCKET_DEFS = [
  { label: "Launch Week (0-7d)", min: 0, max: 7 },
  { label: "Week 2 (7-14d)", min: 7, max: 14 },
  { label: "Month 1 Remainder (14-28d)", min: 14, max: 28 },
  { label: "Month 2 Early (28-45d)", min: 28, max: 45 },
  { label: "Month 2 Late (45-60d)", min: 45, max: 60 },
  { label: "Month 3 (60-90d)", min: 60, max: 90 },
  { label: "Month 4 (90-120d)", min: 90, max: 120 },
  { label: "Long Tail (120d+)", min: 120, max: null },
];

const calculateClientSide = (
  onSaleDateStr: string,
  dailySales: DateSalesMetric[],
): LifecycleBucket[] => {
  const onSale = new Date(onSaleDateStr);
  onSale.setHours(0, 0, 0, 0);

  // Initialize buckets
  const buckets: LifecycleBucket[] = BUCKET_DEFS.map((def) => ({
    label: def.label,
    minDays: def.min,
    maxDays: def.max,
    revenue: 0,
    tickets: 0,
  }));

  dailySales.forEach((day) => {
    const saleDate = new Date(day.date);
    saleDate.setHours(0, 0, 0, 0);

    // Calculate Day Index (0 = On Sale Day)
    const diffMs = saleDate.getTime() - onSale.getTime();
    const dayIndex = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Only count positive days (ignore pre-sales before official date for this curve)
    if (dayIndex >= 0) {
      const bucket = buckets.find(
        (b) =>
          dayIndex >= b.minDays && (b.maxDays === null || dayIndex < b.maxDays),
      );

      if (bucket) {
        bucket.revenue += day.revenue;
        bucket.tickets += day.tickets;
      }
    }
  });

  return buckets;
};

export const getLifecycleMetrics = async (
  eventName: string,
  onSaleDateStr: string,
  dailySales: DateSalesMetric[],
): Promise<LifecycleBucket[]> => {
  try {
    // 1. Try fetching from the optimized View first
    const { data, error } = await supabase
      .from("view_lifecycle_performance")
      .select("*")
      .eq("event_name", eventName);

    if (!error && data && data.length > 0) {
      const viewData = data as ViewLifecyclePerformance[];

      // Map DB rows to our standardized Bucket structure
      return BUCKET_DEFS.map((def) => {
        const row = viewData.find((r) => r.lifecycle_phase === def.label);
        return {
          label: def.label,
          minDays: def.min,
          maxDays: def.max,
          revenue: Number(row?.total_revenue || 0),
          tickets: Number(row?.total_tickets || 0),
        };
      });
    }
  } catch (e) {
    console.warn("View fetch failed, falling back to client-side calc", e);
  }

  // 2. Fallback: Client-side calculation if View is empty (e.g. On Sale Date not set in DB)
  // or if view doesn't exist yet
  return calculateClientSide(onSaleDateStr, dailySales);
};

/**
 * @deprecated Use getLifecycleMetrics instead
 */
export const calculateLifecycleMetrics = calculateClientSide;
