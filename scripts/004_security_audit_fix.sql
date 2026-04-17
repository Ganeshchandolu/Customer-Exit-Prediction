-- Supabase Security Audit & Fix Script
-- Run this in your Supabase SQL Editor to resolve "Missing RLS" or "Insecure Policy" errors.

-- 1. Ensure RLS is enabled on all tables in the public schema
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.customer_behavior ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.churn_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.retention_actions ENABLE ROW LEVEL SECURITY;

-- 2. Prevent Public/Anonymous access (Restrictive posture)
-- This ensures that NO ONE can access data unless a specific policy allows it.
-- (Supabase default is to deny all when RLS is enabled and no policies exist)

-- 3. Standardize Policies
-- We'll drop and recreate them to ensure they are exactly as needed.

-- PROTECT PROFILES
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- PROTECT USERS (if exists in public schema)
DROP POLICY IF EXISTS "users_select_own" ON public.users;
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "users_delete_own" ON public.users;

CREATE POLICY "users_select_own" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "users_delete_own" ON public.users FOR DELETE USING (auth.uid() = id);

-- PROTECT CUSTOMERS
DROP POLICY IF EXISTS "customers_select_own" ON public.customers;
DROP POLICY IF EXISTS "customers_insert_own" ON public.customers;
DROP POLICY IF EXISTS "customers_update_own" ON public.customers;
DROP POLICY IF EXISTS "customers_delete_own" ON public.customers;

CREATE POLICY "customers_select_own" ON public.customers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "customers_insert_own" ON public.customers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "customers_update_own" ON public.customers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "customers_delete_own" ON public.customers FOR DELETE USING (auth.uid() = user_id);

-- PROTECT CUSTOMER BEHAVIOR
DROP POLICY IF EXISTS "behavior_select_own" ON public.customer_behavior;
DROP POLICY IF EXISTS "behavior_insert_own" ON public.customer_behavior;
DROP POLICY IF EXISTS "behavior_update_own" ON public.customer_behavior;
DROP POLICY IF EXISTS "behavior_delete_own" ON public.customer_behavior;

CREATE POLICY "behavior_select_own" ON public.customer_behavior FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "behavior_insert_own" ON public.customer_behavior FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "behavior_update_own" ON public.customer_behavior FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "behavior_delete_own" ON public.customer_behavior FOR DELETE USING (auth.uid() = user_id);

-- PROTECT CHURN PREDICTIONS
DROP POLICY IF EXISTS "predictions_select_own" ON public.churn_predictions;
DROP POLICY IF EXISTS "predictions_insert_own" ON public.churn_predictions;
DROP POLICY IF EXISTS "predictions_update_own" ON public.churn_predictions;
DROP POLICY IF EXISTS "predictions_delete_own" ON public.churn_predictions;

CREATE POLICY "predictions_select_own" ON public.churn_predictions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "predictions_insert_own" ON public.churn_predictions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "predictions_update_own" ON public.churn_predictions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "predictions_delete_own" ON public.churn_predictions FOR DELETE USING (auth.uid() = user_id);

-- PROTECT RETENTION ACTIONS
DROP POLICY IF EXISTS "actions_select_own" ON public.retention_actions;
DROP POLICY IF EXISTS "actions_insert_own" ON public.retention_actions;
DROP POLICY IF EXISTS "actions_update_own" ON public.retention_actions;
DROP POLICY IF EXISTS "actions_delete_own" ON public.retention_actions;

CREATE POLICY "actions_select_own" ON public.retention_actions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "actions_insert_own" ON public.retention_actions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "actions_update_own" ON public.retention_actions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "actions_delete_own" ON public.retention_actions FOR DELETE USING (auth.uid() = user_id);

-- 4. Final Verification Query
-- This query lists any tables in 'public' that still have RLS disabled.
-- If this returns results, you should investigate those tables manually.
SELECT tablename 
FROM pg_tables 
WHERE schemaname = 'public' 
AND rowsecurity = false;
