import { supabase } from "../../../supabaseClient/client";
import { MissingShowDefinition } from "../uploadSalesCsv";

export const checkMissingDefinitions = async (
  csvShowConfigs: Set<string>,
): Promise<MissingShowDefinition[]> => {
  try {
    const { data: existingShows } = await supabase
      .from("shows")
      .select("event_name, show_time");
    const registrySet = new Set(
      (existingShows || []).map((s) => `${s.event_name}|${s.show_time}`),
    );
    const missing: MissingShowDefinition[] = [];

    csvShowConfigs.forEach((configStr) => {
      if (!registrySet.has(configStr)) {
        const [evt, time] = configStr.split("|");
        missing.push({ event_name: evt, show_time: time });
      }
    });
    return missing;
  } catch (e) {
    console.warn("Gap check skipped", e);
    return [];
  }
};

export const batchUpsert = async (data: any[]) => {
  const BATCH_SIZE = 200;
  let totalProcessed = 0;

  for (let i = 0; i < data.length; i += BATCH_SIZE) {
    const batch = data.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
      .from("sales")
      .upsert(batch, { onConflict: "sales_id", ignoreDuplicates: true });

    if (error) throw new Error(`Database Upsert Failed: ${error.message}`);
    totalProcessed += batch.length;
  }
  return totalProcessed;
};

export const logImport = async (
  fileName: string,
  rowCount: number,
  fileSize: number,
  rawContent: string,
) => {
  await supabase.from("import_logs").insert({
    file_name: fileName,
    row_count: rowCount,
    status: "SUCCESS",
    raw_content: rawContent,
    file_size_bytes: fileSize,
  });
};
