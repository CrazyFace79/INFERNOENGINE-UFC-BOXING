import React, { useState, useEffect, useCallback, useContext } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { AuthContext } from '@/contexts/SupabaseAuthContext';
import logger from '@/utils/logger';

export function useUserSettings() {
  const authContext = useContext(AuthContext);
  
  // Guard against authContext being null if used outside of the provider
  const user = authContext ? authContext.user : null;

  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const defaultSettings = {
    bankroll: 1000,
    kelly_fraction: 0.25,
    simulation_mode: true,
  };

  const fetchSettings = useCallback(async () => {
    if (!user) {
      // Use local storage for non-authenticated users
      try {
        const localSettings = localStorage.getItem('userSettings');
        if (localSettings) {
          setSettings(JSON.parse(localSettings));
        } else {
          setSettings(defaultSettings);
        }
      } catch (error) {
        logger.error('Error reading settings from local storage:', error);
        setSettings(defaultSettings);
      }
      setLoading(false);
      return;
    }

    // Authenticated user logic
    setLoading(true);
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (error && error.code !== 'PGRST116') { // PGRST116: 'exact-one' fails
      logger.error('Error fetching user settings:', error);
    }
    
    if (data) {
      setSettings(data);
    } else {
      // No settings found, create initial ones
      const { data: newSettings, error: insertError } = await supabase
        .from('user_settings')
        .insert({ user_id: user.id, ...defaultSettings })
        .select()
        .single();
      
      if (insertError) {
        logger.error('Error creating initial user settings:', insertError);
        setSettings(defaultSettings);
      } else {
        setSettings(newSettings);
      }
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (authContext !== null) { // Only fetch when context is available
      fetchSettings();
    }
  }, [fetchSettings, authContext]);

  const updateSettings = async (newSettings) => {
    if (!user) {
      // Use local storage for non-authenticated users
      try {
        localStorage.setItem('userSettings', JSON.stringify(newSettings));
        setSettings(newSettings);
        return true;
      } catch (error) {
        logger.error('Error saving settings to local storage:', error);
        return false;
      }
    }

    // Authenticated user logic
    const { data, error } = await supabase
      .from('user_settings')
      .update(newSettings)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      logger.error('Error updating user settings:', error);
      return false;
    }
    
    setSettings(data);
    return true;
  };

  return { settings, loading, updateSettings };
}