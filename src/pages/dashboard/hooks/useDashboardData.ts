import { useState, useCallback, useEffect } from "react";
import {
  DashboardData,
  FetchState,
  DashboardTimeRange,
  SubtotalByDateEvent,
  EventSummary,
  MissingShowDefinition,
} from "../../../types";
import { requestCache } from "../../../services/requestCache";
import {
  getEventSummaries,
  getRecentSales,
  getSalesTrends,
  getSalesByChannel,
  getPriceBandMetrics,
  getBookingLeadTime,
  getHourlySalesMetrics,
  getDailySalesStats,
} from "../../../services/sales/getDashboardMetrics";
import {
  getBasketSizeMetrics,
  processYieldScatter,
  processWeeklyPacing,
  processSalesVelocity,
  processPareto,
} from "../../../services/sales/getAdvancedMetrics";
import { getAllShows } from "../../../services/shows/getShows";
import { findGhostShows } from "../../../services/shows/integrity";
import { generateSmartInsight } from "../../../services/ai/insightService";
import {
  getStartDate,
  getPreviousStartDate,
  calculateChange,
} from "../utils/dashboardHelpers";

export const useDashboardData = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [state, setState] = useState<FetchState>(FetchState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<DashboardTimeRange>("30d");
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [ghostShows, setGhostShows] = useState<MissingShowDefinition[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const loadData = useCallback(
    async (isBackground: boolean = false) => {
      if (isBackground) setIsRefreshing(true);
      else setState(FetchState.LOADING);

      setError(null);
      if (!isBackground) setAiInsight(null);

      try {
        const startDate = getStartDate(timeRange);
        const prevStartDate = getPreviousStartDate(timeRange);

        const [
          allTimeSummary,
          recentSalesRaw,
          trends,
          shows,
          channels,
          priceBands,
          leadTimes,
          hourlySales,
          basketSizes,
          dailySalesStats,
          ghosts,
        ] = await Promise.all([
          getEventSummaries(),
          getRecentSales(),
          getSalesTrends(prevStartDate),
          getAllShows(),
          getSalesByChannel(startDate),
          getPriceBandMetrics(startDate),
          getBookingLeadTime(startDate),
          getHourlySalesMetrics(startDate),
          getBasketSizeMetrics(startDate),
          getDailySalesStats(),
          findGhostShows(),
        ]);

        if (ghosts.length > 0) {
          setGhostShows(ghosts);
          setShowOnboarding(true);
        }

        const archivedEventNames = shows
          .filter((s) => s.is_archived)
          .map((s) => s.event_name);
        const activeSummaries = allTimeSummary.filter(
          (s) => !archivedEventNames.includes(s.event_name || ""),
        );
        const activeTrends = trends.filter(
          (t) => !archivedEventNames.includes(t.event_name || ""),
        );

        const allEventNames = Array.from(
          new Set([
            ...activeSummaries.map((s) => s.event_name),
            ...shows.filter((s) => !s.is_archived).map((s) => s.event_name),
          ]),
        )
          .filter((n): n is string => typeof n === "string" && n.length > 0)
          .sort();

        const filterDateStr = startDate || "1970-01-01";
        const currentPeriodData: SubtotalByDateEvent[] = [];
        let currentRev = 0,
          prevRev = 0,
          currentTix = 0,
          prevTix = 0;

        activeTrends.forEach((t) => {
          if (!t.transaction_date) return;
          if (t.transaction_date >= filterDateStr) {
            currentPeriodData.push(t);
            currentRev += Number(t.total_gross_value || 0);
            currentTix += Number(t.total_tickets_sold || 0);
          } else {
            prevRev += Number(t.total_gross_value || 0);
            prevTix += Number(t.total_tickets_sold || 0);
          }
        });

        let dashboardSummary = activeSummaries;
        if (timeRange !== "all") {
          const summaryMap = new Map<string, EventSummary>();
          currentPeriodData.forEach((t) => {
            if (!t.event_name) return;
            const existing = summaryMap.get(t.event_name) || {
              event_name: t.event_name,
              total_tickets_sold: 0,
              total_comp_tickets: 0,
              total_gross_value: 0,
              average_ticket_price: 0,
            };
            existing.total_tickets_sold =
              (existing.total_tickets_sold || 0) +
              (Number(t.total_tickets_sold) || 0);
            existing.total_gross_value =
              (existing.total_gross_value || 0) +
              (Number(t.total_gross_value) || 0);
            summaryMap.set(t.event_name, existing);
          });

          dashboardSummary = Array.from(summaryMap.values())
            .map((s) => ({
              ...s,
              average_ticket_price:
                (s.total_tickets_sold || 0) > 0
                  ? (s.total_gross_value || 0) / (s.total_tickets_sold || 0)
                  : 0,
            }))
            .sort(
              (a, b) => (b.total_gross_value || 0) - (a.total_gross_value || 0),
            );
        }

        const yieldScatter = processYieldScatter(dashboardSummary, shows);
        const weeklyPacing = processWeeklyPacing(activeTrends);
        const salesVelocity = processSalesVelocity(dailySalesStats);
        const pareto = processPareto(dashboardSummary);

        const filteredRecentSales = recentSalesRaw
          .filter((s) => !archivedEventNames.includes(s.event_name || ""))
          .filter(
            (s) =>
              timeRange === "all" ||
              (s.transaction_date && s.transaction_date >= filterDateStr),
          );

        const totalSystemSold = activeSummaries.reduce(
          (acc, curr) => acc + (Number(curr.total_tickets_sold) || 0),
          0,
        );
        const activeShowsList = shows.filter((s) => !s.is_archived);
        const totalSystemCapacity = activeShowsList.reduce(
          (acc, curr) => acc + (Number(curr.ticket_qty_available) || 0),
          0,
        );
        const globalOccupancy =
          totalSystemCapacity > 0
            ? Math.round((totalSystemSold / totalSystemCapacity) * 100)
            : 0;

        setData({
          summary: dashboardSummary,
          allEventNames,
          recentSales: filteredRecentSales,
          trends: currentPeriodData,
          shows: activeShowsList,
          channels,
          priceBands,
          leadTimes,
          hourlySales,
          basketSizes,
          yieldScatter,
          weeklyPacing,
          salesVelocity,
          pareto,
          metrics: {
            revenueChange: calculateChange(currentRev, prevRev),
            ticketsChange: calculateChange(currentTix, prevTix),
            globalOccupancy: globalOccupancy,
            occupancySold: totalSystemSold,
            occupancyCapacity: totalSystemCapacity,
          },
        });

        setState(FetchState.SUCCESS);

        if (!isBackground) {
          setLoadingAi(true);
          generateSmartInsight(currentRev, salesVelocity, dashboardSummary)
            .then(setAiInsight)
            .finally(() => setLoadingAi(false));
        }
      } catch (err: any) {
        console.error("Dashboard load error:", err);
        if (!isBackground) {
          setError(err.message || "Failed to load dashboard data");
          setState(FetchState.ERROR);
        }
      } finally {
        if (isBackground) setIsRefreshing(false);
      }
    },
    [timeRange],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = useCallback(() => {
    requestCache.clear();
    loadData(true);
  }, [loadData]);

  useEffect(() => {
    const onGlobalRefresh = () => handleRefresh();
    window.addEventListener("sales-data-updated", onGlobalRefresh);
    return () =>
      window.removeEventListener("sales-data-updated", onGlobalRefresh);
  }, [handleRefresh]);

  return {
    data,
    state,
    error,
    timeRange,
    setTimeRange,
    aiInsight,
    loadingAi,
    isRefreshing,
    handleRefresh,
    loadData,
    ghostShows,
    showOnboarding,
    setShowOnboarding,
    setGhostShows,
  };
};
