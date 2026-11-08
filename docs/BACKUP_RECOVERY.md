# Backup and Recovery Guide

This guide outlines the procedures for backing up your Supabase project and recovering from data loss.

## 1. Automated Backups (Supabase Pro Plan)

The easiest and most reliable way to manage backups is by using Supabase's built-in features, which are available on paid plans.

-   **Point-in-Time Recovery (PITR):** The Pro plan offers PITR, allowing you to restore your database to any specific moment within the last several days. This is the best defense against accidental data deletion or corruption.
-   **Daily Backups:** Supabase automatically takes daily backups of your database.

To manage these, go to your Supabase Dashboard > **Database** > **Backups**.

## 2. Manual Backups (All Plans)

Even on the free plan, you can and should perform regular manual backups.

### Method 1: Using the Supabase Dashboard

1.  Go to your Supabase Dashboard.
2.  Navigate to **Database** > **Backups**.
3.  Click **Create new backup**.
4.  This will generate a SQL dump of your database that you can download and store securely.

### Method 2: Using `pg_dump`

For automated or scripted backups, you can use the standard PostgreSQL tool `pg_dump`.

1.  **Find your Database Connection String:**
    -   Go to your Supabase Dashboard > **Project Settings** > **Database**.
    -   Under **Connection string**, copy the URI.

2.  **Run the `pg_dump` command:**