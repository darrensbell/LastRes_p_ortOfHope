import Papa from "papaparse";
import { generateDeterministicId } from "./hashing";

const parseDateTime = (dateStr: string) => {
  if (!dateStr) return null;
  try {
    const cleanStr = dateStr.trim();
    const parts = cleanStr.split(" ");
    const datePart = parts[0];
    const timePart = parts[1] || "00:00:00";

    let day, month, year;

    if (datePart.includes("/")) {
      const dParts = datePart.split("/");
      if (dParts.length !== 3) return null;
      day = parseInt(dParts[0], 10);
      month = parseInt(dParts[1], 10) - 1;
      year = parseInt(dParts[2], 10);
    } else if (datePart.includes("-")) {
      const dParts = datePart.split("-");
      if (dParts.length !== 3) return null;
      year = parseInt(dParts[0], 10);
      month = parseInt(dParts[1], 10) - 1;
      day = parseInt(dParts[2], 10);
    } else {
      return null;
    }

    const timeParts = timePart.split(":");
    const hour = parseInt(timeParts[0] || "0", 10);
    const minute = parseInt(timeParts[1] || "0", 10);
    const second = parseInt(timeParts[2] || "0", 10);

    const dateObj = new Date(Date.UTC(year, month, day, hour, minute, second));
    if (isNaN(dateObj.getTime())) return null;

    return {
      isoTimestamp: dateObj.toISOString(),
      dateOnly: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      dayOfWeek: [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
      ][dateObj.getUTCDay()],
    };
  } catch (e) {
    return null;
  }
};

export const validateAndTransform = async (rows: any[], fields: string[]) => {
  // 1. Header Check
  const requiredHeaders = [
    "Event Name",
    "Transaction Completed Date Time",
    "Sold Tickets",
    "Sold Gross Value",
  ];
  const missingHeaders = requiredHeaders.filter((h) => !fields.includes(h));

  if (missingHeaders.length > 0) {
    throw new Error(
      `Invalid CSV. Missing columns: ${missingHeaders.join(", ")}`,
    );
  }

  if (rows.length === 0) throw new Error("File is empty.");

  const errors: string[] = [];
  const transformedData: any[] = [];
  const csvShowConfigs = new Set<string>();
  const rowOccurrenceMap = new Map<string, number>();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;

    if (!row["Event Name"]) continue;

    const transDT = parseDateTime(row["Transaction Completed Date Time"]);
    if (!transDT) {
      errors.push(
        `Row ${rowNum}: Invalid Transaction Date '${row["Transaction Completed Date Time"]}'`,
      );
      continue;
    }

    if (
      isNaN(parseFloat(row["Sold Gross Value"])) ||
      isNaN(parseInt(row["Sold Tickets"]))
    ) {
      errors.push(`Row ${rowNum}: Invalid numeric values`);
      continue;
    }

    // Transformation
    const perfDT = parseDateTime(row["Performance Date Time"]);
    const transCompletedAt = parseDateTime(row["Transaction Completed At"]);

    let show_time = "Evening";
    const rawStartTime = row["Performance Start Time"];
    if (rawStartTime) {
      const hour = parseInt(rawStartTime.split(":")[0], 10);
      if (!isNaN(hour)) {
        if (hour >= 13 && hour <= 16) show_time = "Matinee";
        else if (hour > 16 && hour < 24) show_time = "Evening";
        else show_time = "Morning";
      }
    }

    const eventName = row["Event Name"];
    csvShowConfigs.add(`${eventName}|${show_time}`);

    const sold_gross_value = parseFloat(row["Sold Gross Value"] || "0");
    const sold_tickets = parseInt(row["Sold Tickets"] || "0", 10);
    const comp_tickets = parseInt(row["Comp Tickets"] || "0", 10);
    const atp = sold_tickets > 0 ? sold_gross_value / sold_tickets : 0;
    const channel = row["Channel Name"] || null;
    const priceBand = row["Price Band Name"] || null;

    const baseFingerprint = `${eventName}|${transDT.isoTimestamp}|${perfDT?.isoTimestamp || "null"}|${sold_tickets}|${sold_gross_value}|${channel || "null"}|${priceBand || "null"}`;
    const currentCount = rowOccurrenceMap.get(baseFingerprint) || 0;
    rowOccurrenceMap.set(baseFingerprint, currentCount + 1);

    const sales_id = await generateDeterministicId(
      eventName,
      transDT.isoTimestamp,
      perfDT?.isoTimestamp || null,
      sold_tickets,
      sold_gross_value,
      channel,
      priceBand,
      currentCount,
    );

    transformedData.push({
      transaction_completed_date_time: transDT.isoTimestamp,
      event_name: eventName,
      channel_name: channel,
      price_band_name: priceBand,
      performance_date_time: perfDT?.isoTimestamp || null,
      performance_start_time: rawStartTime || null,
      transaction_completed_at: transCompletedAt?.isoTimestamp || null,
      sold_tickets,
      comp_tickets,
      sold_gross_value,
      sales_id,
      transaction_date: transDT.dateOnly,
      performance_date: perfDT?.dateOnly || null,
      show_time,
      atp,
      transaction_dow: transDT.dayOfWeek,
    });
  }

  return { transformedData, errors, csvShowConfigs };
};
