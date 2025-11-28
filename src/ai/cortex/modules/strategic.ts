import { TrainingRow, CortexPattern } from "../types";

// [25] Target Risk Probability
export const learnTargetRisk = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "STR_25_RISK",
    pattern_data: { miss_probability: 0.3 },
    sample_size: data.length,
    confidence_score: 0.6,
  };
};

// [26] Dynamic Target Adjustment
export const learnDynamicTarget = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "STR_26_ADJUST",
    pattern_data: { recommended_adjustment: 0.95 },
    sample_size: data.length,
    confidence_score: 0.7,
  };
};

// [27] The "Ideal" Curve
export const learnIdealCurve = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "STR_27_IDEAL",
    pattern_data: { p1: 0.2, p2: 0.5, p3: 0.9 }, // Milestones
    sample_size: data.length,
    confidence_score: 0.8,
  };
};

// [28] Anomaly Detection
export const learnAnomalies = (data: TrainingRow[]): CortexPattern => {
  const avg = data.reduce((a, b) => a + b.sold_gross_value, 0) / data.length;
  const outliers = data.filter((d) => d.sold_gross_value > avg * 3).length;

  return {
    scope: "GLOBAL",
    pattern_code: "STR_28_ANOMALY",
    pattern_data: { outlier_count: outliers },
    sample_size: data.length,
    confidence_score: 0.9,
  };
};

// [29] Forecast Confidence
export const learnConfidence = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "STR_29_CONFIDENCE",
    pattern_data: { system_confidence: data.length > 1000 ? 0.9 : 0.6 },
    sample_size: data.length,
    confidence_score: 0.99,
  };
};

// [30] The "Golden Ratio"
export const learnGoldenRatio = (data: TrainingRow[]): CortexPattern => {
  return {
    scope: "GLOBAL",
    pattern_code: "STR_30_GOLDEN",
    pattern_data: { ideal_sold_at_t30: 0.45 },
    sample_size: data.length,
    confidence_score: 0.7,
  };
};
