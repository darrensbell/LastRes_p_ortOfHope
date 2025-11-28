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
}

// Matches 'subtotal_by_date_event' VIEW
export interface SubtotalByDateEvent {
  transaction_date: string | null;
  event_name: string | null;
  total_gross_value: number | null;
  total_tickets_sold: number | null;
}

export interface DashboardData {
  summary: EventSummary[];
  recentSales: Last7DaysSales[];
  trends: SubtotalByDateEvent[];
}

export enum FetchState {
  IDLE = "IDLE",
  LOADING = "LOADING",
  SUCCESS = "SUCCESS",
  ERROR = "ERROR",
}
