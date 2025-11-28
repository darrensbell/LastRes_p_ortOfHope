import { useState, useEffect } from "react";
import { getAllShows, getShowsByEvent } from "../../../services/shows/getShows";
import {
  getDailySalesForEvent,
  getEventDateRange,
  getForecastFromCache,
  saveForecastToCache,
} from "../../../services/sales/getForecastingData";
import { getDailySalesStats } from "../../../services/sales/getDashboardMetrics";
import {
  getShowMetadata,
  getGenreBenchmarks,
} from "../../../services/analytics/benchmarks";
import { getLifecycleMetrics } from "../../../services/analytics/lifecycle";
import { generateExpertForecast } from "../expertModel";
import { generateAiForecast } from "../aiModel";
import { ForecastPoint, DateSalesMetric } from "../types";
import { ShowMetadata } from "../../../types";

export const useForecasting = (eventName: string) => {
  const [allEventNames, setAllEventNames] = useState<string[]>([]);
  const [isLoadingShows, setIsLoadingShows] = useState(true);

  const [loading, setLoading] = useState(false);
  const [forecastData, setForecastData] = useState<ForecastPoint[]>([]);
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [targetRevenueInfo, setTargetRevenueInfo] = useState<{
    target: number;
    isEstimated: boolean;
  } | null>(null);
  const [metadata, setMetadata] = useState<ShowMetadata | null>(null);
  const [showMetadataForm, setShowMetadataForm] = useState(false);

  // DES-009: Scenario Adjustment Factor (1.0 = 100% of target)
  const [scenarioFactor, setScenarioFactor] = useState(1.0);

  // Load Event List
  useEffect(() => {
    setIsLoadingShows(true);
    getAllShows()
      .then((shows) => {
        const activeShows = shows.filter((s) => !s.is_archived);
        const names = Array.from(new Set(activeShows.map((s) => s.event_name)))
          .filter((n) => typeof n === "string" && n.length > 0)
          .sort();
        setAllEventNames(names);
      })
      .catch((err) => console.error("Failed to load show list:", err))
      .finally(() => setIsLoadingShows(false));
  }, []);

  // Main Forecast Logic
  const runForecast = async () => {
    if (!eventName) return;

    setLoading(true);
    setForecastData([]);
    setAiReasoning(null);
    setConfigError(null);
    setTargetRevenueInfo(null);

    try {
      const decodedName = decodeURIComponent(eventName);

      // 1. Fetch Context & Metadata
      const [shows, rawDailyHistory, globalStats, dateRange, meta] =
        await Promise.all([
          getShowsByEvent(decodedName),
          getDailySalesForEvent(decodedName),
          getDailySalesStats(),
          getEventDateRange(decodedName),
          getShowMetadata(decodedName),
        ]);

      setMetadata(meta);
      if (!meta) setShowMetadataForm(true);

      if (!shows || shows.length === 0) {
        setConfigError("Show definition not found.");
        setLoading(false);
        return;
      }

      // 2. Fetch Historical Benchmarks
      let historicalContext = undefined;
      if (meta) {
        const benchmarks = await getGenreBenchmarks(meta.genre, meta.scale);
        if (benchmarks.length > 0) {
          const totalT60 = benchmarks.reduce((s, b) => s + b.pct_sold_t60, 0);
          const totalT30 = benchmarks.reduce((s, b) => s + b.pct_sold_t30, 0);
          historicalContext = {
            genre: meta.genre,
            avgT60: totalT60 / benchmarks.length,
            avgT30: totalT30 / benchmarks.length,
            similarShowsCount: benchmarks.length,
          };
        }
      }

      // 3. Determine Dates
      const configuredOnSale = shows
        .map((s) => s.on_sale_date)
        .filter(Boolean)
        .sort()[0];
      const earliestOnSale = configuredOnSale || dateRange.minDate;

      if (!earliestOnSale) {
        setConfigError("Missing 'On Sale Date' or transaction history.");
        setLoading(false);
        return;
      }

      const lastPerformanceDate = dateRange.maxDate;
      const onSale = new Date(earliestOnSale);
      const estimatedFirstPerf = new Date(onSale);
      estimatedFirstPerf.setDate(onSale.getDate() + 60);

      // 4. Zero-Fill Logic
      const filledHistory: DateSalesMetric[] = [];
      const loopDate = new Date(earliestOnSale);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      while (loopDate <= today) {
        const dStr = loopDate.toISOString().split("T")[0];
        const existing = rawDailyHistory.find((r) => r.date === dStr);
        filledHistory.push({
          date: dStr,
          tickets: existing ? existing.tickets : 0,
          revenue: existing ? existing.revenue : 0,
        });
        loopDate.setDate(loopDate.getDate() + 1);
      }

      // 5. Calculate Lifecycle Buckets (Async from View or Client Fallback)
      const lifecycleBuckets = await getLifecycleMetrics(
        decodedName,
        earliestOnSale,
        filledHistory,
      );

      // 6. Aggregate Targets
      const totalExplicitTarget = shows.reduce(
        (sum, s) => sum + (Number(s.revenue_target) || 0),
        0,
      );
      const totalGlobalRev = globalStats.reduce(
        (acc, d) => acc + Number(d.daily_revenue || 0),
        0,
      );
      const avgGlobalRev =
        globalStats.length > 0 ? totalGlobalRev / globalStats.length : 0;

      let baseRevenueTarget = 0;
      let isEstimated = false;

      if (totalExplicitTarget > 0) {
        baseRevenueTarget = totalExplicitTarget;
      } else {
        const totalRev = rawDailyHistory.reduce((acc, d) => acc + d.revenue, 0);
        if (totalRev > 0) {
          baseRevenueTarget = totalRev * 1.1;
          isEstimated = true;
        } else {
          baseRevenueTarget = (shows[0].venue_total_capacity || 1000) * 50;
          isEstimated = true;
        }
      }

      // Apply Scenario Factor (What-If)
      const revenueTarget = baseRevenueTarget * scenarioFactor;

      setTargetRevenueInfo({ target: revenueTarget, isEstimated });

      // 7. Generate Expert Forecast
      const expertPoints = generateExpertForecast(
        earliestOnSale,
        estimatedFirstPerf.toISOString(),
        lastPerformanceDate,
        filledHistory,
        revenueTarget,
      );

      // 8. Inject Filled Actuals
      const mergedWithActuals = expertPoints.map((pt) => {
        const actual = filledHistory.find((d) => d.date === pt.date);
        return {
          ...pt,
          actual_daily: actual ? actual.revenue : null,
          cumulative_actual: null,
        };
      });

      // 9. Check Cache or Call AI
      let aiResult: { forecasts: ForecastPoint[]; reasoning: string } | null =
        null;

      const cached = await getForecastFromCache(decodedName, revenueTarget);

      if (cached) {
        console.log("Using Cached AI Forecast");
        aiResult = cached.forecast_json;
      } else {
        console.log("Generating Fresh AI Forecast with Lifecycle Context...");
        const apiKey = (window as any).process?.env?.API_KEY || "";

        aiResult = await generateAiForecast(
          decodedName,
          revenueTarget,
          mergedWithActuals,
          filledHistory,
          apiKey,
          { avgDailyRevenue: avgGlobalRev },
          historicalContext,
          lifecycleBuckets, // Passing the new buckets
        );

        if (aiResult && aiResult.forecasts.length > 0) {
          await saveForecastToCache(decodedName, revenueTarget, aiResult);
        }
      }

      if (aiResult) {
        setForecastData(aiResult.forecasts);
        setAiReasoning(aiResult.reasoning);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    allEventNames,
    isLoadingShows,
    loading,
    forecastData,
    aiReasoning,
    configError,
    targetRevenueInfo,
    metadata,
    setMetadata,
    showMetadataForm,
    setShowMetadataForm,
    runForecast,
    scenarioFactor,
    setScenarioFactor,
  };
};
