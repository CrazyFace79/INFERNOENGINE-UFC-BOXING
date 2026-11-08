import React from 'react';
import { Settings } from 'lucide-react';

const AlertSettings = () => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl">
      <div className="p-4 border-b border-slate-800 flex items-center gap-3">
        <Settings className="w-5 h-5 text-slate-400" />
        <h3 className="font-bold text-white">Alert Preferences</h3>
      </div>
      <div className="p-6 text-center text-slate-500">
        <p>In-depth notification settings coming soon!</p>
        <p className="text-sm">You will be able to configure alerts by type, sport, and delivery method (in-app, push, email).</p>
      </div>
    </div>
  );
};

export default AlertSettings;