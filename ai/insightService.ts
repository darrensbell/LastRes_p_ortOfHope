import { GoogleGenAI } from "@google/genai";
import { EventSummary, SalesVelocityMetric } from "../src/types";
import { TokenContextManager } from "./contextManager";

const getApiKey = (): string | undefined => {
  // Rely on the window.process shim provided in index.html for the preview environment
  if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  return undefined;
};

export const generateSmartInsight = async (
  totalRevenue: number,
  velocity: SalesVelocityMetric,
  topEvents: EventSummary[]
): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) return "AI Insights unavailable: API Key missing.";

    const ai = new GoogleGenAI({ apiKey });
    
    // ENG-005: Compress context using TokenContextManager
    const denseEvents = TokenContextManager.compressEventSummaries(topEvents, 3);
    const denseVelocity = TokenContextManager.compressVelocity(velocity);
    
    const prompt = `
      Analyze this theatre performance data:
      - Period Revenue: £${Math.round(totalRevenue)}
      - ${denseVelocity}
      - Top Events: ${denseEvents}
      
      Write a SINGLE, concise sentence (max 25 words) summarizing performance status. 
      Identify if we are ahead or behind pace and the main driver. 
      No markdown. No pleasantries.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: TokenContextManager.truncate(prompt), // Ensure safe length
    });

    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate AI insights at this moment.";
  }
};

export const generatePdfSummary = async (
  eventName: string,
  totalRev: number,
  yesterdayRev: number,
  occupancy: number
): Promise<string> => {
   try {
    const apiKey = getApiKey();
    if (!apiKey) return "AI Summary unavailable (No Key).";

    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      Executive Summary for "${eventName}".
      - Total Gross: £${totalRev}
      - Yesterday Gross: £${yesterdayRev}
      - Run Occupancy: ${occupancy}%
      
      Write a 3-sentence narrative.
      1. Financial standing.
      2. Recent momentum.
      3. Inventory risk/opportunity.
      
      Professional, factual tone. No markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: TokenContextManager.truncate(prompt),
    });

    return response.text.trim();
  } catch (error) {
    console.error("Gemini PDF Error:", error);
    return "AI Executive Summary could not be generated at this time.";
  }
};

export const generateDeepAnalysis = async (
  userQuery: string,
  contextData: { 
    summaries: EventSummary[], 
    velocity?: SalesVelocityMetric 
  }
): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) return "AI Analysis unavailable (No Key).";

    const ai = new GoogleGenAI({ apiKey });

    // Prepare dense context
    const eventContext = TokenContextManager.compressEventSummaries(contextData.summaries, 10);
    const velocityContext = contextData.velocity ? TokenContextManager.compressVelocity(contextData.velocity) : 'N/A';

    const prompt = `
      You are a Senior Theatre Data Analyst.
      
      DATA CONTEXT:
      - Events Overview: ${eventContext}
      - Sales Velocity: ${velocityContext}

      USER QUERY: "${userQuery}"

      INSTRUCTIONS:
      1. Analyze the provided data deeply to answer the user's query.
      2. If the data is insufficient, state clearly what is known and what is missing.
      3. Provide strategic recommendations if relevant.
      4. Use Markdown for formatting (bullet points, bold text).
      5. Keep the tone professional, insightful, and direct.
    `;

    // Using gemini-3-pro-preview with max thinking budget as requested
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingBudget: 32768
        }
      }
    });

    return response.text.trim();
  } catch (error) {
    console.error("Gemini Deep Analysis Error:", error);
    return "I encountered an error while analyzing the data. Please try again.";
  }
};