export interface AIModuleDefinition {
  code: string;
  title: string;
  description: string;
  category: "REVENUE" | "AUDIENCE" | "OPERATIONS" | "STRATEGY";
  complexity: "LOW" | "MED" | "HIGH";
  status: "PROPOSED" | "APPROVED" | "ACTIVE";
}

export const AI_MODULE_REGISTRY: AIModuleDefinition[] = [
  // REVENUE
  {
    code: "REV-YIELD",
    title: "Yield Efficiency Index",
    description:
      "Measures revenue capture against capacity usage to identify if high occupancy is driven by low-yield pricing.",
    category: "REVENUE",
    complexity: "MED",
    status: "PROPOSED",
  },
  {
    code: "REV-ADV",
    title: "Advance Booking Velocity",
    description:
      "Tracks the weighted average lead time of bookings to measure cash flow security and forecasting confidence.",
    category: "REVENUE",
    complexity: "MED",
    status: "PROPOSED",
  },
  {
    code: "REV-TIER",
    title: "Price Band Saturation",
    description:
      "Identifies which price tiers (e.g. Premium vs Band C) exhaust inventory first to inform pricing structure changes.",
    category: "REVENUE",
    complexity: "LOW",
    status: "PROPOSED",
  },

  // AUDIENCE
  {
    code: "AUD-CHAN",
    title: "Channel Yield Matrix",
    description:
      "Compares Average Ticket Price (ATP) across different sales channels to identify high-value customer sources.",
    category: "AUDIENCE",
    complexity: "MED",
    status: "PROPOSED",
  },
  {
    code: "AUD-LATE",
    title: "Late Demand Surge",
    description:
      "Quantifies the exact volume and value of revenue secured in the final 48 hours before curtain.",
    category: "AUDIENCE",
    complexity: "LOW",
    status: "PROPOSED",
  },
  {
    code: "AUD-PEAK",
    title: "Transaction Heatmap",
    description:
      "Identifies peak transaction hours to align marketing pushes with actual customer purchasing habits.",
    category: "AUDIENCE",
    complexity: "LOW",
    status: "PROPOSED",
  },
  {
    code: "AUD-SOLO",
    title: "Single Seat Volume",
    description:
      'Tracks the percentage of solitary ticket purchases to gauge "fan intensity" versus social booking behavior.',
    category: "AUDIENCE",
    complexity: "LOW",
    status: "PROPOSED",
  },

  // OPERATIONS
  {
    code: "OPS-SPLIT",
    title: "Matinee vs Evening Delta",
    description:
      "Comparative occupancy and yield analysis of Matinee vs Evening slots to justify schedule density.",
    category: "OPERATIONS",
    complexity: "MED",
    status: "PROPOSED",
  },
  {
    code: "OPS-TURN",
    title: "Inventory Turn Rate",
    description:
      "Calculates the daily rate at which available inventory is depleting across the entire run.",
    category: "OPERATIONS",
    complexity: "MED",
    status: "PROPOSED",
  },
  {
    code: "OPS-PACE",
    title: "Week-Over-Week Pacing",
    description:
      "Tracks sales momentum against the previous 7 days to identify acceleration or deceleration trends.",
    category: "OPERATIONS",
    complexity: "MED",
    status: "PROPOSED",
  },

  // STRATEGY
  {
    code: "STR-LEAD",
    title: "Lead Time Segmentation",
    description:
      'Categorizes revenue into "Early Bird" (>30 days), "Standard", and "Last Minute" (<3 days) buckets.',
    category: "STRATEGY",
    complexity: "MED",
    status: "PROPOSED",
  },
  {
    code: "STR-DOW",
    title: "Day-of-Week Weighting",
    description:
      "Revenue contribution analysis by trading day to determine the profitability of operating on specific days.",
    category: "STRATEGY",
    complexity: "LOW",
    status: "PROPOSED",
  },
  {
    code: "STR-OPP",
    title: "Yield Opportunity Cost",
    description:
      "Compares Actual Realized Revenue against the Theoretical Maximum Revenue (Capacity x Max Band Price).",
    category: "STRATEGY",
    complexity: "HIGH",
    status: "PROPOSED",
  },
  {
    code: "STR-LIFE",
    title: "Sales Curve DNA",
    description:
      'Analyzes the entire lifecycle of your shows to determine if your venue is "Front-Loaded" (Launch heavy) or "Back-Loaded" (Long Tail).',
    category: "STRATEGY",
    complexity: "HIGH",
    status: "ACTIVE",
  },
];
