import { supabase } from "../../supabaseClient/client";
import { DateSalesMetric, ForecastPoint } from "../../ai/forecasting/types";
import { requestCache } from "../requestCache";
import { AiForecastCacheEntry } from "../../types";

export const getDailySalesForEvent = async (
  eventName: string,
): Promise<DateSalesMetric[]> => {
  return requestCache.wrap(`forecast_raw_${eventName}`, async () => {
    // We can use the 'sales' table to get daily granularity
    // Or 'view_daily_sales_stats' filtered by event_name if we create that view logic
    // For now, let's aggregate from 'subtotal_by_date_event' which is already daily/event

    const { data, error } = await supabase
      .from("subtotal_by_date_event")
      .select("transaction_date, total_tickets_sold, total_gross_value")
      .eq("event_name", eventName)
      .order("transaction_date", { ascending: true });

    if (error) throw error;

    return data.map((d: any) => ({
      date: d.transaction_date,
      tickets: Number(d.total_tickets_sold || 0),
      revenue: Number(d.total_gross_value || 0),
    }));
  });
};

export const getEventDateRange = async (
  eventName: string,
): Promise<{
  minDate: string | null;
  maxDate: string | null;
  firstPerformance: string | null;
}> => {
  return requestCache.wrap(`event_date_range_${eventName}`, async () => {
    // 1. Get Last Performance Date (The end of the run)
    const { data: lastPerfData, error: lastPerfError } = await supabase
      .from("sales")
      .select("performance_date")
      .eq("event_name", eventName)
      .order("performance_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    // 2. Get First Transaction Date (The start of sales/on-sale)
    const { data: transData, error: transError } = await supabase
      .from("sales")
      .select("transaction_date")
      .eq("event_name", eventName)
      .order("transaction_date", { ascending: true })
      .limit(1)
      .maybeSingle();

    // 3. Get First Performance Date (The opening night)
    const { data: firstPerfData, error: firstPerfError } = await supabase
      .from("sales")
      .select("performance_date")
      .eq("event_name", eventName)
      .order("performance_date", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (lastPerfError || transError || firstPerfError)
      console.warn("Error fetching date range");

    return {
      minDate: transData?.transaction_date || null, // On Sale Date
      maxDate: lastPerfData?.performance_date || null, // Closing Date
      firstPerformance: firstPerfData?.performance_date || null, // Opening Date
    };
  });
};

export const getForecastFromCache = async (
  eventName: string,
  revenueTarget: number,
): Promise<AiForecastCacheEntry | null> => {
  // Cache validity duration (e.g., 4 hours)
  const CACHE_DURATION_HOURS = 4;
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - CACHE_DURATION_HOURS);

  const { data, error } = await supabase
    .from("ai_forecast_cache")
    .select("*")
    .eq("event_name", eventName)
    .eq("revenue_target", revenueTarget)
    .gt("created_at", cutoff.toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return null;
  }

  return data as AiForecastCacheEntry | null;
};

export const saveForecastToCache = async (
  eventName: string,
  revenueTarget: number,
  result: { forecasts: ForecastPoint[]; reasoning: string },
) => {
  const { error } = await supabase.from("ai_forecast_cache").upsert(
    {
      event_name: eventName,
      revenue_target: revenueTarget,
      forecast_json: result,
      created_at: new Date().toISOString(),
    },
    { onConflict: "event_name, revenue_target" },
  );

  if (error) console.error("Failed to save forecast cache:", error);
};
