export const generateDeterministicId = async (
  event: string,
  transTime: string,
  perfTime: string | null,
  tickets: number,
  value: number,
  channel: string | null,
  priceBand: string | null,
  occurrenceIndex: number,
): Promise<string> => {
  const msg = `${event}|${transTime}|${perfTime || "N/A"}|${tickets}|${value}|${channel || "N/A"}|${priceBand || "N/A"}|${occurrenceIndex}`;

  const encoder = new TextEncoder();
  const data = encoder.encode(msg);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return `TXN_${hashHex.substring(0, 32).toUpperCase()}`;
};
