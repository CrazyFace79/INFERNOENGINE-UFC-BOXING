import React from 'react';
import { ArrowDownUp } from 'lucide-react';

// Placeholder component
const EventSort = ({ sort, onSortChange }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
        <ArrowDownUp className="w-5 h-5 text-slate-400" />
        <p className="font-semibold text-white">Sort By:</p>
         <div className="flex gap-2">
            {['Date', 'Sport', 'Odds'].map(criteria => (
                <button 
                    key={criteria}
                    className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${sort.by === criteria.toLowerCase() ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                    onClick={() => onSortChange('by', criteria.toLowerCase())}
                >
                    {criteria}
                </button>
            ))}
        </div>
        <p className="text-slate-500 text-sm ml-auto">(More sort options coming)</p>
    </div>
  );
};

export default EventSort;