import React from 'react';
import GlassCard from '../../../components/UI/GlassCard';
import { EventSummary } from '../../../types';

interface Props {
  data: EventSummary[];
}

const PortfolioHeatmap: React.FC<Props> = ({ data }) => {
  // Sort by Yield (ATP)
  const sorted = [...data].sort((a, b) => (Number(b.average_ticket_price) || 0) - (Number(a.average_ticket_price) || 0));

  const getColor = (atp: number) => {
     if (atp > 80) return 'bg-emerald-500';
     if (atp > 50) return 'bg-emerald-600/80';
     if (atp > 30) return 'bg-indigo-600/80';
     return 'bg-slate-700';
  };

  return (
    <GlassCard className="p-5 overflow-hidden flex flex-col h-full">
       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Portfolio Yield Map</h3>
       
       <div className="flex-1 flex flex-wrap content-start gap-1">
          {sorted.map((item, idx) => {
             const atp = Number(item.average_ticket_price) || 0;
             const name = item.event_name || 'Unknown';
             
             return (
                <div 
                   key={idx}
                   className={`${getColor(atp)} w-full max-w-[48px] aspect-square rounded-sm relative group cursor-help transition-transform hover:scale-110 hover:z-10 border border-black/20`}
                   title={`${name}: £${Math.round(atp)} ATP`}
                >
                   <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-[10px] text-white font-bold text-center p-1 leading-tight z-20 pointer-events-none">
                      £{Math.round(atp)}
                   </div>
                   <div className="absolute bottom-0 inset-x-0 bg-black/40 h-1"></div>
                </div>
             );
          })}
       </div>
       
       <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 uppercase font-bold">
          <span>High Yield</span>
          <span>Low Yield</span>
       </div>
    </GlassCard>
  );
};

export default PortfolioHeatmap;