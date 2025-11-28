
import { DashboardTimeRange } from '../../../types';

// Returns ISO string (YYYY-MM-DD) for date comparison
export const getStartDate = (range: DashboardTimeRange): string | undefined => {
  if (range === 'all') return undefined;
  
  const now = new Date();
  const days = parseInt(range.replace('d', ''));
  now.setDate(now.getDate() - days);
  
  return now.toISOString().split('T')[0];
};

export const getPreviousStartDate = (range: DashboardTimeRange): string | undefined => {
  if (range === 'all') return undefined;
  
  const now = new Date();
  const days = parseInt(range.replace('d', ''));
  now.setDate(now.getDate() - (days * 2));
  
  return now.toISOString().split('T')[0];
};

export const calculateChange = (current: number, previous: number): number => {
  if (previous === 0) return 0;
  const change = ((current - previous) / previous) * 100;
  return Math.round(change);
};
