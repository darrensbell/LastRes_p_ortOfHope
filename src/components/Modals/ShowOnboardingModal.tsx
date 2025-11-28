
import React, { useState, useEffect } from 'react';
import { MissingShowDefinition } from '../../services/ingestion/uploadSalesCsv';
import { saveShow } from '../../services/shows/manageShows';
import { saveShowMetadata } from '../../services/analytics/benchmarks';
import { getEventDateRange } from '../../services/sales/getForecastingData';
import { X, ArrowRight, Building2, Ticket, CheckCircle2, AlertCircle, Tag, Layers, History, Archive } from 'lucide-react';
import { ShowDefinition } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  missingItems: MissingShowDefinition[];
  onComplete: () => void;
}

const ShowOnboardingModal: React.FC<Props> = ({ isOpen, onClose, missingItems, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isHistorical, setIsHistorical] = useState(false);
  
  // Form State
  const [venueName, setVenueName] = useState('');
  const [capacity, setCapacity] = useState(0);
  const [revenueTarget, setRevenueTarget] = useState(0);
  const [genre, setGenre] = useState('Musical');
  const [scale, setScale] = useState('Standard');
  
  // Derived current item
  const currentItem = missingItems[currentIndex];

  // Reset form and check dates when index changes
  useEffect(() => {
    if (!currentItem) return;

    setVenueName('');
    setCapacity(0);
    setRevenueTarget(0);
    setGenre('Musical');
    setScale('Standard');
    setIsHistorical(false);

    // Check if this is a historical show
    const checkDates = async () => {
      const range = await getEventDateRange(currentItem.event_name);
      if (range.maxDate) {
        const lastSale = new Date(range.maxDate);
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30); // If ended more than 30 days ago
        if (lastSale < cutoff) {
          setIsHistorical(true);
        }
      }
    };
    checkDates();

  }, [currentIndex, currentItem]);

  if (!isOpen || !currentItem) return null;

  const totalItems = missingItems.length;

  const handleSaveAndNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      // 1. Save Core Definition
      const showDef: Partial<ShowDefinition> = {
        event_name: currentItem.event_name,
        show_time: currentItem.show_time,
        venue_name: venueName,
        venue_total_capacity: capacity,
        ticket_qty_available: capacity, // Default to capacity
        revenue_target: revenueTarget,
        ticket_target: capacity, // Default target to sell-out
        is_archived: isHistorical, // Auto-archive if historical
        is_favorite: !isHistorical // Only favorite if active
      };

      await saveShow(showDef);

      // 2. Save AI Metadata (for Benchmarking)
      // We only need to do this once per event_name, but doing it for every show_time is safe (upsert)
      await saveShowMetadata({
        event_name: currentItem.event_name,
        genre: genre as any,
        scale: scale as any,
        rating: 0
      });

      if (currentIndex < totalItems - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        onComplete();
      }
    } catch (err) {
      console.error("Failed to save show definition", err);
      alert("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-indigo-950/90 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative bg-slate-900 w-full max-w-lg rounded-2xl border border-indigo-500/30 shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
        
        {/* Progress Header */}
        <div className="bg-slate-950 px-8 py-6 border-b border-white/10">
           <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                 <AlertCircle className="w-5 h-5 text-indigo-400" />
                 New Show Detected
              </h2>
              <div className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-full">
                 {currentIndex + 1} of {totalItems}
              </div>
           </div>
           <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div 
                 className="h-full bg-indigo-500 transition-all duration-300"
                 style={{ width: `${((currentIndex + 1) / totalItems) * 100}%` }}
              ></div>
           </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSaveAndNext} className="p-8 space-y-6">
           <div className="p-4 bg-white/5 rounded-xl border border-white/5 relative overflow-hidden">
              <div className="relative z-10">
                <p className="text-xs text-slate-500 font-bold uppercase mb-1">Event Name</p>
                <p className="text-xl font-black text-white">{currentItem.event_name}</p>
                <div className="flex gap-2 mt-2">
                  <div className="inline-block px-2 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-bold rounded">
                    {currentItem.show_time} Performance
                  </div>
                  {isHistorical && (
                    <div className="inline-flex items-center gap-1 px-2 py-1 bg-amber-500/20 text-amber-400 text-xs font-bold rounded border border-amber-500/30">
                      <History className="w-3 h-3" /> Historical Data
                    </div>
                  )}
                </div>
              </div>
              {isHistorical && (
                 <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Archive className="w-16 h-16 text-amber-500" />
                 </div>
              )}
           </div>

           {isHistorical && (
             <div className="text-xs text-slate-400 bg-slate-800 p-3 rounded-lg border border-white/5">
               This show ended over 30 days ago. It will be saved as <strong>Archived</strong> to keep your dashboard clean, but the AI will still learn from this data.
             </div>
           )}

           <div className="space-y-4">
              <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" /> Venue Name
                 </label>
                 <input 
                    required
                    type="text" 
                    value={venueName}
                    onChange={e => setVenueName(e.target.value)}
                    placeholder="e.g. Main Auditorium"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    autoFocus
                 />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1.5">
                       <Ticket className="w-3.5 h-3.5" /> Capacity
                    </label>
                    <input 
                       required
                       type="number" 
                       min="1"
                       value={capacity || ''}
                       onChange={e => setCapacity(Number(e.target.value))}
                       className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">Rev. Target (£)</label>
                    <input 
                       required
                       type="number" 
                       min="0"
                       value={revenueTarget || ''}
                       onChange={e => setRevenueTarget(Number(e.target.value))}
                       className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    />
                 </div>
              </div>

              {/* AI Metadata Section */}
              <div className="pt-2 border-t border-white/5">
                 <p className="text-[10px] font-bold text-indigo-400 uppercase mb-3 tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3 h-3" /> AI Classification
                 </p>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
                          <Tag className="w-3 h-3" /> Genre
                       </label>
                       <select
                          value={genre}
                          onChange={e => setGenre(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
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
                       <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Scale / Size</label>
                       <select
                          value={scale}
                          onChange={e => setScale(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                       >
                          <option value="Standard">Standard</option>
                          <option value="Blockbuster">Blockbuster</option>
                          <option value="Fringe">Fringe</option>
                       </select>
                    </div>
                 </div>
              </div>
           </div>

           <div className="pt-4 flex justify-between items-center">
              <button 
                type="button" 
                onClick={onClose} 
                className="text-slate-500 hover:text-white text-sm font-medium px-4 py-2"
              >
                 Skip Setup
              </button>
              <button 
                type="submit"
                disabled={isSaving}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                 {isSaving ? 'Saving...' : (currentIndex === totalItems - 1 ? 'Finish Setup' : 'Save & Next')}
                 {!isSaving && <ArrowRight className="w-4 h-4" />}
              </button>
           </div>
        </form>

      </div>
    </div>
  );
};

export default ShowOnboardingModal;
