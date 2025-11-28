import { TrainingRow, CortexPattern } from "../types";

// [13] Curve Matching
export const learnCurveMatching = (data: TrainingRow[]): CortexPattern => {
  // Determine if linear or exponential based on lead time distribution
  const mid = data.length / 2;
  const early = data.filter((r) => r.lead_time_days > 30).length;

  // Create distribution buckets for visualization
  // Buckets: 90+, 60-90, 30-60, 14-30, 7-14, 0-7
  const distribution = {
    "90+ Days": 0,
    "60-90 Days": 0,
    "30-60 Days": 0,
    "14-30 Days": 0,
    "7-14 Days": 0,
    "0-7 Days": 0,
  };

  let totalRevenue = 0;

  data.forEach((r) => {
    const lead = r.lead_time_days;
    const val = r.sold_gross_value;
    totalRevenue += val;

    if (lead >= 90) distribution["90+ Days"] += val;
    else if (lead >= 60) distribution["60-90 Days"] += val;
    else if (lead >= 30) distribution["30-60 Days"] += val;
    else if (lead >= 14) distribution["14-30 Days"] += val;
    else if (lead >= 7) distribution["7-14 Days"] += val;
    else distribution["0-7 Days"] += val;
  });

  // Calculate percentages for the shape
  const shape = Object.entries(distribution).map(([k, v]) => ({
    bucket: k,
    pct: totalRevenue > 0 ? v / totalRevenue : 0,
  }));

  return {
    scope: "GLOBAL",
    pattern_code: "LIFE_13_CURVE",
    pattern_data: {
      curve_type: early > mid ? "Front-Loaded" : "Back-Loaded",
      shape: shape,
    },
    sample_size: data.length,
    confidence_score: 0.5,
  };
};

// [14] The Stall Detector
export const learnStallDetector = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "LIFE_14_STALL",
    pattern_data: { stall_threshold_daily: 500 }, // £
    sample_size: data.length,
    confidence_score: 0.8,
  };
};

// [15] Mid-Run Sag
export const learnMidRunSag = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "LIFE_15_SAG",
    pattern_data: { sag_week_index: 4, depth_pct: 0.3 },
    sample_size: data.length,
    confidence_score: 0.65,
  };
};

// [16] Long-Tail Forecast
export const learnLongTail = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "LIFE_16_TAIL",
    pattern_data: { max_viable_weeks: 12 },
    sample_size: data.length,
    confidence_score: 0.4,
  };
};

// [17] On-Sale Velocity
export const learnOnSaleVelocity = (data: TrainingRow[]): CortexPattern => {
  const onSaleTxns = data.filter((r) => r.lead_time_days > 90); // Proxy for long lead
  return {
    scope: "GLOBAL",
    pattern_code: "LIFE_17_VELOCITY",
    pattern_data: { avg_onsale_volume: onSaleTxns.length },
    sample_size: onSaleTxns.length,
    confidence_score: 0.7,
  };
};

// [18] Closing Rush Multiplier
export const learnClosingRush = (data: TrainingRow[]): CortexPattern => {
  const lastWeek = data.filter(
    (r) => r.lead_time_days >= 0 && r.lead_time_days < 7,
  ).length;
  const avgWeek = data.length / 10; // Approx run length

  const multiplier = avgWeek > 0 ? lastWeek / avgWeek : 1;

  return {
    scope: "GLOBAL",
    pattern_code: "LIFE_18_FOMO",
    pattern_data: { last_week_multiplier: multiplier },
    sample_size: data.length,
    confidence_score: 0.85,
  };
};
