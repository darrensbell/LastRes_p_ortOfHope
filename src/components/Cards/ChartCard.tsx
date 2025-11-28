import React, { useState } from "react";
import { Maximize2, Minimize2, BarChart3 } from "lucide-react";
import GlassCard from "../UI/GlassCard";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  height?: number | "auto";
  footer?: React.ReactNode;
  hoverEffect?: boolean;
  headerColor?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  children,
  height = 300,
  footer,
  hoverEffect = false,
  headerColor = "bg-indigo-500",
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const isAutoHeight = (height as string | number) === "auto";
  const cardHeightClass = isAutoHeight ? "h-auto" : "h-full";

  return (
    <>
      {/* Background Dimmer for Focus Mode */}
      {isFocused && (
        <div
          className="fixed inset-0 bg-[#0B0F19]/90 backdrop-blur-sm z-[90] transition-opacity duration-300"
          onClick={() => setIsFocused(false)}
        />
      )}

      <div
        className={`
        ${isFocused ? "fixed inset-4 z-[100] md:inset-12" : `relative ${cardHeightClass} group`}
        transition-all duration-300
      `}
      >
        <GlassCard
          className="h-full flex flex-col"
          hoverEffect={!isFocused && hoverEffect}
        >
          <div className="px-5 py-4 flex justify-between items-start border-b border-slate-800 bg-[#1A2033]">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${headerColor.replace("bg-", "bg-")}`}
                ></span>
                <h3 className="font-bold text-slate-100 text-sm tracking-tight uppercase">
                  {title}
                </h3>
              </div>
              {subtitle && (
                <p className="text-[10px] text-slate-500 mt-0.5 font-medium uppercase tracking-wider ml-3.5">
                  {subtitle}
                </p>
              )}
            </div>

            <button
              onClick={() => setIsFocused(!isFocused)}
              className="p-1.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-md transition-colors"
              title={isFocused ? "Exit Focus" : "Focus Mode"}
            >
              {isFocused ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </button>
          </div>

          <div
            className={`flex-1 p-0 overflow-hidden relative ${isFocused ? "bg-[#0B0F19]" : ""}`}
          >
            {!children ? (
              <div
                style={{
                  height: isFocused
                    ? "100%"
                    : isAutoHeight
                      ? "300px"
                      : `${height}px`,
                }}
                className="w-full flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-lg bg-slate-900/30 m-4"
              >
                <BarChart3 className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-xs font-medium">No Data Available</p>
              </div>
            ) : (
              <div
                style={{
                  height: isFocused
                    ? "100%"
                    : isAutoHeight
                      ? "auto"
                      : `${height}px`,
                  width: "100%",
                  minWidth: "100px",
                  minHeight: isAutoHeight ? "0" : "100px",
                  padding: isFocused ? "24px" : "0",
                }}
              >
                {children}
              </div>
            )}

            {footer && !isFocused && (
              <div className="mx-4 mb-4 pt-4 border-t border-slate-800">
                {footer}
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </>
  );
};

export default ChartCard;
