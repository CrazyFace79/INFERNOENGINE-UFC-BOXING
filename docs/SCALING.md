# Scaling Guide

This guide provides strategies for scaling the Deadpool Betting Engine to handle increased user traffic and data processing loads.

## 1. Scaling the Database

Supabase's PostgreSQL database is the core of the application. As traffic grows, database performance can become a bottleneck.

-   **Upgrade Your Compute Add-On:** The easiest way to scale is to upgrade your Supabase project's compute instance. This provides more CPU, RAM, and IOPS (I/O Operations Per Second). This can be done with zero downtime from your Supabase project dashboard.
-   **Optimize Queries:**
    -   Use the `pg_stat_statements` extension in Supabase to identify slow or frequently run queries.
    -   Ensure all columns that are frequently used in `WHERE` clauses, `JOIN` conditions, or `ORDER BY` clauses are properly indexed. Use the **Database Reports** in the Supabase dashboard to check your index hit rate.
-   **Connection Pooling:** Supabase includes PgBouncer for connection pooling. Ensure you are using the connection pooler connection string for your serverless functions to avoid exhausting the database's connection limit.
-   **Read Replicas (Enterprise Plan):** For read-heavy applications, you can add read replicas to distribute the load. Write operations go to the primary database, while read operations can be spread across multiple replicas.

## 2. Scaling Edge Functions

Edge Functions are designed to be highly scalable, but there are limits and best practices to consider.

-   **Optimize Function Performance:**
    -   Keep your functions small and focused on a single task.
    -   Minimize cold start times by keeping dependencies to a minimum.
    -   Use efficient data structures and algorithms.
-   **Asynchronous Operations:** For long-running tasks (like syncing a large amount of data from a third-party API), do not wait for the task to complete within a single function invocation. Instead, use a queue-based system:
    1.  An initial Edge Function receives the request and adds a job to a message queue (e.g., a dedicated Supabase table).
    2.  A separate, scheduled Edge Function (or a background worker) processes jobs from the queue.
-   **Payload Size:** Be mindful of the payload size limits for Edge Function invocations and responses.

## 3. Scaling Authentication

Supabase Auth is built to handle millions of users and is highly scalable.

-   **Monitor Auth Limits:** Keep an eye on the MAU (Monthly Active Users) limit for your Supabase plan.
-   **Social Logins:** Offload password management and improve user experience by implementing social login providers (Google, GitHub, etc.).

## 4. Frontend & Caching

-   **CDN for Static Assets:** Your frontend, being a static Vite build, is served via a Content Delivery Network (CDN) by default when deployed on platforms like Vercel or Netlify. This is extremely scalable.
-   **Client-Side Caching:** The application implements a simple in-memory cache (`src/utils/cache.js`) to reduce redundant requests for data that doesn't change frequently (e.g., sport event lists).
-   **Data Caching in Edge Functions:** For data fetched from third-party APIs, implement a caching layer. Before fetching from the external API, check if you have a recent, valid copy of the data in a dedicated Supabase table or in Supabase Storage. This reduces API costs and improves response times.

## 5. General Architecture for High Traffic

-   **Decouple Services:** The use of Edge Functions and a central database already provides a good degree of decoupling.
-   **Use a Queue:** As mentioned, a message queue is essential for handling asynchronous tasks reliably at scale.
-   **Monitor Everything:** Use the tools outlined in the **[Monitoring Guide](./MONITORING.md)** to keep a close eye on all parts of your system. Proactive monitoring is key to identifying scaling bottlenecks before they become critical issues.