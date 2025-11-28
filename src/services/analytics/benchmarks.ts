import { supabase } from "../../supabaseClient/client";
import { ShowMetadata, HistoricalBenchmark } from "../../types";

export const getShowMetadata = async (
  eventName: string,
): Promise<ShowMetadata | null> => {
  const { data, error } = await supabase
    .from("show_metadata")
    .select("*")
    .eq("event_name", eventName)
    .maybeSingle();

  if (error) console.warn("Error fetching metadata:", error);
  return data as ShowMetadata | null;
};

export const saveShowMetadata = async (metadata: ShowMetadata) => {
  const { error } = await supabase.from("show_metadata").upsert(metadata);

  if (error) throw error;
};

export const getGenreBenchmarks = async (
  genre: string,
  scale: string,
): Promise<HistoricalBenchmark[]> => {
  const { data, error } = await supabase
    .from("view_historical_benchmarks")
    .select("*")
    .eq("genre", genre)
    .eq("scale", scale);

  if (error) {
    console.warn("Error fetching benchmarks:", error);
    return [];
  }
  return data as HistoricalBenchmark[];
};
