import React from 'react';
import { AlertTriangle } from 'lucide-react';

const SharpActionAlert = ({ market }) => {
  return (
    <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 rounded-lg p-4 flex items-start gap-4 mt-4">
      <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
      <div>
        <h4 className="font-bold">Sharp Action Detected</h4>
        <p className="text-sm text-yellow-400">Significant line movement detected in the {market} market. This could indicate sharp money coming in.</p>
      </div>
    </div>
  );
};

export default SharpActionAlert;