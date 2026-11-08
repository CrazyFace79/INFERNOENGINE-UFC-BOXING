import React from 'react';
import { Helmet } from 'react-helmet';
import { BellRing } from 'lucide-react';

const NotificationSettings = () => {
  return (
    <>
      <Helmet>
        <title>Notification Settings - God Mode Analyzer</title>
        <meta name="description" content="Configure your notification preferences." />
      </Helmet>
      <div className="p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <BellRing className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">Notification Settings</h1>
            <p className="text-slate-400">Manage how you receive alerts.</p>
          </div>
        </div>
        <div className="text-center text-slate-400 p-12 bg-slate-900 rounded-lg border border-slate-800">
          <p>Notification settings coming soon!</p>
        </div>
      </div>
    </>
  );
};

export default NotificationSettings;