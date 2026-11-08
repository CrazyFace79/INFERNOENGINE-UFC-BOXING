import { supabase } from '@/lib/customSupabaseClient';
import { ufcFighters } from '@/mock/ufc';
import { footballTeams } from '@/mock/football';
import { nbaTeams } from '@/mock/nba';

class DataSyncService {
    async _syncData(tableName, data, select = '*') {
        if (!data || data.length === 0) {
            return { message: `No data provided for ${tableName}.`, records_added: 0, records_updated: 0 };
        }

        // In a real app, we'd use upsert with a conflict resolution column (e.g., api_id)
        // For this mock sync, we'll just clear and insert. THIS IS NOT FOR PRODUCTION.
        const { error: deleteError } = await supabase.from(tableName).delete().neq('id', '00000000-0000-0000-0000-000000000000'); // A dummy condition to delete all
        if (deleteError) throw new Error(`Failed to clear ${tableName}: ${deleteError.message}`);

        const { data: insertedData, error: insertError } = await supabase.from(tableName).insert(data).select(select);
        if (insertError) throw new Error(`Failed to insert data into ${tableName}: ${insertError.message}`);

        return {
            message: `Successfully synced ${insertedData.length} records to ${tableName}.`,
            records_added: insertedData.length,
            records_updated: 0, // Simplification for mock
        };
    }

    async syncUFCData() {
        // This is a simplified mapping. A real one would be more robust.
        const fightersToInsert = ufcFighters.map(f => ({
            id: f.id,
            first_name: f.name.split(' ')[0],
            last_name: f.name.split(' ').slice(1).join(' '),
            nickname: f.nickname,
            // other stats would be mapped to a separate fight_stats table
        }));
        return this._syncData('ufc_fighters', fightersToInsert, 'id, first_name, last_name');
    }

    async syncFootballData() {
        const teamsToInsert = footballTeams.map(t => ({
            id: t.id,
            team_name: t.name,
            country: t.country,
            logo_url: t.logoUrl,
        }));
        return this._syncData('football_teams', teamsToInsert, 'id, team_name');
    }

    async syncNBAData() {
        const teamsToInsert = nbaTeams.map(t => ({
            id: t.id,
            team_name: t.name,
            abbreviation: t.abbreviation,
            conference: t.conference,
            logo_url: t.logoUrl,
        }));
        return this._syncData('nba_teams', teamsToInsert, 'id, team_name');
    }
}

export const dataSyncService = new DataSyncService();