import React, { useState } from "react";
import { X, Target } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  eventName: string;
  currentRevenueTarget: number;
  currentTicketTarget: number;
  onSave: (rev: number, tix: number) => void;
}

const EditTargetsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  eventName,
  currentRevenueTarget,
  currentTicketTarget,
  onSave,
}) => {
  const [rev, setRev] = useState(currentRevenueTarget);
  const [tix, setTix] = useState(currentTicketTarget);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-slate-900 border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            Set Targets
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-400 mb-6">
          Define budget goals for{" "}
          <strong className="text-white">{eventName}</strong>. These will update
          progress bars on the home dashboard.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Total Revenue Target (£)
            </label>
            <input
              type="number"
              value={rev}
              onChange={(e) => setRev(Number(e.target.value))}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Total Ticket Target (Qty)
            </label>
            <input
              type="number"
              value={tix}
              onChange={(e) => setTix(Number(e.target.value))}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-400 font-bold hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(rev, tix);
              onClose();
            }}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-indigo-500/20 transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditTargetsModal;
