import { supabase } from "../../supabaseClient/client";
import {
  EventSummary,
  Last7DaysSales,
  SubtotalByDateEvent,
  ShowDefinition,
  ShowPerformanceStats,
  ChannelData,
  PriceBandMetric,
} from "../../types";
import { requestCache } from "../requestCache";

export const getEventSummary = async (
  eventName: string,
): Promise<EventSummary | null> => {
  return requestCache.wrap(`event_summary_${eventName}`, async () => {
    const { data, error } = await supabase
      .from("event_summary")
      .select("*")
      .eq("event_name", eventName)
      .single();

    if (error) throw error;
    return data as EventSummary;
  });
};

export const getEventSalesHistory = async (
  eventName: string,
): Promise<SubtotalByDateEvent[]> => {
  return requestCache.wrap(`event_history_${eventName}`, async () => {
    const { data, error } = await supabase
      .from("subtotal_by_date_event")
      .select("*")
      .eq("event_name", eventName)
      .order("transaction_date", { ascending: true });

    if (error) throw error;
    return data as SubtotalByDateEvent[];
  });
};

export const getEventCumulativeStack = async (
  eventName: string,
): Promise<{ data: any[]; bands: string[] }> => {
  return requestCache.wrap(`event_stack_${eventName}`, async () => {
    // Fetch raw sales data: Date, Price Band, Value
    // We aggregate client-side to build the stacked cumulative dataset
    const { data, error } = await supabase
      .from("sales")
      .select("transaction_date, price_band_name, sold_gross_value")
      .eq("event_name", eventName)
      .order("transaction_date", { ascending: true });

    if (error) throw error;

    const dailyMap = new Map<string, Record<string, number>>();
    const bandsSet = new Set<string>();

    // 1. Group daily totals by band
    data.forEach((row: any) => {
      if (!row.transaction_date) return;

      const date = row.transaction_date;
      const band = row.price_band_name || "Unknown";
      const val = Number(row.sold_gross_value || 0);

      bandsSet.add(band);

      if (!dailyMap.has(date)) dailyMap.set(date, {});
      const dayData = dailyMap.get(date)!;
      dayData[band] = (dayData[band] || 0) + val;
    });

    // 2. Calculate Running Totals (Stacked Cumulative)
    const sortedDates = Array.from(dailyMap.keys()).sort();
    const result: any[] = [];
    const runningTotals: Record<string, number> = {};
    const bands = Array.from(bandsSet).sort();

    sortedDates.forEach((date) => {
      const dayData = dailyMap.get(date)!;
      const row: any = { date };

      // Update running totals for all bands active in this day
      // And ensure we carry forward running totals for bands that had no sales today
      bands.forEach((band) => {
        const dailyVal = dayData[band] || 0;
        runningTotals[band] = (runningTotals[band] || 0) + dailyVal;
        row[band] = runningTotals[band];
      });

      result.push(row);
    });

    return { data: result, bands };
  });
};

export const getEventRecentTransactions = async (
  eventName: string,
): Promise<Last7DaysSales[]> => {
  // Shorter cache for live transactions
  return requestCache.wrap(
    `event_transactions_${eventName}`,
    async () => {
      const { data, error } = await supabase
        .from("last_7_days_sales")
        .select("*")
        .eq("event_name", eventName)
        .order("transaction_date", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as Last7DaysSales[];
    },
    10 * 1000,
  );
};

export const getEventChannels = async (
  eventName: string,
): Promise<ChannelData[]> => {
  return requestCache.wrap(`event_channels_${eventName}`, async () => {
    const { data, error } = await supabase
      .from("sales")
      .select("channel_name, sold_tickets")
      .eq("event_name", eventName);

    if (error) throw error;

    const map = new Map<string, number>();
    data.forEach((row: any) => {
      const ch = row.channel_name || "Unknown";
      map.set(ch, (map.get(ch) || 0) + Number(row.sold_tickets || 0));
    });

    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  });
};

export const getEventPriceBands = async (
  eventName: string,
): Promise<PriceBandMetric[]> => {
  return requestCache.wrap(`event_pricebands_${eventName}`, async () => {
    const { data, error } = await supabase
      .from("sales")
      .select("price_band_name, sold_tickets, sold_gross_value")
      .eq("event_name", eventName);

    if (error) throw error;

    const map = new Map<string, { revenue: number; tickets: number }>();
    data.forEach((row: any) => {
      const pb = row.price_band_name || "Unknown";
      const curr = map.get(pb) || { revenue: 0, tickets: 0 };
      curr.revenue += Number(row.sold_gross_value || 0);
      curr.tickets += Number(row.sold_tickets || 0);
      map.set(pb, curr);
    });

    return Array.from(map.entries())
      .map(([name, val]) => ({
        name,
        revenue: val.revenue,
        tickets: val.tickets,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  });
};

export const getEventPerformanceStats = async (
  eventName: string,
  shows: ShowDefinition[],
): Promise<ShowPerformanceStats[]> => {
  return requestCache.wrap(`event_stats_${eventName}`, async () => {
    let allSales: any[] = [];
    let page = 0;
    const PAGE_SIZE = 1000;
    let hasMore = true;

    while (hasMore) {
      const { data, error } = await supabase
        .from("sales")
        .select("show_time, sold_tickets, performance_date")
        .eq("event_name", eventName)
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

      if (error) throw error;

      if (data) {
        allSales = allSales.concat(data);
        if (data.length < PAGE_SIZE) {
          hasMore = false;
        } else {
          page++;
        }
      } else {
        hasMore = false;
      }
    }

    const statsMap = new Map<string, { sold: number; dates: Set<string> }>();

    shows.forEach((show) => {
      statsMap.set(show.show_time, { sold: 0, dates: new Set() });
    });

    allSales.forEach((row: any) => {
      const showTime = row.show_time || "Unknown";
      const current = statsMap.get(showTime) || { sold: 0, dates: new Set() };
      current.sold += Number(row.sold_tickets || 0);
      if (row.performance_date) {
        current.dates.add(row.performance_date);
      }
      statsMap.set(showTime, current);
    });

    const results: ShowPerformanceStats[] = [];

    for (const [showTime, stat] of statsMap.entries()) {
      const showDef = shows.find((s) => s.show_time === showTime);
      const totalSold = stat.sold;
      const distinctPerformances = stat.dates.size;
      const singleShowCapacity = showDef?.venue_total_capacity || 0;
      const runCountForCapacity =
        distinctPerformances > 0 ? distinctPerformances : showDef ? 1 : 0;
      const runCapacity = runCountForCapacity * singleShowCapacity;

      let occupancy = 0;
      if (runCapacity > 0) {
        occupancy = (totalSold / runCapacity) * 100;
      }

      results.push({
        show_time: showTime,
        total_sold: totalSold,
        performance_count: distinctPerformances,
        total_capacity_over_run: runCapacity,
        occupancy_percent: Math.round(occupancy * 10) / 10,
        average_sold_per_show:
          distinctPerformances > 0
            ? Math.round(totalSold / distinctPerformances)
            : 0,
      });
    }

    return results.sort((a, b) => {
      const aDef = shows.some((s) => s.show_time === a.show_time);
      const bDef = shows.some((s) => s.show_time === b.show_time);
      if (aDef && !bDef) return -1;
      if (!aDef && bDef) return 1;
      return b.total_sold - a.total_sold;
    });
  });
};
