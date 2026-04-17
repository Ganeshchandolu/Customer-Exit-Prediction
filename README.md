# Customer Exit Prediction System

## Setup Instructions

### 1. Database Setup (Supabase)

This project requires a Supabase database. If you see errors like "Could not find the table 'public.customers'", you need to run the database migration script.

1.  Go to your [Supabase Dashboard](https://supabase.com/dashboard).
2.  Select your project.
3.  Go to the **SQL Editor** (the icon looks like a terminal `>_`).
4.  Click **New Query**.
    > **Quick Link:** [Open SQL Editor for Project 'ndlsnquarcvkstxikvda'](https://supabase.com/dashboard/project/ndlsnquarcvkstxikvda/sql/new)
5.  Copy the contents of `scripts/001_create_tables.sql` from this project.
6.  Paste the SQL into the editor and click **Run**.

### 2. Environment Variables

Ensure you have a `.env.local` file with:

```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Run the Project

```bash
npm run dev
```
