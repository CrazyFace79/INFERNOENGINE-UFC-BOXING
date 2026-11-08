import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

const NetworkStatus = () => {
  const isOnline = useNetworkStatus();

  if (isOnline) {
    return (
      <div className="flex items-center gap-2 text-green-400" title="Online">
        <Wifi className="w-4 h-4" />
        <span className="text-xs font-medium hidden sm:inline">Online</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-red-400" title="Offline">
      <WifiOff className="w-4 h-4" />
      <span className="text-xs font-medium hidden sm:inline">Offline</span>
    </div>
  );
};

export default NetworkStatus;