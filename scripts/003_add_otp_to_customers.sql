-- Add OTP columns to customers table
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS otp_code TEXT,
ADD COLUMN IF NOT EXISTS otp_expires_at TIMESTAMPTZ;

COMMENT ON COLUMN customers.otp_code IS 'Temporary 6-digit OTP code for login';
COMMENT ON COLUMN customers.otp_expires_at IS 'Expiration time for the OTP code';
