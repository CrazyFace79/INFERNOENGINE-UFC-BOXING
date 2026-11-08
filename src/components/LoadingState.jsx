import React from 'react';
import Spinner from './Spinner';

const LoadingState = ({ page = 'analyzer' }) => {
  if (page === 'dashboard') {
    return (
      <div className="p-8 space-y-8">
        {/* Skeleton for title */}
        <div className="h-10 w-1/3 bg-slate-800 rounded-md animate-pulse"></div>
        {/* Skeleton for stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-slate-800 rounded-xl animate-pulse"></div>
          <div className="h-32 bg-slate-800 rounded-xl animate-pulse"></div>
          <div className="h-32 bg-slate-800 rounded-xl animate-pulse"></div>
        </div>
        {/* Skeleton for sports cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="h-56 bg-slate-800 rounded-xl animate-pulse"></div>
          <div className="h-56 bg-slate-800 rounded-xl animate-pulse"></div>
          <div className="h-56 bg-slate-800 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  // Default skeleton for analyzer pages
  return (
    <div className="p-8 space-y-8">
        <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-800 rounded-lg animate-pulse"></div>
            <div className="space-y-2">
                <div className="h-8 w-64 bg-slate-800 rounded-md animate-pulse"></div>
                <div className="h-4 w-48 bg-slate-800 rounded-md animate-pulse"></div>
            </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
                <div className="h-8 w-48 bg-slate-800 rounded-md animate-pulse mb-4"></div>
                <div className="h-32 bg-slate-800 rounded-xl animate-pulse"></div>
                <div className="h-32 bg-slate-800 rounded-xl animate-pulse"></div>
            </div>
            <div className="space-y-4">
                <div className="h-8 w-48 bg-slate-800 rounded-md animate-pulse mb-4"></div>
                <div className="h-96 bg-slate-800 rounded-xl animate-pulse"></div>
            </div>
        </div>
    </div>
  );
};

export default LoadingState;