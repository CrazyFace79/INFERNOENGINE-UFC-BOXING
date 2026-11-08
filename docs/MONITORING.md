# Monitoring and Logging Guide

This guide explains how to monitor the health of the Deadpool Betting Engine, track errors, and view logs.

## 1. Frontend Error Tracking

-   **Error Boundary:** The entire application is wrapped in a global `ErrorBoundary` component (`src/components/ErrorBoundary.jsx`). This component catches any rendering errors in the React tree, displays a user-friendly fallback UI, and prevents the entire application from crashing.
-   **Centralized Logging:** The `ErrorBoundary` uses a centralized logging service (`src/config/logging.js`) to record the error details.
-   **Supabase Logging:** If `ENABLE_REMOTE_LOGGING` is `true` (default), all critical errors are sent to the `app_logs` table in your Supabase database. This allows you to monitor frontend errors from a central location.

### How to View Frontend Logs

1.  Go to your Supabase Project Dashboard.
2.  Navigate to the **Table Editor**.
3.  Select the `app_logs` table.
4.  Here you can view, sort, and filter all logs sent from the frontend application, including errors, warnings, and informational messages.

## 2. Supabase API Monitoring

Supabase provides a built-in dashboard for monitoring API usage and performance.

1.  Go to your Supabase Project Dashboard.
2.  In the left sidebar, click on **Reports**.
3.  Here you can view:
    -   **API Usage:** Total number of API requests, broken down by type.
    -   **Response Times:** Average and p95/p99 response times for your API.
    -   **Error Rates:** The percentage of API requests that result in an error.

This is the first place you should look if users report that the application is slow or unresponsive. A spike in error rates or response times indicates a problem with your database or RLS policies.

## 3. Edge Function Monitoring

You can monitor the execution and logs of your Supabase Edge Functions directly from the dashboard.

1.  Go to your Supabase Project Dashboard.
2.  In the left sidebar, click on **Edge Functions**.
3.  Select the function you want to inspect.
4.  The **Logs** tab will show you the `console.log` output and any runtime errors for that specific function.

This is crucial for debugging functions that interact with third-party APIs.

## 4. Database Health

Supabase provides tools to monitor the health of your PostgreSQL database.

1.  Go to your Supabase Project Dashboard.
2.  In the left sidebar, click on **Database** > **Reports**.
3.  Here you can view reports on:
    -   **Index Hit Rate:** A low hit rate may indicate missing indexes and slow queries.
    -   **Cache Hit Rate:** Shows how effectively your database is using its cache.
    -   **Unused Indexes:** Identify indexes that can be removed to save space and improve write performance.

## 5. Setting Up Alerts

For proactive monitoring, you can set up alerts based on logs or metrics.

-   **Using Supabase Webhooks:** You can create a database trigger that sends a webhook to a service like Slack or PagerDuty whenever a new error is inserted into your `app_logs` table.
-   **Third-Party Services:** For more advanced monitoring, you can integrate a third-party logging service (like Logflare, which has native Supabase integration) to set up automated alerting for error spikes or performance degradation.