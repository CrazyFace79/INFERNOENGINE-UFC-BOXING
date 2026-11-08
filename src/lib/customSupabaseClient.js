import { createClient } from '@supabase/supabase-js';

// Use environment variables with fallback to hardcoded values for development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hqccjjkcveyldfqkhueh.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxY2NqamtjdmV5bGRmcWtodWVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0NzkxNjQsImV4cCI6MjA3OTA1NTE2NH0.2zdCiiD6NE5R0Gp0nnPLi0Mfq9SJLzog5ndrcccJhrI';

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);