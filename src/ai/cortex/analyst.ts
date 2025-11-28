import { GoogleGenerativeAI } from "@google/generative-ai";
import { CortexPattern } from "./types";
import { TokenContextManager } from "../contextManager";

const getApiKey = (): string | undefined => {
  if (typeof process !== "undefined" && process.env && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  return undefined;
};

export const generateCortexReport = async (
  patterns: CortexPattern[],
): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey)
      return "## Error\nAI capabilities unavailable. API Key missing.";

    if (patterns.length === 0)
      return "## Insufficient Data\nThe Cortex has not learned any patterns yet. Please run a Learning Cycle first.";

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    // 1. Convert complex JSON patterns into a readable summary for the LLM
    const patternContext = patterns
      .map((p) => {
        const dataStr = JSON.stringify(p.pattern_data);
        return `- ${p.pattern_code} (Confidence: ${Math.round(p.confidence_score * 100)}%): ${dataStr}`;
      })
      .join("\n");

    // 2. Prompt Engineering: Formal Business Audit
    const prompt = `
      Generate a **Commercial Strategy Audit** based on the mathematical patterns extracted from a theatre's sales database.
      
      DATA CONTEXT (Extracted Patterns):
      ${patternContext}

      STRICT STYLE GUIDELINES:
      1. **Tone:** Professional, objective, and analytical. Use the language of a high-level Commercial Director or CFO.
      2. **Forbidden:** Do NOT use first-person narrative ("I think", "I see"). Do NOT use metaphors, theatrical flowery language, or creative storytelling.
      3. **Format:** Use Markdown with clear headers and bullet points.
      4. **Data Interpretation:** Map numeric months (0-11) to names (January-December). 0 = January.

      REPORT STRUCTURE:

      ### 1. Executive Yield & Risk Profile
      Summarize the overall health of the business based on the confidence scores and patterns. Identify the primary commercial risk (e.g., reliance on discounts, late booking windows).

      ### 2. Temporal & Seasonal Analysis
      Analyze *when* revenue is generated.
      - **Seasonality:** Identify specific months of high vs. low performance based on the data.
      - **Day of Week:** Assess the revenue weighting (e.g., Weekend reliance vs. Mid-week strength).
      - **Booking Horizon:** Analyze the "Lead Time" patterns. Is the inventory distressed (sold <48h) or secure (advance booking)?

      ### 3. Inventory & Pricing Dynamics
      Analyze *how* inventory moves.
      - **Price Sensitivity:** Discuss premium saturation points and discount dependency.
      - **Yield Efficiency:** Evaluate if the current pricing strategy is maximizing revenue based on the 'Yield Efficiency Score'.

      ### 4. Lifecycle Curve Analysis
      Define the sales curve based on the 'Curve Matching' pattern (Front-Loaded vs. Long-Tail).
      - Provide a specific recommendation on *when* to deploy marketing spend to match this curve.

      ### 5. Strategic Recommendations
      Provide 3 specific, data-backed actions to improve Net Yield by 10% in the next quarter. Focus on pricing adjustments, inventory release timing, or channel management.
    `;

    const result = await model.generateContent(
      TokenContextManager.truncate(prompt),
    );
    const response = result.response;
    const text = response.text();
    return text.trim();
  } catch (error: any) {
    console.error("Cortex Analyst Error:", error);
    return `## Analysis Failed\nAn error occurred while generating the report: ${error.message}`;
  }
};
