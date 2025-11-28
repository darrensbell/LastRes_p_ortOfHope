import { supabase } from "../../supabaseClient/client";
import { TrainingRow, LearningResult, CortexPattern } from "./types";

// Import Categories
import * as Temporal from "./modules/temporal";
import * as Revenue from "./modules/revenue";
import * as Lifecycle from "./modules/lifecycle";
import * as Audience from "./modules/audience";
import * as Strategic from "./modules/strategic";

// Master list of all 30 modules
const MODULES = {
  ...Temporal,
  ...Revenue,
  ...Lifecycle,
  ...Audience,
  ...Strategic,
};

export class CortexEngine {
  // Fetch existing patterns from DB without re-running learning
  static async getSavedPatterns(): Promise<CortexPattern[]> {
    const { data, error } = await supabase
      .from("cortex_patterns")
      .select("*")
      .order("pattern_code", { ascending: true });

    if (error) {
      console.error("Failed to load Cortex patterns:", error);
      return [];
    }
    return data as CortexPattern[];
  }

  // REVISED: Recursive fetching to load ALL data, strictly in chunks of 500
  static async fetchAllTrainingData(
    eventName?: string,
    onProgress?: (count: number) => void,
  ): Promise<TrainingRow[]> {
    let allRows: TrainingRow[] = [];
    let page = 0;
    const BATCH_SIZE = 500; // STRICT BATCH SIZE as requested
    let hasMore = true;

    // Safety brake to prevent browser crash if > 100k rows (configurable)
    const MAX_SAFE_ROWS = 100000;

    while (hasMore) {
      let query = supabase
        .from("view_cortex_training_feed")
        .select("*")
        .range(page * BATCH_SIZE, (page + 1) * BATCH_SIZE - 1);

      if (eventName) {
        query = query.eq("event_name", eventName);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Failed to fetch cortex training feed", error);
        throw error;
      }

      if (data && data.length > 0) {
        allRows = [...allRows, ...(data as TrainingRow[])];

        if (onProgress) onProgress(allRows.length);

        // Yield to main thread to prevent UI freeze during heavy data lifting
        await new Promise((resolve) => setTimeout(resolve, 10));

        if (data.length < BATCH_SIZE || allRows.length >= MAX_SAFE_ROWS) {
          hasMore = false;
        } else {
          page++;
        }
      } else {
        hasMore = false;
      }
    }

    return allRows;
  }

  static async runLearningCycle(
    eventName?: string,
    onProgress?: (msg: string, count?: number) => void,
  ): Promise<LearningResult[]> {
    if (onProgress) onProgress("Initializing Deep-Scan Memory Banks...", 0);

    // 1. Fetch Full Dataset
    const data = await this.fetchAllTrainingData(eventName, (count) => {
      if (onProgress)
        onProgress(`Ingesting Data: ${count.toLocaleString()} rows`, count);
    });

    if (!data || data.length === 0) {
      console.warn("No training data available for Cortex.");
      if (onProgress) onProgress("No data found. Learning aborted.", 0);
      return [];
    }

    if (onProgress)
      onProgress(
        `Processing ${data.length.toLocaleString()} records across 30 neural pathways...`,
        data.length,
      );

    const results: LearningResult[] = [];

    // 2. Iterate through all 30 modules
    // Note: In a real "Big Data" scenario, this aggregation happens in SQL or Python.
    // For this app, we compute client-side which allows instant "Private" learning.
    for (const [funcName, learnFunc] of Object.entries(MODULES)) {
      try {
        const pattern = learnFunc(data);

        // Scope override if event specific
        if (eventName) {
          pattern.scope = `EVENT:${eventName}`;
        }

        // Save to Memory
        const { error } = await supabase.from("cortex_patterns").upsert(
          {
            scope: pattern.scope,
            pattern_code: pattern.pattern_code,
            pattern_data: pattern.pattern_data,
            sample_size: pattern.sample_size,
            confidence_score: pattern.confidence_score,
            last_updated: new Date().toISOString(),
          },
          { onConflict: "scope, pattern_code" },
        );

        if (error) throw error;

        results.push({
          code: pattern.pattern_code,
          success: true,
          message: `Learned from ${pattern.sample_size} records.`,
          pattern,
        });
      } catch (err: any) {
        console.error(`Cortex Module Failed: ${funcName}`, err);
        results.push({
          code: funcName,
          success: false,
          message: err.message,
        });
      }
    }

    if (onProgress)
      onProgress("Memory Updated. Learning Complete.", data.length);
    return results;
  }
}
