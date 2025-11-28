import { WidgetConfig } from '../../../types';

export const DEFAULT_LAYOUT: WidgetConfig[] = [
  // Top: AI + Main KPIs (Bento: Full, then 1,1,1,1)
  { id: 'smart_insight', visible: true },
  
  // Row 1: The "Pulse" (Revenue, Tix, Velocity, Nut)
  { id: 'card_revenue', visible: true },
  { id: 'card_tickets', visible: true },
  { id: 'gauge_velocity', visible: true }, 
  { id: 'widget_nut', visible: true }, // New

  // Row 2: Trends + Alerts (2 cols + 1 col + 1 col)
  { id: 'chart_sales_trend', visible: true },
  { id: 'inbox_red_flag', visible: true }, 
  { id: 'widget_heatmap', visible: true }, // New

  // Row 3: Events
  { id: 'chart_top_events', visible: true },
  { id: 'chart_weekly_pacing', visible: true },

  // Hidden by default
  { id: 'card_occupancy', visible: false },
  { id: 'chart_yield_scatter', visible: false },
  { id: 'chart_pareto', visible: false },
  { id: 'chart_channels', visible: false },
  { id: 'chart_price_bands', visible: false },
  { id: 'chart_basket_size', visible: false },
  { id: 'chart_day_of_week', visible: false },
  { id: 'chart_lead_time', visible: false },
  { id: 'chart_hourly', visible: false },
  
  // Tables
  { id: 'table_recent_performance', visible: true },
  { id: 'table_transactions', visible: false },
];