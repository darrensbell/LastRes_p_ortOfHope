import { supabase } from "../../supabaseClient/client";
import {
  BasketSizeMetric,
  YieldScatterPoint,
  WeeklyPacingMetric,
  SalesVelocityMetric,
  ParetoMetric,
  EventSummary,
  ShowDefinition,
  SubtotalByDateEvent,
  ViewDailySalesStats,
} from "../../types";
import { requestCache } from "../requestCache";

// 4. Basket Size Histogram
export const getBasketSizeMetrics = async (
  startDate?: string,
): Promise<BasketSizeMetric[]> => {
  // Uses Optimized View: view_basket_size_stats
  const cacheKey = `dashboard_baskets_view_${startDate || "all"}`;

  return requestCache.wrap(cacheKey, async () => {
    const { data, error } = await supabase
      .from("view_basket_size_stats")
      .select("*");

    if (error) {
      console.warn("View view_basket_size_stats not found, returning empty.");
      return [];
    }

    const results: BasketSizeMetric[] = [
      { size: "1 Ticket", count: 0 },
      { size: "2 Tickets", count: 0 },
      { size: "3 Tickets", count: 0 },
      { size: "4+ Tickets", count: 0 },
    ];

    data.forEach((row: any) => {
      const bucket = row.size_bucket;
      const count = Number(row.basket_count || 0);

      const target = results.find((r) => r.size === bucket);
      if (target) {
        target.count = count;
      }
    });

    return results;
  });
};

// 5. Yield Scatter Plot (Occupancy vs ATP)
export const processYieldScatter = (
  summaries: EventSummary[],
  shows: ShowDefinition[],
): YieldScatterPoint[] => {
  return summaries
    .map((summary) => {
      const eventName = summary.event_name || "Unknown";
      const relevantShows = shows.filter((s) => s.event_name === eventName);

      // Total Capacity for Event
      const totalAvailable = relevantShows.reduce(
        (acc, s) => acc + (s.ticket_qty_available || 0),
        0,
      );
      const totalSold = Number(summary.total_tickets_sold || 0);
      const estimatedTotalCapacity = totalSold + totalAvailable;

      const occupancy =
        estimatedTotalCapacity > 0
          ? Math.round((totalSold / estimatedTotalCapacity) * 100)
          : 0;

      return {
        event_name: eventName,
        occupancy,
        atp: Math.round(Number(summary.average_ticket_price || 0)),
        revenue: Number(summary.total_gross_value || 0),
      };
    })
    .filter((p) => p.revenue > 0);
};

// 6. Weekly Sales Pacing
export const processWeeklyPacing = (
  trends: SubtotalByDateEvent[],
): WeeklyPacingMetric[] => {
  if (!trends || trends.length === 0) {
    return Array(7)
      .fill(null)
      .map((_, i) => ({
        dayIndex: i,
        dayName: "-",
        currentWeekCumulative: 0,
        previousWeekCumulative: 0,
        twoWeeksAgoCumulative: 0,
      }));
  }

  // Anchor to the latest date in the dataset to support historical data viewing
  const sorted = [...trends].sort(
    (a, b) =>
      new Date(b.transaction_date || "").getTime() -
      new Date(a.transaction_date || "").getTime(),
  );
  const latestDateStr = sorted[0].transaction_date;
  const anchorDate = latestDateStr ? new Date(latestDateStr) : new Date();
  anchorDate.setHours(0, 0, 0, 0);

  const currentWeekData = new Array(7).fill(0);
  const previousWeekData = new Array(7).fill(0);
  const twoWeeksAgoData = new Array(7).fill(0);

  // Determine "Current Week" start (Monday relative to Anchor)
  const dayOfWeek = anchorDate.getDay(); // 0 (Sun) - 6 (Sat)
  const diffToMon = (dayOfWeek + 6) % 7; // Mon=0, Tue=1...

  const currentWeekStart = new Date(anchorDate);
  currentWeekStart.setDate(anchorDate.getDate() - diffToMon);

  const prevWeekStart = new Date(currentWeekStart);
  prevWeekStart.setDate(prevWeekStart.getDate() - 7);

  const twoWeeksAgoStart = new Date(currentWeekStart);
  twoWeeksAgoStart.setDate(twoWeeksAgoStart.getDate() - 14);

  trends.forEach((t) => {
    if (!t.transaction_date) return;
    const d = new Date(t.transaction_date);
    d.setHours(0, 0, 0, 0);

    const rev = Number(t.total_gross_value || 0);

    // Check if in current week (relative to anchor)
    const diffCurr =
      (d.getTime() - currentWeekStart.getTime()) / (1000 * 3600 * 24);
    if (diffCurr >= 0 && diffCurr < 7) {
      currentWeekData[Math.floor(diffCurr)] += rev;
    }

    // Check if in previous week
    const diffPrev =
      (d.getTime() - prevWeekStart.getTime()) / (1000 * 3600 * 24);
    if (diffPrev >= 0 && diffPrev < 7) {
      previousWeekData[Math.floor(diffPrev)] += rev;
    }

    // Check if in 2 weeks ago
    const diffTwo =
      (d.getTime() - twoWeeksAgoStart.getTime()) / (1000 * 3600 * 24);
    if (diffTwo >= 0 && diffTwo < 7) {
      twoWeeksAgoData[Math.floor(diffTwo)] += rev;
    }
  });

  // Cumulative Sum
  let currSum = 0;
  let prevSum = 0;
  let twoSum = 0;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return days.map((day, i) => {
    currSum += currentWeekData[i];
    prevSum += previousWeekData[i];
    twoSum += twoWeeksAgoData[i];

    // For the anchor week, we don't want to flatline into the future if data stops mid-week.
    // We treat the anchor day index (diffToMon) as the cut-off for the "Current" line.
    const isFuture = i > diffToMon;

    return {
      dayIndex: i,
      dayName: day,
      currentWeekCumulative:
        isFuture && currentWeekData[i] === 0 ? null : currSum,
      previousWeekCumulative: prevSum,
      twoWeeksAgoCumulative: twoSum,
    };
  });
};

