import { useState, useEffect, useCallback } from 'react';
import { dataQualityService } from '@/services/dataQualityService';

/**
 * Hook to check and report data quality for a given sport or event.
 * @param {string} sport - The sport to check data quality for.
 * @param {object} event - The specific event to check.
 * @returns {{quality: {score: number, missingItems: Array}, loading: boolean, checkQuality: Function}}
 */
export const useDataQuality = (sport, event) => {
  const [quality, setQuality] = useState({ score: 100, missingItems: [] });
  const [loading, setLoading] = useState(false);

  const checkQuality = useCallback(async () => {
    if (!sport || !event) return;

    setLoading(true);
    // In a real app, this would be an async call to the service.
    // Here we simulate it synchronously for the mock environment.
    const qualityReport = dataQualityService.runFullCheck(sport, event);
    
    setQuality({
      score: qualityReport.overallScore,
      missingItems: qualityReport.incompleteItems,
    });
    
    setLoading(false);
  }, [sport, event]);

  useEffect(() => {
    // Initial check when component mounts or dependencies change
    checkQuality();
  }, [checkQuality]);

  return { quality, loading, checkQuality };
};