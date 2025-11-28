import React from "react";
import { MapPin, CalendarRange, Clock, Layers } from "lucide-react";
import { formatShortDate } from "../../../utils/dateUtils";

interface Props {
  eventName: string;
  venueName: string;
  firstPerfDate?: string | null;
  lastPerfDate?: string | null;
}

const EventHero: React.FC<Props> = ({
  eventName,
  venueName,
  firstPerfDate,
  lastPerfDate,
}) => {
  const runDateString = firstPerfDate
    ? `${formatShortDate(firstPerfDate)} ${lastPerfDate ? `- ${formatShortDate(lastPerfDate)}` : "(Opening)"}`
    : "Dates TBC";

  return (
    <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        {/* Left: Title & Meta */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-widest border border-indigo-500/20">
              <Layers className="w-3 h-3" />
              <span>Production Report</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              <Clock className="w-3 h-3" />
              <span>
                Data As Of:{" "}
                {new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight mb-3">
            {eventName}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-400">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-500" />
              <span className="uppercase tracking-wide text-slate-300">
                {venueName}
              </span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-700 hidden md:block"></div>
            <div className="flex items-center gap-2">
              <CalendarRange className="w-4 h-4 text-slate-500" />
              <span>{runDateString}</span>
            </div>
          </div>
        </div>

        {/* Right: Mobile Timestamp (Visible only on small screens) */}
        <div className="md:hidden text-[10px] font-mono text-slate-500 uppercase tracking-wider mt-2">
          Data As Of:{" "}
          {new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
};

export default EventHero;
