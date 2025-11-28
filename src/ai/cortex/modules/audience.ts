import { TrainingRow, CortexPattern } from "../types";

// [19] Solo Traveller Index
export const learnSoloIndex = (data: TrainingRow[]): CortexPattern => {
  const solo = data.filter((r) => r.sold_tickets === 1).length;
  return {
    scope: "GLOBAL",
    pattern_code: "AUD_19_SOLO",
    pattern_data: { solo_pct: solo / data.length },
    sample_size: data.length,
    confidence_score: 0.8,
  };
};

// [20] Group Booking Trigger
export const learnGroupTrigger = (data: TrainingRow[]): CortexPattern => {
  const groups = data.filter((r) => r.sold_tickets >= 6);
  const avgLead =
    groups.reduce((a, b) => a + b.lead_time_days, 0) / (groups.length || 1);

  return {
    scope: "GLOBAL",
    pattern_code: "AUD_20_GROUP",
    pattern_data: { group_avg_lead_time: Math.round(avgLead) },
    sample_size: groups.length,
    confidence_score: 0.7,
  };
};

// [21] Orphan Seat Alert
export const learnOrphanSeats = (data: TrainingRow[]): CortexPattern => {
  // Needs spatial data, simplified here based on singles
  return {
    scope: "GLOBAL",
    pattern_code: "AUD_21_ORPHAN",
    pattern_data: { fragmentation_risk: "MEDIUM" },
    sample_size: data.length,
    confidence_score: 0.3,
  };
};

// [22] Capacity Threshold
export const learnCapacityThreshold = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "AUD_22_TIPPING",
    pattern_data: { social_proof_occupancy: 0.65 },
    sample_size: data.length,
    confidence_score: 0.6,
  };
};

// [23] Lead Time Drift
export const learnLeadTimeDrift = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "AUD_23_DRIFT",
    pattern_data: { drift_days_yoy: -2 }, // Mock: booking 2 days later than last year
    sample_size: data.length,
    confidence_score: 0.5,
  };
};

// [24] Return Rate Proxy
export const learnReturnRate = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "AUD_24_LOYALTY",
    pattern_data: { est_repeat_rate: 0.15 },
    sample_size: data.length,
    confidence_score: 0.4,
  };
};
