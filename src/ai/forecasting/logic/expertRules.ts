
import { DateSalesMetric } from '../types';

interface RuleState {
  isStruggling: boolean;
  isWestEndUnderperforming: boolean;
  hasCheckedWeek5: boolean;
}

export const calculateDailyWeight = (
  currentDate: Date,
  onSaleDate: Date,
  firstPerfDate: Date,
  history: DateSalesMetric[],
  revenueTarget: number,
  state: RuleState
): { weight: number; note: string; newState: RuleState } => {
  const dateStr = currentDate.toISOString().split('T')[0];
  
  // Time Deltas
  const daysSinceOnSale = (currentDate.getTime() - onSaleDate.getTime()) / (1000 * 3600 * 24);
  const daysUntilPerf = (firstPerfDate.getTime() - currentDate.getTime()) / (1000 * 3600 * 24);
  
  let note = "";
  let rawWeight = 1.0; 
  let { isStruggling, isWestEndUnderperforming, hasCheckedWeek5 } = state;

  // --- RULE 1: ONSALE SPIKE (Extreme High) ---
  if (daysSinceOnSale < 2) {
     rawWeight = 100; 
     note = "On-Sale Spike";
  } 
  // --- RULE: ONSALE DECAY (High to Low) ---
  else if (daysSinceOnSale < 14) {
     // Decays rapidly from day 2 to 14
     rawWeight = 20 - daysSinceOnSale; 
  }
  // --- NEW RULE: THE TROUGH (Decay/Flat until T-60) ---
  else if (daysUntilPerf > 60) {
     rawWeight = 1.5; // Low baseline
  }
  // --- NEW RULE: THE RISE (T-60 to T-30) ---
  else if (daysUntilPerf <= 60 && daysUntilPerf > 30) {
     // Linear Ramp Up
     const progress = (60 - daysUntilPerf) / 30; // 0 to 1
     rawWeight = 2 + (10 * progress); 
     note = "The Rise (T-60 to T-30)";
  }
  // --- NEW RULE: THE PEAK (Around T-30) ---
  else if (daysUntilPerf <= 30 && daysUntilPerf > 20) {
     rawWeight = 12; 
     note = "Peak Sales Window";
  }
  // --- NEW RULE: THE FINAL DECAY (Dropping slowly until show) ---
  else if (daysUntilPerf <= 20 && daysUntilPerf >= 0) {
     // Decays from 12 down to ~4
     const decayProgress = (20 - daysUntilPerf) / 20; // 0 (start) to 1 (show day)
     rawWeight = 12 - (8 * decayProgress);
     note = "Final Approach Decay";
  }
  // --- RUN OF SHOW ---
  else if (daysUntilPerf < 0) {
     rawWeight = 6; // Steady run rate
  }

  // --- RULE 14: WEEK 5 CHECK ---
  if (daysSinceOnSale >= 35 && !hasCheckedWeek5) {
      const actualsSoFar = history.filter(h => new Date(h.date) <= currentDate)
                                  .reduce((acc, cur) => acc + cur.revenue, 0);
      if ((actualsSoFar / revenueTarget) < 0.40) {
          isWestEndUnderperforming = true;
      }
      hasCheckedWeek5 = true;
  }

  // --- PENALTIES ---
  if (isWestEndUnderperforming) {
      rawWeight *= 0.6; 
      if (!note) note = "Underperformance Drag";
  }

  // --- CALENDAR MULTIPLIERS ---
  const dow = currentDate.getDay(); 
  
  // Tue/Thu Boost
  if (dow === 2 || dow === 4) rawWeight *= 1.3; 
  // Sun/Mon Drag
  else if (dow === 0 || dow === 1) rawWeight *= 0.7; 

  // Pay Day (Last Friday)
  if (dow === 5) { 
     const nextWeek = new Date(currentDate);
     nextWeek.setDate(currentDate.getDate() + 7);
     if (currentDate.getMonth() !== nextWeek.getMonth()) {
        rawWeight *= 1.6; // Smoother multiplier
        if (!note) note = "Pay Day";
     }
  }

  // Seasonality
  const month = currentDate.getMonth(); 
  if (month === 11 && currentDate.getDate() > 12) rawWeight *= 0.3; // Dec collapse
  else if (month === 6 || month === 7) rawWeight *= 0.6; // Summer slump

  return {
    weight: Math.max(0.1, rawWeight),
    note,
    newState: { isStruggling, isWestEndUnderperforming, hasCheckedWeek5 }
  };
};
