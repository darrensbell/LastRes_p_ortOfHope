import { supabase } from "../../supabaseClient/client";
import { WidgetConfig } from "../../types";

const PREF_KEY = "dashboard_layout_v1";

export const getDashboardLayout = async (): Promise<WidgetConfig[] | null> => {
  const { data, error } = await supabase
    .from("user_preferences")
    .select("config")
    .eq("preference_key", PREF_KEY)
    .maybeSingle();

  if (error) {
    console.error("Failed to load layout preferences:", error);
    return null;
  }

  if (data && data.config) {
    return data.config as WidgetConfig[];
  }

  return null;
};

export const saveDashboardLayout = async (layout: WidgetConfig[]) => {
  const { error } = await supabase.from("user_preferences").upsert(
    {
      preference_key: PREF_KEY,
      config: layout,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "preference_key" },
  );

  if (error) {
    console.error("Failed to save layout preferences:", error);
    throw error;
  }
};
