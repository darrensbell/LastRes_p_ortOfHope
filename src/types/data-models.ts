
// Matches 'event_summary' VIEW
export interface EventSummary {
  event_name: string | null;
  total_tickets_sold: number | null;
  total_comp_tickets: number | null;
  total_gross_value: number | null;
  average_ticket_price: number | null;
}

// Matches 'last_7_days_sales' VIEW
export interface Last7DaysSales {
  id: number | null;
  transaction_date: string | null; // date string
  sold_tickets: number | null;
  sold_gross_value: number | null;
  event_name: string | null;
  show_time: string | null;
  transaction_completed_date_time?: string | null;
}

// Matches 'subtotal_by_date_event' VIEW
export interface SubtotalByDateEvent {
  transaction_date: string | null;
  event_name: string | null;
  total_gross_value: number | null;
  total_tickets_sold: number | null;
}

// Matches 'shows' Table
export interface ShowDefinition {
  id?: number;
  show_id: string; // UUID Primary Key
  event_name: string;
  show_time: string;
  venue_name: string;
  venue_total_capacity: number;
  ticket_qty_available: number;
  revenue_target?: number;
  ticket_target?: number;
  is_favorite?: boolean;
  is_archived?: boolean;
  last_archive_prompt?: string;
  on_sale_date?: string; // ISO Date String (YYYY-MM-DD)
}

export interface MissingShowDefinition {
  event_name: string;
  show_time: string;
}

// Matches 'show_metadata' Table
export interface ShowMetadata {
  event_name: string;
  genre: 'Musical' | 'Play' | 'Comedy' | 'Concert' | 'Family' | 'Other';
  scale: 'Blockbuster' | 'Standard' | 'Fringe';
  rating: number;
}

// Matches 'view_historical_benchmarks'
export interface HistoricalBenchmark {
  event_name: string;
  genre: string | null;
  scale: string | null;
  pct_sold_t60: number;
  pct_sold_t30: number;
}

// Matches 'ai_forecast_cache' Table
export interface AiForecastCacheEntry {
  event_name: string;
  revenue_target: number;
  forecast_json: {
    forecasts: any[];
    reasoning: string;
  };
  created_at: string;
}

export interface ImportLog {
  id: number;
  file_name: string;
  row_count: number;
  status: string;
  imported_at: string;
}

// --- NEW VIEW INTERFACES ---

export interface ViewPriceBandSummary {
  price_band_name: string;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewChannelSummary {
  channel_name: string;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewHourlySales {
  hour_of_day: number;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewDailySalesStats {
  transaction_date: string;
  daily_tickets: number;
  daily_revenue: number;
}

export interface ViewLeadTimeStats {
  days_in_advance: number;
  ticket_count: number;
}

export interface ViewBasketSizeStats {
  size_bucket: string;
  basket_count: number;
}

export interface ViewDayOfWeekStats {
  day_index: number;
  day_name: string;
  total_revenue: number;
  total_tickets: number;
}

export interface ViewShowTimeStats {
  show_time: string;
  total_revenue: number;
  total_tickets: number;
}

export interface ViewEventCapacityStats {
  event_name: string;
  total_event_capacity: number;
  total_performances: number;
}

export interface ViewLifecyclePerformance {
  event_name: string;
  lifecycle_phase: string;
  total_revenue: number;
  total_tickets: number;
}

// --- USER PREFERENCES ---
export interface UserPreference {
  preference_key: string;
  config: any;
  updated_at: string;
}

export interface WidgetConfig {
  id: string;
  visible: boolean;
}