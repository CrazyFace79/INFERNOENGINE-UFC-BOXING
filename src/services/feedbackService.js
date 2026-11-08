import { supabase } from '@/lib/customSupabaseClient';

export const saveFeedback = async (feedbackData) => {
    const { data, error } = await supabase
        .from('user_feedback')
        .insert([feedbackData])
        .select()
        .single();

    if (error) {
        console.error('Error saving feedback:', error);
        throw error;
    }
    return data;
};

export const getFeedback = async (predictionId) => {
    const { data, error } = await supabase
        .from('user_feedback')
        .select('*')
        .eq('prediction_id', predictionId);

    if (error) {
        console.error('Error fetching feedback:', error);
        throw error;
    }
    return data;
};