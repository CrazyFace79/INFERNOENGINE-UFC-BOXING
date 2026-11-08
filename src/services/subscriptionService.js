import { supabase } from '@/lib/customSupabaseClient';

/**
 * Service for managing user subscriptions.
 */
class SubscriptionService {
  /**
   * Gets the active subscription for a user.
   * @param {string} userId - The user's ID.
   * @returns {Promise<object|null>} The user's subscription or null.
   */
  async getUserSubscription(userId) {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .in('status', ['active', 'trialing'])
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
      console.error('Error fetching subscription:', error);
      return null;
    }
    
    return data;
  }
}

export const subscriptionService = new SubscriptionService();