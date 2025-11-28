import React from "react";
import { formatCurrency, formatNumber } from "../../../utils/currency";
import { ArrowRight, Sparkles } from "lucide-react";
import * as RRD from "react-router-dom";

// Fix for environment where react-router-dom types are missing or mismatched
const { Link } = RRD as any;

interface Props {
  yesterdayRevenue: number;
  yesterdayTickets: number;
  totalRevenue: number;
  totalTickets: number;
  eventCount: number;
}

const WelcomeHero: React.FC<Props> = ({
  yesterdayRevenue,
  yesterdayTickets,
  totalRevenue,
  totalTickets,
  eventCount,
}) => {
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return "Good Morning";
    if (hrs < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    // FIX-008: Removed border, added gradient background and glow
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/40 to-slate-900/40 mb-10 p-1">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent"></div>

      <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-[10px] font-bold uppercase tracking-widest mb-6 border border-indigo-500/20">
            <Sparkles className="w-3 h-3" />
            Executive Console
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-3">
            {getGreeting()}, Producer.
          </h1>
          <p className="text-lg text-slate-400 max-w-xl font-medium">
            Tracking{" "}
            <span className="text-white">{eventCount} active productions</span>{" "}
            across your portfolio.
          </p>
        </div>

        <div className="flex flex-col gap-6 min-w-[280px]">
          <Link
            to="/dashboard"
            className="group/btn flex items-center justify-between px-6 py-4 bg-white text-slate-900 rounded-xl font-bold hover:bg-indigo-50 transition-all shadow-xl shadow-indigo-900/20"
          >
            <span>View Dashboard</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
          </Link>

          <div className="grid grid-cols-2 gap-4 text-center">
            {/* Yesterday Row */}
            <div className="bg-slate-800/30 rounded-xl p-3 border border-white/5">
              <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">
                Yesterday
              </div>
              <div className="text-emerald-400 font-mono font-bold text-lg drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">
                {formatCurrency(yesterdayRevenue)}
              </div>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-3 border border-white/5">
              <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">
                Tickets
              </div>
              <div className="text-indigo-400 font-mono font-bold text-lg">
                {formatNumber(yesterdayTickets)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeHero;
