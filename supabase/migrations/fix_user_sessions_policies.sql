-- Fix user_sessions RLS policies - Add missing INSERT and UPDATE policies
-- Execute this in Supabase Dashboard → SQL Editor if you already created the table

-- Add INSERT policy
CREATE POLICY "Users can insert their own sessions"
  ON public.user_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add UPDATE policy
CREATE POLICY "Users can update their own sessions"
  ON public.user_sessions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
