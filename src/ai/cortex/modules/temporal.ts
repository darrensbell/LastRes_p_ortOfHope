import { TrainingRow, CortexPattern } from "../types";

// [01] The Friday Factor: Learns revenue multiplier for Fridays
export const learnFridayFactor = (data: TrainingRow[]): CortexPattern => {
  const dowStats: Record<string, { rev: number; count: number }> = {};

  data.forEach((row) => {
    const day = row.transaction_dow?.toUpperCase() || "UNKNOWN";
    if (!dowStats[day]) dowStats[day] = { rev: 0, count: 0 };
    dowStats[day].rev += row.sold_gross_value;
    dowStats[day].count += 1;
  });

  const avgDaily =
    Object.values(dowStats).reduce((a, b) => a + b.rev, 0) /
    Math.max(1, data.length);
  const fridayRev = dowStats["FRIDAY"]?.rev || 0;

  // Normalize based on dataset size
  const fridayMultiplier =
    avgDaily > 0
      ? fridayRev / (data.length / 7) / ((avgDaily * 7) / data.length)
      : 1;

  return {
    scope: "GLOBAL",
    pattern_code: "TEMP_01_FRIDAY",
    pattern_data: { multiplier: fridayMultiplier, raw_friday_rev: fridayRev },
    sample_size: data.length,
    confidence_score: data.length > 100 ? 0.9 : 0.5,
  };
};

// [02] Matinee Decay: Compares Matinee trends over time
export const learnMatineeDecay = (data: TrainingRow[]): CortexPattern => {
  const matinees = data.filter((r) => r.show_time === "Matinee");
  const evenings = data.filter((r) => r.show_time === "Evening");

  const avgMat =
    matinees.length > 0
      ? matinees.reduce((a, b) => a + b.sold_gross_value, 0) / matinees.length
      : 0;
  const avgEve =
    evenings.length > 0
      ? evenings.reduce((a, b) => a + b.sold_gross_value, 0) / evenings.length
      : 0;

  return {
    scope: "GLOBAL",
    pattern_code: "TEMP_02_MATINEE",
    pattern_data: { decay_rate: avgEve > 0 ? 1 - avgMat / avgEve : 0 },
    sample_size: matinees.length,
    confidence_score: matinees.length > 50 ? 0.8 : 0.4,
  };
};

// [03] Launch Pulse: % sold in first 72 hours (proxy using lead time > 60 days as 'Launch' for now)
export const learnLaunchPulse = (data: TrainingRow[]): CortexPattern => {
  const totalRev = data.reduce((a, b) => a + b.sold_gross_value, 0);
  const launchRev = data
    .filter((r) => r.lead_time_days > 60)
    .reduce((a, b) => a + b.sold_gross_value, 0);

  return {
    scope: "GLOBAL",
    pattern_code: "TEMP_03_LAUNCH",
    pattern_data: { launch_share_pct: totalRev > 0 ? launchRev / totalRev : 0 },
    sample_size: data.length,
    confidence_score: 0.8,
  };
};

// [04] The 48-Hour Cliff
export const learn48HourCliff = (data: TrainingRow[]): CortexPattern => {
  const totalRev = data.reduce((a, b) => a + b.sold_gross_value, 0);
  const lateRev = data
    .filter((r) => r.lead_time_days <= 2)
    .reduce((a, b) => a + b.sold_gross_value, 0);

  return {
    scope: "GLOBAL",
    pattern_code: "TEMP_04_LATE",
    pattern_data: { late_sales_ratio: totalRev > 0 ? lateRev / totalRev : 0 },
    sample_size: data.length,
    confidence_score: 0.85,
  };
};

// [05] Seasonality Index
export const learnSeasonality = (data: TrainingRow[]): CortexPattern => {
  const monthly: Record<number, number> = {};
  data.forEach((r) => {
    const month = new Date(r.transaction_date).getMonth();
    monthly[month] = (monthly[month] || 0) + r.sold_gross_value;
  });

  return {
    scope: "GLOBAL",
    pattern_code: "TEMP_05_SEASON",
    pattern_data: monthly,
    sample_size: data.length,
    confidence_score: 0.6,
  };
};

// [06] Show Time Preference
export const learnShowTimePref = (data: TrainingRow[]): CortexPattern => {
  const counts: Record<string, number> = {};
  data.forEach((r) => {
    counts[r.show_time] = (counts[r.show_time] || 0) + 1;
  });

  // Find max
  let pref = "Evening";
  let max = 0;
  Object.entries(counts).forEach(([k, v]) => {
    if (v > max) {
      max = v;
      pref = k;
    }
  });

  return {
    scope: "GLOBAL",
    pattern_code: "TEMP_06_TIME_PREF",
    pattern_data: { preferred_start: pref, distribution: counts },
    sample_size: data.length,
    confidence_score: 0.5,
  };
};
