import { supabase } from '@/lib/customSupabaseClient';

/**
 * Service to track and update the outcomes of events.
 */
class OutcomeTracker {
    /**
     * Updates a prediction record with the outcome.
     * In a real system, this would be called by a backend process after an event concludes.
     * @param {string} predictionId - The ID of the prediction to update.
     * @param {string} outcome - 'WIN', 'LOSS', or 'PUSH'.
     * @param {number} profitLoss - The calculated profit or loss.
     * @returns {Promise<object>} The updated prediction record.
     */
    async updateOutcome(predictionId, outcome, profitLoss) {
        const { data, error } = await supabase
            .from('predictions')
            .update({
                outcome: outcome,
                profit_loss: profitLoss,
                status: 'COMPLETED'
            })
            .eq('id', predictionId)
            .select()
            .single();

        if (error) {
            console.error("Error updating outcome:", error);
            throw error;
        }

        return data;
    }
}

export const outcomeTracker = new OutcomeTracker();