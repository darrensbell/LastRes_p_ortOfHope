
import { 
  ViewChannelSummary, 
  ViewHourlySales, 
  ViewPriceBandSummary, 
  ViewLeadTimeStats,
  ViewDayOfWeekStats,
  ViewShowTimeStats,
  ViewBasketSizeStats,
  ViewDailySalesStats,
  ViewEventCapacityStats,
  ViewLifecyclePerformance
} from "../../types";

export interface ReportPayload {
  code: string;
  metricMain: string;
  metricLabel: string;
  summary: string;
  chartData: any[];
  chartType: 'BAR' | 'LINE' | 'PIE' | 'SCATTER' | 'HEATMAP' | 'TABLE';
  columns?: string[]; // For Table type
}

export interface AnalyticsData {
  // Removed raw sales to enforce efficient view usage
  summaries: any[];
  
  // New Optimized Views
  priceBands: ViewPriceBandSummary[];
  channels: ViewChannelSummary[];
  hourlyStats: ViewHourlySales[];
  leadTimeStats: ViewLeadTimeStats[];
  dowStats: ViewDayOfWeekStats[];
  showTimeStats: ViewShowTimeStats[];
  basketStats: ViewBasketSizeStats[];
  dailyStats: ViewDailySalesStats[];
  capacityStats: ViewEventCapacityStats[];
  lifecycleStats: ViewLifecyclePerformance[];
}
