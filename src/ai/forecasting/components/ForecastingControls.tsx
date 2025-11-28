
import React from 'react';
import { Loader2, RefreshCw, BrainCircuit, Layers, Sliders } from 'lucide-react';
import { formatCurrency } from '../../../utils/currency';
import { ShowMetadata } from '../../../types';

interface Props {
  eventName: string;
  allEventNames: string[];
  isLoadingShows: boolean;
  onEventChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  loading: boolean;
  onRunForecast: () => void;
  targetInfo: { target: number, isEstimated: boolean } | null;
  metadata: ShowMetadata | null;
  onOpenMetadata: () => void;
  scenarioFactor?: number;
  setScenarioFactor?: (val: number) => void;
}

export const ForecastingControls: React.FC<Props> = ({
  eventName,
  allEventNames,
  isLoadingShows,
  onEventChange,
  loading,
  onRunForecast,
  targetInfo,
  metadata,
  onOpenMetadata,
  scenarioFactor = 1.0,
  setScenarioFactor
}) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Top Control Bar */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6">
         <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
               <BrainCircuit className="w-8 h-8 text-white" />
            </div>
            <div>
               <h1 className="text-3xl font-black text-white flex items-center gap-3">
                  {decodeURIComponent(eventName)}
                  {metadata && (
                     <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full border border-white/10 font-normal">
                        {metadata.genre} • {metadata.scale}
                     </span>
                  )}
               </h1>
               <div className="flex items-center gap-2 text-slate-400 text-sm">
                  {metadata ? (
                     <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                        <Layers className="w-3 h-3" /> Historical Context Active
                     </span>
                  ) : (
                     <button 
                        onClick={onOpenMetadata}
                        className="text-amber-400 text-xs font-bold underline hover:text-amber-300"
                     >
                        Classify this show to enable Historical Learning
                     </button>
                  )}
               </div>
            </div>
         </div>
         
         <div className="flex items-center gap-6 w-full xl:w-auto justify-between xl:justify-end">
            {/* DES-009: What-If Scenario Slider */}
            {setScenarioFactor && (
               <div className="bg-slate-900/50 p-3 rounded-xl border border-white/5 flex items-center gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-400">
                     <Sliders className="w-3 h-3" />
                     SCENARIO
                  </div>
                  <input 
                     type="range" 
                     min="0.5" 
                     max="1.5" 
                     step="0.1" 
                     value={scenarioFactor}
                     onChange={(e) => setScenarioFactor(parseFloat(e.target.value))}
                     className="w-24 accent-indigo-500"
                  />
                  <span className="text-xs font-mono text-white w-8 text-right">
                     {Math.round(scenarioFactor * 100)}%
                  </span>
               </div>
            )}

            {targetInfo && (
               <div className="text-right min-w-[120px]">
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1">
                     {targetInfo.isEstimated ? 'Est. Potential' : 'Target'}
                  </p>
                  <div className="text-2xl font-mono font-bold text-emerald-400">
                     {formatCurrency(targetInfo.target)}
                  </div>
               </div>
            )}
            <button onClick={onRunForecast} className="p-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all">
               <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
         </div>
      </div>
    </div>
  );
};

export const EventSelector: React.FC<{
  eventName: string,
  allEventNames: string[],
  isLoading: boolean,
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
}> = ({ eventName, allEventNames, isLoading, onChange }) => (
   <div className="w-full max-w-md relative">
      <select 
        onChange={onChange}
        value={eventName ? decodeURIComponent(eventName) : ''}
        disabled={isLoading}
        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2 text-white appearance-none focus:ring-2 focus:ring-indigo-500 outline-none disabled:opacity-50 disabled:cursor-wait"
      >
         <option value="" disabled>
            {isLoading ? "Loading Productions..." : "Select Production to Forecast..."}
         </option>
         {allEventNames.map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      {isLoading && (
        <div className="absolute right-3 top-2.5">
          <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
        </div>
      )}
   </div>
);
