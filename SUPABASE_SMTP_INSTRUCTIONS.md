# Supabase SMTP Configuration Guide

Use these exact settings in your Supabase Dashboard to fix the email error.

**Location:**  
`Settings` (Gear Icon) -> `Authentication` -> `Providers` -> `Email`

**Action:**  
Toggle **Enable Custom SMTP** to **ON**.

**Fill in these fields:**

| Field | Value To Enter |
| :--- | :--- |
| **Sender Email** | `your-gmail-address@gmail.com` (e.g. `ganeshchandolu9@gmail.com`) |
| **Sender Name** | `ChurnGuard` |
| **Host** | `smtp.gmail.com` |
| **Port** | `465` |
| **Minimum TLS Version** | `TPS1.2` (Default is fine) |
| **User** | `your-gmail-address@gmail.com` (SAME as Sender Email) |
| **Password** | **[PASTE THE 16-CHARACTER APP PASSWORD HERE]** |

**Final Step:**
Click **Save** at the bottom right.

---
**Note:** Do not use your normal Gmail login password in the "Password" field. Only use the 16-character code you just generated from Google.
