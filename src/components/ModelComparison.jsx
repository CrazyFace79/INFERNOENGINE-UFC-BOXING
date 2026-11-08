import React from 'react';
import { BarChart3 } from 'lucide-react';

const ModelComparison = () => {
    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-400" />
                Model Performance
            </h3>
            <div className="h-48 flex items-center justify-center text-center text-slate-500 bg-slate-900/50 rounded-md">
                <div>
                    <p>AI Model performance comparison chart coming soon.</p>
                    <p className="text-xs">This will show the accuracy and ROI of individual models in the ensemble.</p>
                </div>
            </div>
        </div>
    );
};

export default ModelComparison;