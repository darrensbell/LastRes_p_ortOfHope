import { supabase } from "../../supabaseClient/client";
import { ImportLog } from "../../types";

export const getImportLogs = async (
  limit: number = 3,
): Promise<ImportLog[]> => {
  const { data, error } = await supabase
    .from("import_logs")
    .select("*")
    .order("imported_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data as ImportLog[];
};

export const updateShowTargets = async (
  eventName: string,
  targets: { revenue?: number; tickets?: number },
) => {
  // Update all shows for this event with the target.
  // In a more granular app, we might target specific shows, but here we set the target per event name across rows.
  // Ideally, targets should be in a separate table, but per instructions we added columns to 'shows'.
  // Since 'shows' defines unique performances, we need to decide if this target is PER SHOW or PER RUN.
  // The UI implies "Budget Target" for the event. We'll store it on all rows or just assume the first row holds truth.
  // Best approach: Update all rows for that event_name to keep consistency.

  const updates: any = {};
  if (targets.revenue !== undefined) updates.revenue_target = targets.revenue;
  if (targets.tickets !== undefined) updates.ticket_target = targets.tickets;

  const { error } = await supabase
    .from("shows")
    .update(updates)
    .eq("event_name", eventName);

  if (error) throw error;
};

export const toggleEventFavorite = async (
  eventName: string,
  isFavorite: boolean,
) => {
  const { error } = await supabase
    .from("shows")
    .update({ is_favorite: isFavorite })
    .eq("event_name", eventName);

  if (error) throw error;
};
