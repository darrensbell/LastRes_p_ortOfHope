import { supabase } from '../../supabaseClient/client';
import { ShowDefinition } from '../../types';

export const getAllShows = async (): Promise<ShowDefinition[]> => {
  const { data, error } = await supabase
    .from('shows')
    .select('*');

  if (error) throw error;
  return data as ShowDefinition[];
};

export const getShowsByEvent = async (eventName: string): Promise<ShowDefinition[]> => {
  const { data, error } = await supabase
    .from('shows')
    .select('*')
    .eq('event_name', eventName);

  if (error) throw error;
  return data as ShowDefinition[];
};