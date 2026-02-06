-- Fix overly permissive RLS policy for system_logs INSERT
DROP POLICY IF EXISTS "System can insert logs" ON public.system_logs;

-- Only authenticated users or service role can insert logs
CREATE POLICY "Authenticated users can insert own logs"
ON public.system_logs FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL OR auth.role() = 'service_role');