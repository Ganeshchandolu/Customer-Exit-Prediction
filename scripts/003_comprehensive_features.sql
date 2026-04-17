-- Migration: Add Comprehensive Customer Exit Prediction Features
-- This script adds over 20 new fields across 10 ML feature categories to power the churn prediction engine.

---------- Step 1: Update Customers Table ----------
-- 1. Customer Demographics & Account Information
DO $$ 
BEGIN
    -- Age
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'age') THEN
        ALTER TABLE public.customers ADD COLUMN age INT;
    END IF;

    -- Gender
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'gender') THEN
        ALTER TABLE public.customers ADD COLUMN gender TEXT;
    END IF;

    -- Location
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'location') THEN
        ALTER TABLE public.customers ADD COLUMN location TEXT;
    END IF;

    -- Occupation
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'occupation') THEN
        ALTER TABLE public.customers ADD COLUMN occupation TEXT;
    END IF;

    -- Subscription Type (Basic/Premium/Enterprise)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'subscription_type') THEN
        ALTER TABLE public.customers ADD COLUMN subscription_type TEXT;
    END IF;

    -- Contract Duration (Months)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'contract_duration_months') THEN
        ALTER TABLE public.customers ADD COLUMN contract_duration_months INT;
    END IF;
END $$;


---------- Step 2: Update Customer Behavior Table ----------
-- 3-9. Usage, Transactions, Support, Feedback, Engagement, Competitive, Derived
DO $$ 
BEGIN
    -- Feature usage score (Percentage)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'feature_usage_score') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN feature_usage_score INT DEFAULT 0;
    END IF;

    -- Purchase frequency (Total transactions)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'purchase_frequency') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN purchase_frequency INT DEFAULT 0;
    END IF;

    -- Payment delays (Count)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'payment_delays') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN payment_delays INT DEFAULT 0;
    END IF;

    -- Total spending (Currency Amount)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'total_spending') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN total_spending DECIMAL(10,2) DEFAULT 0.00;
    END IF;

    -- Refunds or cancellations (Count)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'refunds_count') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN refunds_count INT DEFAULT 0;
    END IF;

    -- Number of complaints
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'complaints_count') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN complaints_count INT DEFAULT 0;
    END IF;

    -- Resolution time (Average Days)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'avg_resolution_time_days') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN avg_resolution_time_days DECIMAL(5,2) DEFAULT 0.00;
    END IF;

    -- Satisfaction (CSAT 1-5)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'satisfaction_score') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN satisfaction_score INT;
    END IF;

    -- NPS Score (-100 to 100)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'nps_score') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN nps_score INT;
    END IF;

    -- Email open rate (Percentage)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'email_open_rate') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN email_open_rate DECIMAL(5,2) DEFAULT 0.00;
    END IF;

    -- Notification response rate (Percentage)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'notification_response_rate') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN notification_response_rate DECIMAL(5,2) DEFAULT 0.00;
    END IF;

    -- Offer participation rate (Percentage)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'offer_participation_rate') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN offer_participation_rate DECIMAL(5,2) DEFAULT 0.00;
    END IF;

    -- Competitor risk / Better offers (Boolean)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'competitor_risk_flag') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN competitor_risk_flag BOOLEAN DEFAULT FALSE;
    END IF;

    -- Activity drop percentage
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customer_behavior' AND column_name = 'activity_drop_percentage') THEN
        ALTER TABLE public.customer_behavior ADD COLUMN activity_drop_percentage DECIMAL(5,2) DEFAULT 0.00;
    END IF;
END $$;
