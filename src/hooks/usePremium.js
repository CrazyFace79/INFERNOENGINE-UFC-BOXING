import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { subscriptionService } from '@/services/subscriptionService';

/**
 * A hook to check the user's premium subscription status.
 * @returns {{ isPremium: boolean, tier: string, loading: boolean }}
 */
export const usePremium = () => {
  const { user } = useAuth();
  const [isPremium, setIsPremium] = useState(false);
  const [tier, setTier] = useState('free');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      setIsPremium(false);
      setTier('free');
      return;
    }

    const checkSubscription = async () => {
      setLoading(true);
      const subscription = await subscriptionService.getUserSubscription(user.id);
      if (subscription && subscription.status === 'active' && subscription.tier === 'pro') {
        setIsPremium(true);
        setTier(subscription.tier);
      } else {
        setIsPremium(false);
        setTier('free');
      }
      setLoading(false);
    };

    checkSubscription();
  }, [user]);

  return { isPremium, tier, loading };
};