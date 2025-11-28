
export interface CortexPattern {
  id?: string;
  scope: string;
  pattern_code: string;
  pattern_data: Record<string, any>;
  sample_size: number;
  confidence_score: number;
  last_updated?: string;
}

export interface TrainingRow {
  sales_id: string;
  event_name: string;
  transaction_date: string;
  transaction_dow: string;
  sold_gross_value: number;
  sold_tickets: number;
  atp: number;
  show_time: string;
  channel_name: string;
  price_band_name: string;
  lead_time_days: number;
  genre?: string;
  scale?: string;
  venue_total_capacity?: number;
}

export interface LearningResult {
  code: string;
  success: boolean;
  message: string;
  pattern?: CortexPattern;
}
