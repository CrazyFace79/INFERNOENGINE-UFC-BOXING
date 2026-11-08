import { useState, useEffect, useCallback } from 'react';
import { useUpcomingEvents } from '@/hooks/useUpcomingEvents';
import { useUserSettings } from '@/hooks/useUserSettings';
import { jarvisService } from '@/services/jarvisService';

export const useJarvis = () => {
    const { events, loading: eventsLoading } = useUpcomingEvents();
    const { settings, loading: settingsLoading } = useUserSettings();
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const runAnalysis = useCallback(async () => {
        if (eventsLoading || settingsLoading || !events || !settings) {
            return;
        }
        
        setLoading(true);
        setError(null);
        try {
            const results = await jarvisService.findOpportunities(events, settings);
            setOpportunities(results);
        } catch (err) {
            console.error("JARVIS analysis failed:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [events, settings, eventsLoading, settingsLoading]);

    // Re-run analysis when events or settings change
    useEffect(() => {
        runAnalysis();
    }, [runAnalysis]);
    
    return { opportunities, loading, error, refetch: runAnalysis };
};