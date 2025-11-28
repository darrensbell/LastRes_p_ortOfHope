
import { 
  fetchSummaries,
  fetchPriceBandSummary,
  fetchChannelSummary,
  fetchHourlySales,
  fetchLeadTimeStats,
  fetchDayOfWeekStats,
  fetchShowTimeStats,
  fetchBasketSizeStats,
  fetchDailySalesStats,
  fetchEventCapacityStats,
  fetchLifecycleStats
} from './loader';
import { getRevenueReport } from './strategies/revenueReports';
import { getAudienceReport } from './strategies/audienceReports';
import { getOperationsReport } from './strategies/operationsReports';
import { getStrategyReport } from './strategies/strategyReports';
import { ReportPayload, AnalyticsData } from './types';

// Re-export type for consumers to avoid breaking imports
export type { ReportPayload };

export const fetchReportData = async (code: string): Promise<ReportPayload> => {
  // Parallel fetch using ONLY optimized views - NO RAW SALES
  const [
    summaries, 
    priceBands, 
    channels, 
    hourlyStats, 
    leadTimeStats, 
    dowStats, 
    showTimeStats,
    basketStats,
    dailyStats,
    capacityStats,
    lifecycleStats
  ] = await Promise.all([
    fetchSummaries(),
    fetchPriceBandSummary(),
    fetchChannelSummary(),
    fetchHourlySales(),
    fetchLeadTimeStats(),
    fetchDayOfWeekStats(),
    fetchShowTimeStats(),
    fetchBasketSizeStats(),
    fetchDailySalesStats(),
    fetchEventCapacityStats(),
    fetchLifecycleStats()
  ]);

  const context: AnalyticsData = { 
    summaries,
    priceBands,
    channels,
    hourlyStats,
    leadTimeStats,
    dowStats,
    showTimeStats,
    basketStats,
    dailyStats,
    capacityStats,
    lifecycleStats
  };

  // Dispatch to strategy based on prefix
  if (code.startsWith('REV-')) {
    return getRevenueReport(code, context);
  }
  
  if (code.startsWith('AUD-')) {
    return getAudienceReport(code, context);
  }

  if (code.startsWith('OPS-')) {
    return getOperationsReport(code, context);
  }

  if (code.startsWith('STR-')) {
    return getStrategyReport(code, context);
  }

  throw new Error(`Report code ${code} not implemented.`);
};