// 8. Sales Velocity (Revised using ViewDailySalesStats)
export const processSalesVelocity = (
  dailyStats: ViewDailySalesStats[],
): SalesVelocityMetric => {
  if (!dailyStats || dailyStats.length === 0) {
    return { todaySold: 0, avgDailySold: 0, velocityPercent: 0 };
  }

  // 1. Identify "Today" (Latest active date in the dataset)
  // dailyStats is already sorted desc by loader
  const latestDateStr = dailyStats[0].transaction_date;
  if (!latestDateStr)
    return { todaySold: 0, avgDailySold: 0, velocityPercent: 0 };

  const anchorDate = new Date(latestDateStr);
  const thirtyDaysAgo = new Date(anchorDate);
  thirtyDaysAgo.setDate(anchorDate.getDate() - 30);
  const thirtyDaysStr = thirtyDaysAgo.toISOString().split("T")[0];

  let todaySold = 0;
  let total30Days = 0;
  let daysCounted = 0; // Count actual active days, or assume 30? Usually 30 day period.

  dailyStats.forEach((day) => {
    if (day.transaction_date === latestDateStr) {
      todaySold = Number(day.daily_tickets || 0);
    }

    if (
      day.transaction_date < latestDateStr &&
      day.transaction_date >= thirtyDaysStr
    ) {
      total30Days += Number(day.daily_tickets || 0);
    }
  });

  // We divide by 30 to get a true 30-day average pace, even if some days had 0 sales
  const avgDaily = total30Days / 30;

  return {
    todaySold,
    avgDailySold: Math.round(avgDaily),
    velocityPercent:
      avgDaily > 0 ? Math.round((todaySold / avgDaily) * 100) : 0,
  };
};

// 11. Pareto Revenue Curve
export const processPareto = (summaries: EventSummary[]): ParetoMetric[] => {
  const sorted = [...summaries].sort(
    (a, b) => (b.total_gross_value || 0) - (a.total_gross_value || 0),
  );
  const totalRevenue = sorted.reduce(
    (acc, s) => acc + (Number(s.total_gross_value) || 0),
    0,
  );

  let runningRev = 0;

  return sorted
    .map((s, idx) => {
      runningRev += Number(s.total_gross_value || 0);
      return {
        eventName: s.event_name || "Unknown",
        cumulativeRevenuePercent:
          totalRevenue > 0 ? (runningRev / totalRevenue) * 100 : 0,
        cumulativeEventsPercent: ((idx + 1) / sorted.length) * 100,
      };
    })
    .filter((_, idx) => idx < 20); // Cap at top 20 for readability if many events
};
