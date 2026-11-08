# API Keys Setup Guide

The Deadpool Betting Engine is designed to ingest data from various third-party sports data APIs. To move from "Simulation Mode" to a live data environment, you must obtain API keys and configure the application to use them.

**Security First:** All API keys are sensitive credentials. They must **NEVER** be stored in the frontend code. The correct and only supported method is to store them as **Supabase Secrets** and access them via **Supabase Edge Functions**.

## Step 1: Obtain API Keys

You will need to register with one or more sports data providers to get API keys. Here are some popular options:

-   **The Odds API:** Excellent for getting betting odds from multiple bookmakers.
-   **Sportradar:** Provides deep statistical data, real-time feeds, and odds for many sports.
-   **Stats Perform:** Another professional-grade source for sports data.

Choose providers that cover the sports you wish to analyze (UFC, Football, NBA, etc.).

## Step 2: Store Keys in Supabase Secrets

1.  Navigate to your Supabase Project Dashboard.
2.  In the left sidebar, go to **Project Settings** > **Edge Functions**.
3.  In the **Secrets** section, click **Add new secret**.
4.  Create a secret for each API key you have. Use clear, uppercase names.

**Example Secrets:**

| Name                  | Value                                  | Description                               |
| --------------------- | -------------------------------------- | ----------------------------------------- |
| `ODDS_API_KEY`        | `your_actual_odds_api_key`             | API key for The Odds API.                 |
| `SPORTRADAR_UFC_KEY`  | `your_sportradar_ufc_key`              | API key for Sportradar's UFC data feed.   |
| `SPORTRADAR_NBA_KEY`  | `your_sportradar_nba_key`              | API key for Sportradar's NBA data feed.   |

## Step 3: Create Edge Functions to Use Keys

The frontend application calls Supabase Edge Functions, which then act as a secure proxy to fetch data from the third-party APIs. This prevents your keys from ever being exposed to the client's browser.

Refer to the **[Edge Functions Setup Guide](./EDGE_FUNCTIONS_SETUP.md)** for detailed instructions on how to create, develop, and deploy these functions.

### Example Edge Function (`sync-ufc-data`)

This function would fetch data from Sportradar, using the secret key, and store it in your Supabase database.