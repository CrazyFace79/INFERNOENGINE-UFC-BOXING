import { supabase } from '@/lib/customSupabaseClient';

/**
 * Service to track predictions made by the user or system.
 */
class PredictionTracker {
    /**
     * Saves a new prediction to the database.
     * @param {object} predictionData - The data for the new prediction.
     * @returns {Promise<object>} The saved prediction record.
     */
    async savePrediction(predictionData) {
        const { data, error } = await supabase
            .from('predictions')
            .insert([predictionData])
            .select()
            .single();

        if (error) {
            console.error("Error saving prediction:", error);
            throw error;
        }

        return data;
    }

    /**
     * Fetches all predictions for the current user.
     * @returns {Promise<Array<object>>} A list of all prediction records.
     */
    async getPredictions() {
        const { data, error } = await supabase
            .from('predictions')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching predictions:", error);
            throw error;
        }

        return data || [];
    }
}

export const predictionTracker = new PredictionTracker();