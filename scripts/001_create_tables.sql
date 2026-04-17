-- Customer Exit Prediction System Database Schema

-- Profiles table for user management
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  company_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Customers table to track customers being monitored
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  company TEXT,
  segment TEXT DEFAULT 'standard',
  status TEXT DEFAULT 'active',
  subscription_tier TEXT DEFAULT 'basic',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "customers_select_own" ON public.customers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "customers_insert_own" ON public.customers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "customers_update_own" ON public.customers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "customers_delete_own" ON public.customers FOR DELETE USING (auth.uid() = user_id);

-- Customer behavior data for churn prediction
CREATE TABLE IF NOT EXISTS public.customer_behavior (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_count INTEGER DEFAULT 0,
  total_session_duration INTEGER DEFAULT 0,
  retry_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  feature_usage_score NUMERIC(5,2) DEFAULT 0,
  support_tickets INTEGER DEFAULT 0,
  days_since_last_activity INTEGER DEFAULT 0,
  login_frequency NUMERIC(5,2) DEFAULT 0,
  page_views INTEGER DEFAULT 0,
  bounce_rate NUMERIC(5,2) DEFAULT 0,
  actions_taken INTEGER DEFAULT 0,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.customer_behavior ENABLE ROW LEVEL SECURITY;

CREATE POLICY "behavior_select_own" ON public.customer_behavior FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "behavior_insert_own" ON public.customer_behavior FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "behavior_update_own" ON public.customer_behavior FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "behavior_delete_own" ON public.customer_behavior FOR DELETE USING (auth.uid() = user_id);

-- Churn predictions table
CREATE TABLE IF NOT EXISTS public.churn_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  risk_score NUMERIC(5,2) NOT NULL,
  risk_level TEXT NOT NULL,
  primary_factors JSONB DEFAULT '[]',
  recommended_actions JSONB DEFAULT '[]',
  predicted_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.churn_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "predictions_select_own" ON public.churn_predictions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "predictions_insert_own" ON public.churn_predictions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "predictions_update_own" ON public.churn_predictions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "predictions_delete_own" ON public.churn_predictions FOR DELETE USING (auth.uid() = user_id);

-- Retention actions taken
CREATE TABLE IF NOT EXISTS public.retention_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  action_description TEXT,
  status TEXT DEFAULT 'pending',
  outcome TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE public.retention_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "actions_select_own" ON public.retention_actions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "actions_insert_own" ON public.retention_actions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "actions_update_own" ON public.retention_actions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "actions_delete_own" ON public.retention_actions FOR DELETE USING (auth.uid() = user_id);

-- Auto-create profile trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
