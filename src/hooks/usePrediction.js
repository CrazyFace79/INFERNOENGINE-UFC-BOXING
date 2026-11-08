import { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { generatePrediction as runPrediction } from '@/services/predictionEngine';
import { useUserSettings } from '@/hooks/useUserSettings';

export const usePrediction = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { settings } = useUserSettings();

  const generatePrediction = async (eventData, sport) => {
    setLoading(true);
    try {
      // Use a timeout to prevent infinitely running predictions
      const predictionPromise = new Promise((resolve) => {
        // Use setTimeout to run prediction asynchronously, preventing UI blocking
        setTimeout(() => {
          const result = runPrediction(sport, eventData, settings);
          resolve(result);
        }, 50);
      });

      const result = await predictionPromise;

      if (!result) {
        throw new Error('Prediction engine returned null.');
      }
      
      return result;
    } catch (error) {
      console.error('Error generating prediction:', error);
      toast({
        title: 'Prediction Error',
        description: 'Failed to generate prediction. The AI model might be offline or encountered an error.',
        variant: 'destructive',
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { generatePrediction, loading };
};