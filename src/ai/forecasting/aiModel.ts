
import { GoogleGenAI, Type } from "@google/genai";
import { ForecastPoint, DateSalesMetric } from './types';
import { TokenContextManager } from '../contextManager';
import { LifecycleBucket } from '../../services/analytics/lifecycle';

// Compressed Rules for efficiency
const RULES_SUMMARY = `
RULES:
1. 30% sales in first 48h.
2. On-sale peak drops to T-60.
3. Rise from T-60 to T-30 (Peak).
4. Drop slowly from T-30 to Show.
5. Tue/Thu high, Sun/Mon low.
6. Pay day (last Fri) spike.
7. Seasonal: July/Aug/Dec bad. Sept/Oct/Spring good.
8. Struggle if <50% sold by day 45.
`;

interface BenchmarkContext {
  genre: string;
  avgT60: number; // 0-1
  avgT30: number; // 0-1
  similarShowsCount: number;
}

export const generateAiForecast = async (
  eventName: string,
  revenueTarget: number,
  expertForecast: ForecastPoint[],
  actualHistory: DateSalesMetric[],
  apiKey: string,
  globalBenchmark?: { avgDailyRevenue: number },
  historicalBenchmark?: BenchmarkContext,
  lifecycleBuckets?: LifecycleBucket[]
): Promise<{ forecasts: ForecastPoint[], reasoning: string }> => {
  const ai = new GoogleGenAI({ apiKey });

  // --- 1. CALCULATE REMAINING ---
  const totalRevenue = actualHistory.reduce((acc, cur) => acc + cur.revenue, 0);
  const remainingToTarget = Math.max(0, revenueTarget - totalRevenue);
  
  // Identify Future Points
  const futurePoints = expertForecast.filter(p => p.actual_daily === null);
  
  if (futurePoints.length === 0) {
      return { forecasts: expertForecast, reasoning: "Run complete." };
  }

  // --- 2. CONTEXT COMPRESSION (EFFICIENCY) ---
  const sortedHistory = [...actualHistory].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 30);
  
  let historyContext = "HISTORY SUMMARY:\n";
  let weeklySum = 0;
  let currentWeekStart = "";
  
  sortedHistory.forEach(d => {
      const date = new Date(d.date);
      if (date < cutoffDate) {
          weeklySum += d.revenue;
          if (!currentWeekStart) currentWeekStart = d.date;
          if (date.getDay() === 0) {
             historyContext += `Week of ${currentWeekStart}: £${Math.round(weeklySum)}\n`;
             weeklySum = 0;
             currentWeekStart = "";
          }
      } else {
          historyContext += `${d.date}: £${Math.round(d.revenue)}\n`;
      }
  });
  if (weeklySum > 0) historyContext += `Prev Weeks: £${Math.round(weeklySum)}\n`;

  // --- LIFECYCLE CONTEXT ---
  const lifecycleStr = lifecycleBuckets 
    ? `SALES CURVE PHASE PERFORMANCE:\n${TokenContextManager.compressLifecycle(lifecycleBuckets)}`
    : "";

  const expertBaselineStr = futurePoints
    .filter((_, i) => i % 7 === 0 || i === 0 || i === futurePoints.length - 1)
    .map(d => `${d.date}: £${d.target_daily} (${d.note || ''})`)
    .join('\n');

  // --- 3. HISTORICAL CONTEXT INJECTION ---
  let benchmarkStr = "No historical genre data available.";
  if (historicalBenchmark) {
    benchmarkStr = `
      HISTORICAL BENCHMARK (${historicalBenchmark.genre}, ${historicalBenchmark.similarShowsCount} similar shows):
      - Average Sold at T-60 Days: ${Math.round(historicalBenchmark.avgT60 * 100)}%
      - Average Sold at T-30 Days: ${Math.round(historicalBenchmark.avgT30 * 100)}%
      
      COMPARE current progress against this. If current is higher, forecast an earlier sellout.
    `;
  }

  const prompt = `
    ROLE: Theatre Sales Forecaster.
    GOAL: Distribute remaining £${remainingToTarget} across dates starting TOMORROW.
    
    CONTEXT:
    Event: "${eventName}"
    Total Target: £${revenueTarget}
    Banked: £${totalRevenue}
    REMAINING: £${remainingToTarget}
    
    ${lifecycleStr}

    ${RULES_SUMMARY}
    
    ${benchmarkStr}
    
    ${historyContext}
    
    Expert Baseline Pattern (Sampled):
    ${expertBaselineStr}
    
    TASK:
    Return JSON with daily revenue predictions for the remaining dates.
    - Start exactly from the first future date.
    - Smooth the curve.
    - Adjust based on the Lifecycle Phase Performance (e.g. if Launch Week was low, expect lower curve).
    - Sum must approx £${remainingToTarget}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: TokenContextManager.truncate(prompt),
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reasoning: { type: Type.STRING },
            predictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  revenue: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    let result;
    try {
        result = JSON.parse(response.text?.trim() || "{}");
    } catch (e) { throw new Error("JSON Parse Failed"); }

    // --- NORMALIZATION ---
    const aiMap = new Map<string, number>();
    let rawAiSum = 0;
    if (result.predictions) {
        result.predictions.forEach((p: any) => {
            aiMap.set(p.date, Number(p.revenue));
            rawAiSum += Number(p.revenue);
        });
    }

    const scaleFactor = (rawAiSum > 0 && remainingToTarget > 0) ? (remainingToTarget / rawAiSum) : 1.0;
    let cumulativeAi = totalRevenue;

    const mergedForecast = expertForecast.map(point => {
      if (point.actual_daily !== null) {
          return { ...point, ai_daily: null, cumulative_ai: null };
      }

      let val = 0;
      if (aiMap.has(point.date)) {
          val = (aiMap.get(point.date) || 0) * scaleFactor;
      } else {
          val = point.target_daily || 0;
      }
      
      cumulativeAi += val;

      return {
        ...point,
        ai_daily: Math.round(val),
        cumulative_ai: Math.round(cumulativeAi)
      };
    });

    return {
      forecasts: mergedForecast,
      reasoning: result.reasoning
    };

  } catch (error: any) {
    console.error("AI Forecast Error:", error);
    let cum = totalRevenue;
    return {
      forecasts: expertForecast.map(p => {
          if (p.actual_daily !== null) return { ...p, ai_daily: null };
          cum += (p.target_daily || 0);
          return { ...p, ai_daily: p.target_daily, cumulative_ai: cum };
      }),
      reasoning: "AI unavailable. Using standard expert curve."
    };
  }
};
