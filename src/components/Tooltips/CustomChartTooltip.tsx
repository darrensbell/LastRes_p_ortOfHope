import React from "react";
import { formatCurrency, formatNumber } from "../../utils/currency";

interface TooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  title?: string;
  hideLabel?: boolean;
  type?: "currency" | "number" | "mixed";
}

const CustomChartTooltip: React.FC<TooltipProps> = ({
  active,
  payload,
  label,
  title,
  hideLabel = false,
  type,
}) => {
  if (active && payload && payload.length) {
    const displayTitle = title || label || payload[0].payload.name || "";

    let formattedTitle = displayTitle;
    const dateObj = new Date(displayTitle);
    if (
      !isNaN(dateObj.getTime()) &&
      displayTitle.toString().length > 4 &&
      !displayTitle.toString().includes("Ticket")
    ) {
      formattedTitle = dateObj.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
    }

    const getConversationalLabel = (key: string): string => {
      const k = key.toLowerCase();
      if (k.includes("revenue") || k.includes("gross") || k === "value")
        return "REVENUE";
      if (k.includes("tickets") || k.includes("sold")) return "VOLUME";
      if (k.includes("atp")) return "YIELD";
      if (k.includes("capacity")) return "CAP";
      return key.replace(/_/g, " ").toUpperCase();
    };

    return (
      <div className="bg-[#0B0F19]/95 border border-slate-700 p-3 rounded-md shadow-2xl backdrop-blur-none min-w-[180px] z-50 font-mono">
        {!hideLabel && formattedTitle && (
          <div className="flex justify-between items-center mb-3 border-b border-slate-800 pb-2">
            <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              DATE
            </span>
            <span className="text-white text-xs font-bold">
              {formattedTitle}
            </span>
          </div>
        )}

        <div className="space-y-2">
          {payload.map((entry: any, index: number) => {
            let val = entry.value;
            let formattedVal = val;
            const nameLower = (entry.name || "").toLowerCase();
            const dataKeyLower = (entry.dataKey || "").toString().toLowerCase();

            if (
              type === "currency" ||
              nameLower.includes("revenue") ||
              nameLower.includes("gross") ||
              nameLower.includes("atp") ||
              nameLower.includes("price") ||
              dataKeyLower.includes("revenue")
            ) {
              formattedVal = formatCurrency(val);
            } else if (
              type === "number" ||
              nameLower.includes("tickets") ||
              nameLower.includes("count") ||
              nameLower.includes("sold")
            ) {
              formattedVal = formatNumber(val);
            } else if (typeof val === "number") {
              formattedVal = formatNumber(val);
            }

            const entryName = entry.name || entry.payload.name || "Value";
            const color = entry.color || entry.fill || "#6366f1";

            return (
              <div
                key={index}
                className="flex justify-between items-center text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-sm"
                    style={{ backgroundColor: color }}
                  ></span>
                  <span className="text-slate-500 font-bold tracking-tight">
                    {getConversationalLabel(entryName)}
                  </span>
                </div>
                <span className="text-emerald-400 font-bold tracking-wider">
                  {formattedVal}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

export default CustomChartTooltip;
