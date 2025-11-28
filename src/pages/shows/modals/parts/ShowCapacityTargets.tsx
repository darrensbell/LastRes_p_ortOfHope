import React from "react";
import { Hash, Ticket } from "lucide-react";
import { ShowDefinition } from "../../../../types";

interface Props {
  formData: Partial<ShowDefinition>;
  isEditMode: boolean;
  onChange: (field: keyof ShowDefinition, value: string) => void;
  onNumberChange: (field: keyof ShowDefinition, value: string) => void;
}

const ShowCapacityTargets: React.FC<Props> = ({
  formData,
  isEditMode,
  onChange,
  onNumberChange,
}) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Show ID */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5" /> Show ID
          </label>
          <input
            type="text"
            disabled={!isEditMode} // Disable for new entries to prevent invalid UUID manual entry
            value={formData.show_id || ""}
            onChange={(e) => onChange("show_id", e.target.value)}
            placeholder={isEditMode ? "UUID" : "Auto-Generated"}
            className={`w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-slate-400 focus:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono text-sm ${!isEditMode ? "cursor-not-allowed opacity-50" : ""}`}
          />
        </div>

        {/* Capacity */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
            Total Capacity
          </label>
          <input
            type="number"
            min="0"
            value={formData.venue_total_capacity || ""}
            onChange={(e) =>
              onNumberChange("venue_total_capacity", e.target.value)
            }
            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Available */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
            Tickets Available
          </label>
          <input
            type="number"
            min="0"
            value={formData.ticket_qty_available || ""}
            onChange={(e) =>
              onNumberChange("ticket_qty_available", e.target.value)
            }
            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          />
        </div>
      </div>

      <div className="bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/10">
        <h3 className="text-xs font-bold text-indigo-400 uppercase mb-4 flex items-center gap-2">
          <Ticket className="w-3.5 h-3.5" /> Performance Targets
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
              Revenue Target (£)
            </label>
            <input
              type="number"
              min="0"
              value={formData.revenue_target || ""}
              onChange={(e) => onNumberChange("revenue_target", e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
              Ticket Target (Qty)
            </label>
            <input
              type="number"
              min="0"
              value={formData.ticket_target || ""}
              onChange={(e) => onNumberChange("ticket_target", e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ShowCapacityTargets;
