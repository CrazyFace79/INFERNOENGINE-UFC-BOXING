# API Integration Guide

This guide provides instructions for replacing the mock data services with real API data feeds. The Deadpool Betting Engine is designed to be data-agnostic, allowing for straightforward integration with various sports data providers.

## 1. Choose Your API Providers

You will need API keys for one or more sports data providers. Popular choices include:

-   **The Odds API:** Provides odds from multiple bookmakers.
-   **Sportradar:** Comprehensive stats and odds for numerous sports.
-   **Stats Perform:** Deep statistical data and real-time feeds.

Choose providers that cover the sports you want to enable (UFC, Football, NBA, etc.) and offer the necessary data points (stats, odds, schedules, injury reports).

## 2. Store API Keys Securely

**NEVER** hardcode API keys in your frontend code. Use Supabase Secrets to store them securely.

1.  Navigate to your Supabase Project Dashboard.
2.  Go to **Project Settings** > **Edge Functions**.
3.  In the "Secrets" section, add a new secret for each API key (e.g., `ODDS_API_KEY`, `SPORTRADAR_UFC_KEY`).

## 3. Create Supabase Edge Functions for Data Syncing

The recommended architecture is to have serverless functions that fetch data from APIs and cache it in your Supabase database. This prevents exposing API keys on the client and reduces redundant API calls.

### Example: `sync-ufc` Edge Function (`/supabase/functions/sync-ufc/index.ts`)