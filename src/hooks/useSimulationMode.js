import { useState, useEffect } from 'react';

/**
 * Hook to determine if the application is running in simulation mode.
 * In a real application, this would check for the presence of user-provided API keys.
 * For this version, it's hardcoded to `true`.
 * @returns {{isSimulationMode: boolean}}
 */
export const useSimulationMode = () => {
  // Stub implementation. Always returns true as we cannot check for real API keys securely on the frontend.
  const [isSimulationMode, setIsSimulationMode] = useState(true);

  useEffect(() => {
    // In a future implementation with a backend, we could fetch the API key status.
    // For now, we assume simulation mode is always active.
    setIsSimulationMode(true);
  }, []);

  return { isSimulationMode };
};