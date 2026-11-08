# Supabase Setup Guide

This guide walks you through setting up a new Supabase project for the Deadpool Betting Engine.

## Step 1: Create a Supabase Project

1.  Go to [supabase.com](https://supabase.com/) and sign in.
2.  Click **New project**.
3.  Choose an organization, give your project a name (e.g., `deadpool-engine`), and generate a secure database password.
4.  Select a region that is geographically close to your users.
5.  Click **Create new project**. Wait for the project to be provisioned.

## Step 2: Get API Credentials

Once your project is ready, you need to get the API URL and `anon` key.

1.  In your Supabase project dashboard, go to **Project Settings** (the gear icon in the left sidebar).
2.  Click on the **API** tab.
3.  Under **Project API keys**, you will find:
    -   `URL`: This is your `VITE_SUPABASE_URL`.
    -   `anon` / `public`: This is your `VITE_SUPABASE_ANON_KEY`.
4.  Copy these values and place them in a `.env` file in your project root. See the **[Environment Variables Guide](./ENVIRONMENT_VARIABLES.md)** for more details.

## Step 3: Run Database Migrations

The application requires a specific database schema, including tables, policies, and triggers.

1.  Navigate to the **SQL Editor** in your Supabase dashboard.
2p. Click **+ New query**.
3.  Open the `src/config/supabaseSchema.sql` file from this repository.
4.  Copy the entire content of the SQL file.
5.  Paste the content into the Supabase SQL Editor.
6.  Click **RUN**.

This will create all the necessary tables (`user_settings`, `predictions`, `subscriptions`, etc.) and apply the required Row Level Security (RLS) policies.

## Step 4: Configure Row Level Security (RLS)

The SQL script from the previous step should have already enabled RLS and created the necessary policies. It's a good practice to verify this.

1.  In your Supabase dashboard, go to **Authentication** > **Policies**.
2.  Select a table, for example, `predictions`.
3.  You should see a policy named `"Allow users to manage their own predictions"`.
4p. Confirm that **RLS is enabled** for the table. If it's not, enable it.
5.  Repeat this check for other user-specific tables like `user_settings` and `subscriptions`.

**Why is RLS important?** RLS is the core of Supabase's security model. It ensures that users can only access and modify their own data, even though they are using a public `anon` key. Without RLS, any user could read or write any other user's data.

## Step 5: Set Up Auth Hooks

The application needs to perform an action whenever a new user signs up (e.g., create their default settings). This is handled by a database trigger and function.

1.  The `handle_new_user` function and its corresponding trigger on the `auth.users` table are included in the `supabaseSchema.sql` file.
2.  You can verify its existence by going to **Database** > **Triggers**. You should see a trigger named `on_auth_user_created`.

This completes the Supabase project setup. Your application should now be able to connect to the database, and users should be able to sign up and interact with their own data securely.