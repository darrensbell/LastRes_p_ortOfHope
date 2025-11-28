import React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  status?: "good" | "bad" | "neutral"; // a3: Cinema Lighting
  gradientBorder?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = "",
  hoverEffect = false,
  status = "neutral",
  gradientBorder = false,
}) => {
  // a3: Cinema Lighting Logic
  const getGlow = () => {
    switch (status) {
      case "good":
        return "shadow-[0_0_40px_-10px_rgba(16,185,129,0.1)] border-emerald-500/20 after:bg-emerald-500/10";
      case "bad":
        return "shadow-[0_0_40px_-10px_rgba(239,68,68,0.1)] border-red-500/20 after:bg-red-500/10";
      default:
        return "shadow-xl shadow-black/40 border-slate-800";
    }
  };

  return (
    <div
      className={`
      relative overflow-hidden
      bg-[#151A29] /* a6: Solid Gunmetal */
      border
      rounded-none /* a5: Sharp Corners / Chamfered */
      md:rounded-lg
      ${getGlow()}
      transition-all duration-300 ease-out
      ${hoverEffect ? "hover:bg-[#1E293B] hover:border-slate-600 hover:shadow-2xl hover:-translate-y-0.5" : ""}
      ${className}
    `}
    >
      {/* a3: Ambient Top Light Source */}
      <div
        className={`absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent 
        ${status === "good" ? "via-emerald-400/50" : status === "bad" ? "via-red-400/50" : "via-indigo-400/20"} 
        to-transparent opacity-50`}
      ></div>

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

export default GlassCard;
