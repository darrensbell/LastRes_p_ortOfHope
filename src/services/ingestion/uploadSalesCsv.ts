import Papa from "papaparse";
import { validateAndTransform } from "./helpers/rowProcessor";
import {
  checkMissingDefinitions,
  batchUpsert,
  logImport,
} from "./helpers/database";

export interface MissingShowDefinition {
  event_name: string;
  show_time: string;
}

export interface IngestionResult {
  success: boolean;
  message: string;
  details?: {
    totalRows: number;
    inserted: number;
    skipped: number;
    errors: string[];
    sampleId?: string;
  };
  missingDefinitions?: MissingShowDefinition[];
}

export const uploadSalesCsv = async (file: File): Promise<IngestionResult> => {
  const rawContent = await file.text();

  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim(),
      complete: async (results) => {
        try {
          // 1. Validate and Transform
          const { transformedData, errors, csvShowConfigs } =
            await validateAndTransform(
              results.data as any[],
              results.meta.fields || [],
            );

          if (errors.length > 0) {
            const displayErrors = errors.slice(0, 10);
            if (errors.length > 10)
              displayErrors.push(`...and ${errors.length - 10} more errors.`);
            throw new Error(
              `Validation Failed. No records imported.\n${displayErrors.join("\n")}`,
            );
          }

          // 2. Check for Gaps
          const missingDefinitions =
            await checkMissingDefinitions(csvShowConfigs);

          // 3. Upsert to DB
          const totalProcessed = await batchUpsert(transformedData);

          // 4. Log
          await logImport(file.name, totalProcessed, file.size, rawContent);

          resolve({
            success: true,
            message: `Processed ${totalProcessed} records.`,
            details: {
              totalRows: results.data.length,
              inserted: totalProcessed,
              skipped: 0,
              errors: [],
              sampleId: transformedData[0]?.sales_id,
            },
            missingDefinitions,
          });
        } catch (err: any) {
          console.error("Ingestion Error:", err);
          reject(err);
        }
      },
      error: (err) => {
        reject(new Error(`CSV Parsing Error: ${err.message}`));
      },
    });
  });
};
