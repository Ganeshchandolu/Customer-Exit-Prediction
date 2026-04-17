-- Fix schema to match application code

-- Add name and company columns if they don't exist (for customers table)
DO $$
BEGIN
    -- Check if customer_name exists and rename it to name
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'customer_name') THEN
        ALTER TABLE public.customers RENAME COLUMN customer_name TO name;
    END IF;

    -- Add company column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'customers' AND column_name = 'company') THEN
        ALTER TABLE public.customers ADD COLUMN company TEXT;
    END IF;
END $$;
