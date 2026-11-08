/**
 * Generic error handler for Supabase queries.
 * @param {object} error - The error object from Supabase.
 * @param {string} context - A string describing the context of the error.
 */
export const handleSupabaseError = (error, context) => {
    if (error) {
        console.error(`Supabase error in ${context}:`, error.message);
        throw new Error(`Supabase error in ${context}: ${error.message}`);
    }
};

/**
 * A helper function to create a Supabase client.
 * In this project, the client is already initialized in `customSupabaseClient.js`,
 * but this is a good pattern for other projects.
 * This file is mostly for documenting patterns.
 */

// Example RLS Policies (for documentation - not executable here)
/*
-- Allow users to read their own settings
CREATE POLICY "Allow individual read access"
ON public.user_settings FOR SELECT
USING (auth.uid() = user_id);

-- Allow users to update their own settings
CREATE POLICY "Allow individual update access"
ON public.user_settings FOR UPDATE
USING (auth.uid() = user_id);

-- Allow users to read all predictions (if public) or just their own
CREATE POLICY "Allow read access to predictions"
ON public.predictions FOR SELECT
USING (auth.uid() = user_id);
*/

export const supabaseHelpers = {};