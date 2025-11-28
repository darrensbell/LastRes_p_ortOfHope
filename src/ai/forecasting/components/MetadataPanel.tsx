import React, { useState } from 'react';
import { Tag } from 'lucide-react';
import { ShowMetadata } from '../../../types';
import { saveShowMetadata } from '../../../services/analytics/benchmarks';

interface Props {
  eventName: string;
  currentMeta: ShowMetadata | null;
  onSave: (meta: ShowMetadata) => void;
}

const MetadataPanel: React.FC<Props> = ({ eventName, currentMeta, onSave }) => {
  const [genre, setGenre] = useState<ShowMetadata['genre']>(currentMeta?.genre || 'Musical');
  const [scale, setScale] = useState<ShowMetadata['scale']>(currentMeta?.scale || 'Standard');

  const handleSave = async () => {
    const meta: ShowMetadata = {
        event_name: decodeURIComponent(eventName),
        genre: genre,
        scale: scale,
        rating: 0
    };
    await saveShowMetadata(meta);
    onSave(meta);
  };

  return (
     <div className="bg-slate-900 border border-indigo-500/30 p-6 rounded-xl flex flex-col md:flex-row gap-6 items-center justify-between mt-6">
        <div className="flex items-start gap-3">
           <Tag className="w-5 h-5 text-indigo-400 mt-1" />
           <div>
              <h3 className="text-white font-bold">Classification Required</h3>
              <p className="text-sm text-slate-400">Tagging this show allows the AI to compare it against historical benchmarks.</p>
           </div>
        </div>
        <div className="flex gap-3">
           <select 
              value={genre} 
              onChange={e => setGenre(e.target.value as ShowMetadata['genre'])}
              className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
           >
              <option value="Musical">Musical</option>
              <option value="Play">Play</option>
              <option value="Comedy">Comedy</option>
              <option value="Concert">Concert</option>
              <option value="Family">Family</option>
              <option value="Other">Other</option>
           </select>
           <select 
              value={scale} 
              onChange={e => setScale(e.target.value as ShowMetadata['scale'])}
              className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500"
           >
              <option value="Standard">Standard</option>
              <option value="Blockbuster">Blockbuster</option>
              <option value="Fringe">Fringe</option>
           </select>
           <button 
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg text-sm hover:bg-indigo-500"
           >
              Save & Re-Forecast
           </button>
        </div>
     </div>
  );
};

export default MetadataPanel;