import React from "react";
import * as RRD from "react-router-dom";
import { Search, ChevronDown } from "lucide-react";

// Fix for environment where react-router-dom types are missing or mismatched
const { useNavigate } = RRD as any;

interface Props {
  events: string[];
}

const EventSelector: React.FC<Props> = ({ events }) => {
  const navigate = useNavigate();

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const eventName = e.target.value;
    if (eventName) {
      navigate(`/event/${encodeURIComponent(eventName)}`);
    }
  };

  return (
    <div className="relative group no-print w-full">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-4 w-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
      </div>
      <select
        onChange={handleSelect}
        className="block w-full pl-10 pr-10 py-2.5 bg-slate-900/50 backdrop-blur border border-white/10 rounded-xl text-sm font-medium text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-slate-900 appearance-none cursor-pointer hover:bg-slate-800 transition-all shadow-sm"
        defaultValue=""
      >
        <option value="" disabled className="bg-slate-900 text-slate-500">
          Jump to Event...
        </option>
        {events.map((evt, idx) => (
          <option
            key={`${evt}-${idx}`}
            value={evt}
            className="bg-slate-900 text-slate-200"
          >
            {evt}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <ChevronDown className="h-4 w-4 text-slate-500" />
      </div>
    </div>
  );
};

export default EventSelector;
