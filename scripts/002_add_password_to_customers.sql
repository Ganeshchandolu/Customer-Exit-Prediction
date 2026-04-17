-- Add password column to customers table for LMS auth
ALTER TABLE public.customers 
ADD COLUMN IF NOT EXISTS password TEXT;

-- Security Note: In a production environment, passwords should be hashed (e.g., bcrypt).
-- For this simulation/demo, we might be storing them simply, but it's recommended to handle this securely.
