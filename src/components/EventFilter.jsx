import React from 'react';
import { Filter } from 'lucide-react';

// This is a placeholder component. Full implementation would use shadcn/ui components
// like Select, DatePicker, etc., managed by the useEventFilters hook.

const EventFilter = ({ filters, onFilterChange }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
        <Filter className="w-5 h-5 text-slate-400" />
        <p className="font-semibold text-white">Filters:</p>
        <div className="flex gap-2">
            {['UFC', 'Football', 'NBA', 'All'].map(sport => (
                <button 
                    key={sport}
                    onClick={() => onFilterChange('sport', sport === 'All' ? null : sport.toLowerCase())}
                    className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${filters.sport === sport.toLowerCase() || (sport === 'All' && !filters.sport) ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                >
                    {sport}
                </button>
            ))}
        </div>
        <p className="text-slate-500 text-sm ml-auto">(More filters coming soon)</p>
    </div>
  );
};

export default EventFilter;