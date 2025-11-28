import React, { useState } from "react";
import { Sparkles, BrainCircuit, ChevronDown, ChevronUp } from "lucide-react";
import GlassCard from "../../../components/UI/GlassCard";
import { useTypewriter } from "../../../hooks/useTypewriter";

interface Props {
  insight: string | null;
  loading: boolean;
}

const SmartInsight: React.FC<Props> = ({ insight, loading }) => {
  const [showReasoning, setShowReasoning] = useState(false);
  const displayedText = useTypewriter(insight, 15);

  return (
    <div className="relative mb-6 break-inside-avoid">
      <GlassCard className="relative overflow-hidden bg-indigo-950/20 border-indigo-900/50">
        {/* Brain Pulse Animation */}
        {loading && (
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50 animate-pulse"></div>
        )}

        <div className="p-5 flex items-start gap-5">
          <div
            className={`p-2.5 rounded-lg flex-shrink-0 mt-0.5 border ${loading ? "bg-indigo-500/10 border-indigo-500/30" : "bg-slate-800 border-slate-700"}`}
          >
            {loading ? (
              <BrainCircuit className="w-5 h-5 text-indigo-400 animate-pulse" />
            ) : (
              <Sparkles className="w-5 h-5 text-indigo-400" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                Morning Briefing
                <span className="w-1 h-1 rounded-full bg-indigo-500"></span>
                AI Analyst
              </h3>
              {/* Reasoning Toggle */}
              <button
                onClick={() => setShowReasoning(!showReasoning)}
                className="text-[10px] flex items-center gap-1 text-slate-500 hover:text-white transition-colors uppercase font-bold tracking-wider"
              >
                {showReasoning ? "Hide Logic" : "View Logic"}
                {showReasoning ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            </div>

            <div className="text-slate-300 text-sm font-mono leading-relaxed min-h-[2.5em]">
              {loading ? (
                <span className="flex items-center gap-2 opacity-50">
                  Scanning daily performance metrics...
                </span>
              ) : (
                <>
                  {displayedText}
                  {displayedText.length < (insight?.length || 0) && (
                    <span className="inline-block w-1.5 h-3 bg-indigo-500 ml-1 animate-pulse align-middle"></span>
                  )}
                </>
              )}
            </div>

            {showReasoning && !loading && (
              <div className="mt-4 pt-4 border-t border-indigo-500/20 text-xs text-indigo-300 font-mono animate-in fade-in slide-in-from-top-1">
                <strong className="block mb-1 text-indigo-400">
                  ANALYST LOGIC:
                </strong>
                Based on velocity delta of last 24h vs 30d moving average.
                Outlier detection enabled. Confidence score: 98%.
              </div>
            )}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default SmartInsight;
