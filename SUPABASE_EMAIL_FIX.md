# How to Fix "Error sending magic link email" (Supabase 500 Error)

The generic "Error sending magic link email" message combined with the **500 Internal Server Error** (confirmed by our debug script) indicates that **Supabase is refusing to send emails** for your project. This is not a code issue, but a service configuration issue.

Here are the step-by-step solutions:

## Option 1: Check Rate Limits (Most Likely)
Supabase's free tier has strict limits on emails (e.g., 3-4 per hour for testing).

1.  Log in to your [Supabase Dashboard](https://supabase.com/dashboard).
2.  Select your project.
3.  Go to **Settings** (gear icon) -> **Authentication** -> **Rate Limits**.
4.  Check if you have hit any limits (they will often show in red).
5.  If you hit a limit, you must **wait** for it to reset (usually 1 hour).

## Option 2: Setup Custom SMTP (Recommended Fix)
The default Supabase email service is for testing only and is very unreliable. To fix this permanently, use your own email account (like Gmail) to send the emails.

1.  Go to **Settings** -> **Authentication** -> **Providers** -> **Email**.
2.  Toggle **Enable Custom SMTP** to **ON**.
3.  Fill in the details for **Gmail**:
    *   **Sender Email**: `your-email@gmail.com`
    *   **Sender Name**: `ChurnGuard`
    *   **Host**: `smtp.gmail.com`
    *   **Port**: `465`
    *   **User**: `your-email@gmail.com`
    *   **Password**: **Important:** You cannot use your normal password. You must generate an **App Password**:
        1.  Go to your [Google Account Security](https://myaccount.google.com/security).
        2.  Enable **2-Step Verification** if not already enabled.
        3.  Search for "**App passwords**".
        4.  Create one named "Supabase".
        5.  Copy that 16-character code into the Supabase **Password** field.
4.  Click **Save**.

Once this is done, Supabase will use your Gmail to send the OTPs, bypassing the blocked default service. The error should disappear immediately.
