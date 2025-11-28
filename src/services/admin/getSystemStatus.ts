import { supabase } from '../../supabaseClient/client';

export interface SystemStatus {
  isConnected: boolean;
  recordCount: number;
  latencyMs: number;
  lastChecked: Date;
}

export const getSystemStatus = async (): Promise<SystemStatus> => {
  const start = performance.now();
  
  try {
    // We use { count: 'exact', head: true } to get the number of rows 
    // without fetching the actual data, which is very fast and efficient.
    const { count, error } = await supabase
      .from('sales')
      .select('*', { count: 'exact', head: true });

    const end = performance.now();

    if (error) throw error;

    return {
      isConnected: true,
      recordCount: count || 0,
      latencyMs: Math.round(end - start),
      lastChecked: new Date()
    };
  } catch (error) {
    console.error("System status check failed:", error);
    return {
      isConnected: false,
      recordCount: 0,
      latencyMs: 0,
      lastChecked: new Date()
    };
  }
};