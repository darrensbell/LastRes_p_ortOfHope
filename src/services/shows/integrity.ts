
import { supabase } from '../../supabaseClient/client';
import { getAllShows } from './getShows';
import { MissingShowDefinition } from '../../types';

/**
 * Scans the database for "Ghost Shows":
 * Combinations of Event Name + Show Time that exist in the Sales table
 * but are NOT present in the Shows table.
 */
export const findGhostShows = async (): Promise<MissingShowDefinition[]> => {
  try {
    // 1. Get all officially defined shows from the 'shows' table
    const defined = await getAllShows();
    const definedSet = new Set(defined.map(s => `${s.event_name}|${s.show_time}`));

    // 2. Get all unique event/show_time combinations from actual sales data
    // We use 'subtotal_by_event_date_showtime' as a proxy for distinct combinations 
    // because getting distinct on the raw 'sales' table is too heavy.
    // This view is much smaller (1 row per show per date).
    const { data: salesData, error } = await supabase
      .from('subtotal_by_event_date_showtime')
      .select('event_name, show_time');
    
    if (error) {
        console.error("Error fetching ghost candidates:", error);
        return [];
    }

    if (!salesData) return [];

    // 3. Client-side Diff
    // We use a Set to track unique ghosts we've already found to avoid duplicates
    const uniqueGhosts = new Set<string>();
    const missing: MissingShowDefinition[] = [];

    salesData.forEach((row: any) => {
       const key = `${row.event_name}|${row.show_time}`;
       
       // If this combination is NOT in our defined shows...
       if (!definedSet.has(key)) {
          // ...and we haven't already flagged it as a ghost...
          if (!uniqueGhosts.has(key)) {
             uniqueGhosts.add(key);
             missing.push({ 
                 event_name: row.event_name || 'Unknown Event', 
                 show_time: row.show_time || 'Unknown Time'
             });
          }
       }
    });
    
    return missing;
  } catch (e) {
    console.error("Integrity check failed:", e);
    return [];
  }
};
