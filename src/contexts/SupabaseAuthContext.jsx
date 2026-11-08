import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { getSettings } from '@/services/settingsService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userSettings, setUserSettings] = useState(null);

    useEffect(() => {
        const fetchInitialData = async (session) => {
            if (session?.user) {
                const settings = await getSettings(session.user.id);
                setUserSettings(settings);
            } else {
                setUserSettings(null);
            }
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        };

        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            await fetchInitialData(session);
        };

        getSession();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            await fetchInitialData(session);
        });

        return () => {
            subscription?.unsubscribe();
        };
    }, []);

    const value = {
        session,
        user,
        loading,
        isSimulationMode: userSettings?.simulation_mode ?? true,
        signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
        signUp: (email, password) => supabase.auth.signUp({ email, password }),
        signOut: () => supabase.auth.signOut(),
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};