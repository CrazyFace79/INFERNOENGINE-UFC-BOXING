import { useState, useEffect, useCallback } from 'react';

// Stub hook since auth is removed.
// It provides default settings and simulates updating them locally.
export const useSettings = () => {
  const [settings, setSettings] = useState({
    simulation_mode: true,
    bankroll: 1000,
    kelly_fraction: 0.25,
    min_edge: 0.05,
    max_risk: 0.8,
  });
  const [loading, setLoading] = useState(false);

  const updateSettings = async (newSettings) => {
    setLoading(true);
    setSettings(prev => ({ ...prev, ...newSettings }));
    console.log("Settings updated locally (auth is disabled).", newSettings);
    setLoading(false);
    return true; // Simulate success
  };

  return {
    settings,
    updateSettings,
    loading,
    error: null,
    refresh: () => {}
  };
};