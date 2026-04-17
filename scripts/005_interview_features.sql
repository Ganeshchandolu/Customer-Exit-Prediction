-- Phase 6: Interview-Ready Core ML Features
-- Adds exactly the 7 specific columns requested by the user for portfolio/interview readiness

DO $$ 
BEGIN
    -------------------------------------------------------------------
    -- 1. Customers Table Fields
    -------------------------------------------------------------------
    
    -- tenure (in months)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'tenure') THEN
        ALTER TABLE public.customers ADD COLUMN tenure INT DEFAULT 0;
    END IF;

    -- contract_type (Month-to-month, One year, Two year)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'contract_type') THEN
        ALTER TABLE public.customers ADD COLUMN contract_type TEXT DEFAULT 'Month-to-month';
    END IF;

    -------------------------------------------------------------------
    -- 2. Customer Behavior Table Fields
    -------------------------------------------------------------------
    
    -- usage_frequency
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'usage_frequency') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN usage_frequency INT DEFAULT 0;
    END IF;

    -- monthly_charges
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'monthly_charges') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN monthly_charges DECIMAL(10,2) DEFAULT 0.00;
    END IF;

    -- total_charges
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'total_charges') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN total_charges DECIMAL(10,2) DEFAULT 0.00;
    END IF;

    -- payment_method
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'payment_method') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN payment_method TEXT DEFAULT 'Electronic check';
    END IF;

    -- support_calls (actually, support_tickets is already in customer_behavior, but we can add support_calls explicitly or just re-use support_tickets)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'support_calls') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN support_calls INT DEFAULT 0;
    END IF;

END $$;
