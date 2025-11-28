
import { supabase } from '../../supabaseClient/client';
import { 
  EventSummary, 
  ViewPriceBandSummary, 
  ViewChannelSummary, 
  ViewHourlySales,
  ViewLeadTimeStats,
  ViewDayOfWeekStats,
  ViewShowTimeStats,
  ViewBasketSizeStats,
  ViewDailySalesStats,
  ViewEventCapacityStats,
  ViewLifecyclePerformance
} from '../../types';

export const fetchSummaries = async () => {
  const { data, error } = await supabase.from('event_summary').select('*');
  if (error) throw error;
  return data as EventSummary[];
};

// --- New Optimized Fetchers ---

export const fetchPriceBandSummary = async () => {
  const { data, error } = await supabase
    .from('view_price_band_summary')
    .select('*');
  
  if (error) return [];
  return data as ViewPriceBandSummary[];
};

export const fetchChannelSummary = async () => {
  const { data, error } = await supabase
    .from('view_channel_summary')
    .select('*');
  
  if (error) return [];
  return data as ViewChannelSummary[];
};

export const fetchHourlySales = async () => {
  const { data, error } = await supabase
    .from('view_hourly_sales')
    .select('*');

  if (error) return [];
  return data as ViewHourlySales[];
};

export const fetchLeadTimeStats = async () => {
  const { data, error } = await supabase
    .from('view_lead_time_stats')
    .select('*');
  if (error) return [];
  return data as ViewLeadTimeStats[];
};

export const fetchDayOfWeekStats = async () => {
  const { data, error } = await supabase
    .from('view_day_of_week_stats')
    .select('*');
  if (error) return [];
  return data as ViewDayOfWeekStats[];
};

export const fetchShowTimeStats = async () => {
  const { data, error } = await supabase
    .from('view_show_time_stats')
    .select('*');
  if (error) return [];
  return data as ViewShowTimeStats[];
};

export const fetchBasketSizeStats = async () => {
  const { data, error } = await supabase
    .from('view_basket_size_stats')
    .select('*');
  if (error) return [];
  return data as ViewBasketSizeStats[];
};

export const fetchDailySalesStats = async () => {
  const { data, error } = await supabase
    .from('view_daily_sales_stats')
    .select('*')
    .order('transaction_date', { ascending: false });
  if (error) return [];
  return data as ViewDailySalesStats[];
};

export const fetchEventCapacityStats = async () => {
  const { data, error } = await supabase
    .from('view_event_capacity_stats')
    .select('*');
  if (error) return [];
  return data as ViewEventCapacityStats[];
};

export const fetchLifecycleStats = async () => {
  const { data, error } = await supabase
    .from('view_lifecycle_performance')
    .select('*');
  if (error) return [];
  return data as ViewLifecyclePerformance[];
};
