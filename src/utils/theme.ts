// Centralized Design Tokens for "Project Obsidian" (High Contrast Technical)

export const THEME_COLORS = {
  // Main Accents
  primary: "#6366f1", // Indigo 500 (Sharper)
  secondary: "#8b5cf6", // Violet 500
  accent: "#06b6d4", // Cyan 500
  pink: "#ec4899", // Pink 500
  slate: "#64748b", // Slate 500

  // Status
  success: "#10b981", // Emerald 500
  warning: "#f59e0b", // Amber 500
  danger: "#ef4444", // Red 500

  // UI
  bg: "#0B0F19", // Obsidian Deep
  card: "#151A29", // Gunmetal
  border: "#1E293B", // Slate 800
  text: "#F8FAFC", // Slate 50
  muted: "#64748B", // Slate 500

  // Chart Palette (Neon / Cyber)
  chartPalette: [
    "#6366f1", // Indigo
    "#06b6d4", // Cyan
    "#d946ef", // Fuchsia
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#f43f5e", // Rose
    "#8b5cf6", // Violet
  ],

  // Color Scales
  scales: {
    emerald: ["#10b981", "#34d399", "#6ee7b7", "#a7f3d0", "#d1fae5"],
  },
};

// Generates a consistent color from a string input
export const getColorForString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % THEME_COLORS.chartPalette.length;
  return THEME_COLORS.chartPalette[index];
};

export const CHART_THEME = {
  cartesianGrid: {
    strokeDasharray: "3 3",
    vertical: false,
    stroke: "#1E293B", // Slate 800 - Subtle
    strokeOpacity: 0.8,
  },
  xAxis: {
    axisLine: false,
    tickLine: false,
    tick: {
      fill: "#64748B",
      fontSize: 10,
      fontWeight: 600,
      fontFamily: "JetBrains Mono",
    },
    dy: 10,
  },
  yAxis: {
    axisLine: false,
    tickLine: false,
    tick: {
      fill: "#64748B",
      fontSize: 10,
      fontWeight: 600,
      fontFamily: "JetBrains Mono",
    },
  },
  tooltip: {
    contentStyle: {
      backgroundColor: "rgba(11, 15, 25, 0.95)", // Obsidian 95%
      borderRadius: "4px",
      border: "1px solid #334155",
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
      color: "#f8fafc",
      padding: "8px 12px",
      fontFamily: "JetBrains Mono",
    },
    itemStyle: { color: "#cbd5e1", fontSize: "11px", fontWeight: 500 },
    cursor: { stroke: "#6366f1", strokeWidth: 1, strokeDasharray: "4 4" }, // Crosshair
  },
};
