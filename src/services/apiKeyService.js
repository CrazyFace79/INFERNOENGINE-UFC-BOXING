import { supabase } from '@/lib/customSupabaseClient';
import { v4 as uuidv4 } from 'uuid';

class ApiKeyService {
    async getApiKeys() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        // This is a mock implementation. In a real scenario, keys would be associated with user_id.
        // For now, we fetch from the public `api_keys` table.
        const { data, error } = await supabase
            .from('api_keys')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    async createApiKey(name) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const newKey = `gme_${uuidv4().replace(/-/g, '')}`;
        
        // In a real app, you'd store a hash of the key, not the key itself.
        // For demonstration, we store the key directly.
        const { data, error } = await supabase
            .from('api_keys')
            .insert({
                service_name: name,
                api_key: newKey,
                // user_id: user.id // Would be included in a real implementation
            })
            .select()
            .single();

        if (error) throw error;
        
        // Return the key value this one time
        return { ...data, api_key: newKey };
    }

    async revokeApiKey(id) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { error } = await supabase
            .from('api_keys')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        return { success: true };
    }
}

export const apiKeyService = new ApiKeyService();