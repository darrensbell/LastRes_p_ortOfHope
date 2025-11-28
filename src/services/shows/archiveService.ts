import { supabase } from '../../supabaseClient/client';
import { ShowDefinition } from '../../types';

/**
 * Checks active shows against their last performance date.
 * Returns a list of shows that should be prompted for archiving.
 */
export const getArchivableShows = async (shows: ShowDefinition[]): Promise<ShowDefinition[]> => {
  try {
    // 1. Get closing dates from our helper view
    const { data: closingDates, error } = await supabase
      .from('view_event_closing_dates')
      .select('*');
    
    if (error || !closingDates) {
      console.warn("Could not fetch view_event_closing_dates", error);
      return [];
    }

    const candidates: ShowDefinition[] = [];
    const now = new Date();
    // Reset time to start of day for accurate comparison
    now.setHours(0,0,0,0);

    // Filter to only check active shows
    const activeShows = shows.filter(s => !s.is_archived);

    // Group shows by event_name to avoid asking multiple times for same production
    // (We prompt based on the event_name, but store state on rows)
    const processedEvents = new Set<string>();

    for (const show of activeShows) {
      if (processedEvents.has(show.event_name)) continue;

      const closingEntry = closingDates.find((c: any) => c.event_name === show.event_name);
      
      // If we have a closing date
      if (closingEntry && closingEntry.last_performance_date) {
        const lastPerf = new Date(closingEntry.last_performance_date);
        
        // If the show has passed (yesterday or before)
        if (lastPerf < now) {
          
          // Check if we should remind (Every 3 days)
          let shouldPrompt = false;
          
          if (!show.last_archive_prompt) {
            shouldPrompt = true;
          } else {
            const lastPrompt = new Date(show.last_archive_prompt);
            const diffMs = now.getTime() - lastPrompt.getTime();
            const daysSince = diffMs / (1000 * 60 * 60 * 24);
            if (daysSince >= 3) {
              shouldPrompt = true;
            }
          }

          if (shouldPrompt) {
            candidates.push(show);
            processedEvents.add(show.event_name);
          }
        }
      }
    }
    return candidates;
  } catch (err) {
    console.error("Archive check failed:", err);
    return [];
  }
};

/**
 * Archives all shows matching the event name
 */
export const archiveEvent = async (eventName: string) => {
  const { error } = await supabase
    .from('shows')
    .update({ is_archived: true })
    .eq('event_name', eventName);

  if (error) throw error;
};

/**
 * Snoozes the prompt for 3 days
 */
export const snoozeArchiveEvent = async (eventName: string) => {
  const { error } = await supabase
    .from('shows')
    .update({ last_archive_prompt: new Date().toISOString() })
    .eq('event_name', eventName);

  if (error) throw error;
};

/**
 * Unarchives an event
 */
export const unarchiveEvent = async (eventName: string) => {
  const { error } = await supabase
    .from('shows')
    .update({ is_archived: false, last_archive_prompt: null })
    .eq('event_name', eventName);

  if (error) throw error;
};