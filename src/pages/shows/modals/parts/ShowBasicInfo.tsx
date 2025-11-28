import React, { useState } from "react";
import {
  Building2,
  Calendar,
  Clock,
  Sparkles,
  Loader2,
  Tag,
  Layers,
} from "lucide-react";
import { ShowDefinition } from "../../../../types";
import { getEarliestSaleDate } from "../../../../services/shows/manageShows";

interface Props {
  formData: Partial<ShowDefinition>;
  onChange: (field: keyof ShowDefinition, value: string) => void;
  // New Props for Metadata
  genre: string;
  scale: string;
  onMetadataChange: (field: "genre" | "scale", value: string) => void;
}

const ShowBasicInfo: React.FC<Props> = ({
  formData,
  onChange,
  genre,
  scale,
  onMetadataChange,
}) => {
  const [detecting, setDetecting] = useState(false);

  const handleAutoDetect = async () => {
    if (!formData.event_name) return;

    setDetecting(true);
    const date = await getEarliestSaleDate(formData.event_name);
    setDetecting(false);

    if (date) {
      // Ensure format matches input type="date" (YYYY-MM-DD)
      const isoDate = date.split("T")[0];
      onChange("on_sale_date", isoDate);
    } else {
      alert("No sales data found for this event to infer a start date.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Event Name */}
        <div className="col-span-2">
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
            Event Name
          </label>
          <input
            required
            type="text"
            value={formData.event_name || ""}
            onChange={(e) => onChange("event_name", e.target.value)}
            placeholder="e.g. Les Misérables"
            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Venue */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" /> Venue Name
          </label>
          <input
            required
            type="text"
            value={formData.venue_name || ""}
            onChange={(e) => onChange("venue_name", e.target.value)}
            placeholder="e.g. Main Stage"
            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Show Time */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Show Time / Type
          </label>
          <input
            required
            type="text"
            value={formData.show_time || ""}
            onChange={(e) => onChange("show_time", e.target.value)}
            placeholder="e.g. Evening or 19:30"
            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* On Sale Date (New for Forecasting) */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> On Sale Date
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              value={
                formData.on_sale_date ? formData.on_sale_date.split("T")[0] : ""
              }
              onChange={(e) => onChange("on_sale_date", e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all [color-scheme:dark]"
            />
            <button
              type="button"
              onClick={handleAutoDetect}
              disabled={detecting || !formData.event_name}
              className="flex items-center justify-center px-3 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-400 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Auto-detect from first sale"
            >
              {detecting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-[10px] text-slate-600 mt-1">
            Required for Sales Curve Forecasting
          </p>
        </div>
      </div>

      {/* Classification Section */}
      <div className="bg-slate-950/50 border border-white/5 p-4 rounded-xl">
        <div className="flex items-center gap-2 mb-3 text-indigo-300 text-xs font-bold uppercase tracking-wider">
          <Layers className="w-3 h-3" /> Classification Data
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Genre
            </label>
            <select
              value={genre}
              onChange={(e) => onMetadataChange("genre", e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all appearance-none"
            >
              <option value="Musical">Musical</option>
              <option value="Play">Play</option>
              <option value="Comedy">Comedy</option>
              <option value="Concert">Concert</option>
              <option value="Family">Family</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
              Scale / Size
            </label>
            <select
              value={scale}
              onChange={(e) => onMetadataChange("scale", e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all appearance-none"
            >
              <option value="Standard">Standard</option>
              <option value="Blockbuster">Blockbuster</option>
              <option value="Fringe">Fringe</option>
            </select>
          </div>
        </div>
        <p className="text-[10px] text-slate-600 mt-2">
          This data helps the AI compare this show against historical benchmarks
          for better forecasting.
        </p>
      </div>
    </div>
  );
};

export default ShowBasicInfo;
