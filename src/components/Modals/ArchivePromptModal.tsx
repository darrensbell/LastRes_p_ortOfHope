import React from "react";
import { Archive, Clock, X, Loader2 } from "lucide-react";
import { ShowDefinition } from "../../types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  show: ShowDefinition | null;
  onConfirm: () => void;
  onSnooze: () => void;
  isProcessing?: boolean;
}

const ArchivePromptModal: React.FC<Props> = ({
  isOpen,
  onClose,
  show,
  onConfirm,
  onSnooze,
  isProcessing = false,
}) => {
  if (!isOpen || !show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-md transition-opacity"
        onClick={!isProcessing ? onClose : undefined}
      />

      <div className="relative bg-slate-900 border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center mb-4 border border-indigo-500/20">
          <Archive className="w-6 h-6 text-indigo-400" />
        </div>

        <h3 className="text-xl font-black text-white mb-2">
          Archive Production?
        </h3>
        <p className="text-slate-400 leading-relaxed mb-6">
          It looks like the run for{" "}
          <strong className="text-white">{show.event_name}</strong> has ended.
          Would you like to archive this show?
          <br />
          <br />
          <span className="text-sm bg-slate-800 px-2 py-1 rounded text-slate-300">
            Archived shows are hidden from the dashboard stats but data is
            preserved.
          </span>
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            disabled={isProcessing}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-wait"
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Archive className="w-4 h-4" />
            )}
            {isProcessing ? "Archiving..." : "Yes, Archive Show"}
          </button>

          <button
            onClick={onSnooze}
            disabled={isProcessing}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Clock className="w-4 h-4" />
            No, Remind Me Later
          </button>
        </div>

        {!isProcessing && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-500 hover:text-white p-2"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ArchivePromptModal;
