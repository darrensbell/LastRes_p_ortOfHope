
export interface ForecastPoint {
  date: string;
  actual_daily: number | null; // Revenue £
  expert_daily: number | null; // Deprecated, maps to target_daily
  original_daily?: number | null; // The static "Day 1" budget plan
  target_daily: number | null; // Revenue £ - The curve required to hit 100% target
  ai_daily: number | null; // Revenue £ - The predicted reality
  cumulative_actual: number | null;
  cumulative_expert: number | null;
  cumulative_target: number | null;
  cumulative_ai: number | null;
  note?: string; // e.g., "Pay Day", "Seasonality Drop"
}

export interface ForecastingScenario {
  eventName: string;
  onSaleDate: string;
  firstPerfDate: string;
  totalCapacity: number;
  totalRevenueTarget: number;
  currentSold: number;
  currentRevenue: number;
  forecasts: ForecastPoint[];
  expertConfidence: number;
  aiConfidence: number;
  aiReasoning: string;
}

export interface DateSalesMetric {
  date: string;
  tickets: number;
  revenue: number;
}
