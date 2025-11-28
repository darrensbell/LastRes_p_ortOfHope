import { EventSummary, SalesVelocityMetric } from "../src/types";

/**
 * ENG-005: AI Token Context Manager
 * Responsible for compressing and truncating data context sent to LLMs
 * to ensure low latency and strict token budget adherence.
 */
export class TokenContextManager {
  // Approximate limit for the context part of the prompt (not the instruction)
  private static MAX_CONTEXT_CHARS = 2000;

  /**
   * Compresses event summaries into a dense, token-efficient string format.
   * Format: "Name: £Val (Occ%) | ..."
   */
  static compressEventSummaries(
    events: EventSummary[],
    limit: number = 5,
  ): string {
    if (!events || events.length === 0) return "No events.";

    // Sort by revenue desc
    const sorted = [...events].sort(
      (a, b) =>
        (Number(b.total_gross_value) || 0) - (Number(a.total_gross_value) || 0),
    );

    // Take top N
    const topN = sorted.slice(0, limit);

    const denseLines = topN.map((e) => {
      const name = e.event_name?.substring(0, 20) || "Unknown"; // Truncate long names
      const rev = Math.round(Number(e.total_gross_value) || 0);
      return `${name}:£${rev}`;
    });

    return denseLines.join(" | ");
  }

  /**
   * Compresses sales velocity metrics into a concise summary.
   */
  static compressVelocity(velocity: SalesVelocityMetric): string {
    return `Velocity:${velocity.velocityPercent}%(Today:${velocity.todaySold}/Avg:${velocity.avgDailySold})`;
  }

  /**
   * Enforces a hard character limit on any prompt context.
   */
  static truncate(text: string): string {
    if (text.length <= this.MAX_CONTEXT_CHARS) return text;
    return text.substring(0, this.MAX_CONTEXT_CHARS) + "...[TRUNCATED]";
  }
}
