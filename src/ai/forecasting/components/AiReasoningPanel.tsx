import React from "react";
import { AlertTriangle, Lightbulb, Sparkles } from "lucide-react";
import { useTypewriter } from "../../../hooks/useTypewriter";

interface Props {
  reasoning: string | null;
}

const AiReasoningPanel: React.FC<Props> = ({ reasoning }) => {
  const displayedText = useTypewriter(reasoning, 15);

  if (!reasoning) return null;

  const isAiError =
    reasoning.includes("AI Unavailable") || reasoning.includes("AI ERROR");

  return (
    <div
      className={`p-6 rounded-2xl border shadow-xl mt-6 transition-colors duration-500 ${isAiError ? "bg-red-500/10 border-red-500/20" : "bg-gradient-to-r from-slate-900 to-indigo-950/30 border-indigo-500/30"}`}
    >
      <div className="flex justify-between items-start mb-3">
        <div
          className={`flex items-center gap-2 font-bold uppercase tracking-widest text-xs ${isAiError ? "text-red-400" : "text-pink-400"}`}
        >
          {isAiError ? (
            <AlertTriangle className="w-4 h-4" />
          ) : (
            <Lightbulb className="w-4 h-4" />
          )}
          {isAiError ? "Fallback Logic Active" : "AI Analysis"}
        </div>

        {/* DES-016: Context Pills */}
        {!isAiError && (
          <div className="flex gap-2">
            <span className="flex items-center gap-1 px-2 py-0.5 bg-indigo-500/10 text-indigo-300 text-[10px] font-bold rounded border border-indigo-500/20">
              <Sparkles className="w-3 h-3" /> GEMINI 3.0 PRO
            </span>
          </div>
        )}
      </div>

      <p
        className={`text-lg leading-relaxed font-medium font-mono ${isAiError ? "text-red-200" : "text-slate-200"}`}
      >
        {isAiError ? reasoning : displayedText}
        {!isAiError && displayedText.length < reasoning.length && (
          <span className="inline-block w-2 h-4 bg-pink-500 ml-1 animate-pulse"></span>
        )}
      </p>
    </div>
  );
};

export default AiReasoningPanel;
