import React from "react";
import { AlertTriangle, TrendingDown, Eye, CheckCircle2 } from "lucide-react";
import GlassCard from "../../../components/UI/GlassCard";
import { DashboardData } from "../../../types";
import * as RRD from "react-router-dom";

const { Link } = RRD as any;

interface Props {
  data: DashboardData | null;
}

const RedFlagInbox: React.FC<Props> = ({ data }) => {
  if (!data) return null;

  // Filter Logic: Occupancy < 40%
  const activeShows = data.summary
    .filter((s) => {
      const def = data.shows.find((d) => d.event_name === s.event_name);
      const capacity = def?.venue_total_capacity || 0;
      const sold = Number(s.total_tickets_sold || 0);
      const occupancy = capacity > 0 ? (sold / capacity) * 100 : 0;
      return occupancy < 40 && occupancy > 0;
    })
    .slice(0, 5);

  return (
    <GlassCard
      className="h-full flex flex-col p-0 overflow-hidden border-red-900/30"
      status="bad"
    >
      <div className="px-5 py-4 bg-red-950/20 border-b border-red-900/20 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-red-500/10 rounded text-red-500">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-red-100 text-sm uppercase tracking-wide">
            Critical Watchlist
          </h3>
        </div>
        <span className="text-[10px] font-bold bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
          {activeShows.length} Alerts
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeShows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-slate-500">
            <CheckCircle2 className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-xs">No critical risks detected</p>
          </div>
        ) : (
          activeShows.map((show, idx) => {
            const def = data.shows.find(
              (d) => d.event_name === show.event_name,
            );
            const capacity = def?.venue_total_capacity || 0;
            const sold = Number(show.total_tickets_sold || 0);
            const occupancy =
              capacity > 0 ? Math.round((sold / capacity) * 100) : 0;

            return (
              <div
                key={idx}
                className="p-4 border-b border-red-900/10 hover:bg-red-900/5 transition-colors group"
              >
                <div className="flex justify-between items-start mb-2">
                  <Link
                    to={`/event/${encodeURIComponent(show.event_name || "")}`}
                    className="font-bold text-slate-200 text-sm hover:text-red-300 transition-colors truncate max-w-[180px]"
                  >
                    {show.event_name}
                  </Link>
                  <Link
                    to={`/event/${encodeURIComponent(show.event_name || "")}`}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-white transition-opacity"
                  >
                    <Eye className="w-3 h-3" />
                  </Link>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5 text-red-400 font-bold">
                    <TrendingDown className="w-3 h-3" />
                    {occupancy}% Occ
                  </div>
                  <div className="text-slate-500">
                    {def?.venue_name || "Venue TBC"}
                  </div>
                </div>

                <div className="w-full bg-slate-800 rounded-full h-1 mt-3">
                  <div
                    className="bg-red-500 h-full rounded-full"
                    style={{ width: `${occupancy}%` }}
                  ></div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </GlassCard>
  );
};

export default RedFlagInbox;
