import { EventSummary, SalesVelocityMetric } from "../types";
import { LifecycleBucket } from "../services/analytics/lifecycle";

/**
 * ENG-005: AI Token Context Manager
 * Responsible for compressing and truncating data context sent to LLMs
 * to ensure low latency and strict token budget adherence.
 */
export class TokenContextManager {
  // Approximate limit for the context part of the prompt (not the instruction)
  private static MAX_CONTEXT_CHARS = 3000;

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
   * Compresses Lifecycle Buckets into a dense curve string.
   * Format: "0-7d:£50k, 7-14d:£20k..."
   */
  static compressLifecycle(buckets: LifecycleBucket[]): string {
    if (!buckets || buckets.length === 0) return "No lifecycle data.";

    return buckets
      .filter((b) => b.revenue > 0) // Only show active buckets to save tokens
      .map(
        (b) =>
          `${b.label.split("(")[0].trim()}:£${Math.round(b.revenue / 1000)}k`,
      )
      .join(" | ");
  }

  /**
   * Enforces a hard character limit on any prompt context.
   */
  static truncate(text: string): string {
    if (text.length <= this.MAX_CONTEXT_CHARS) return text;
    return text.substring(0, this.MAX_CONTEXT_CHARS) + "...[TRUNCATED]";
  }
}
