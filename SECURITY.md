# Security Best Practices

This document outlines the security model and best practices for the Deadpool Betting Engine.

## 1. Authentication & Authorization

-   **Provider:** Authentication is handled by **Supabase Auth**. It provides secure user management, password hashing, and session handling out of the box.
-   **Row Level Security (RLS):** All sensitive database tables (e.g., `user_settings`, `predictions`) have RLS policies enabled. These policies ensure that users can only access and modify their own data. The policies are defined in `src/config/supabaseSchema.sql`.
-   **Session Management:** User sessions are managed via secure, HTTP-only cookies by default when using Supabase, which helps mitigate XSS attacks trying to steal session tokens.

## 2. API Key Management

**CRITICAL: NEVER expose secret API keys on the client side.**

-   **Storage:** All third-party API keys (e.g., for sports data providers) **MUST** be stored as **Supabase Secrets**. They should never be included in the frontend code or environment variables prefixed with `VITE_`.
-   **Usage:** API keys should only be accessed from within **Supabase Edge Functions**. The frontend should call these Edge Functions, which then act as a secure proxy to the third-party APIs. This prevents keys from ever being sent to the user's browser.

See `API_INTEGRATION.md` for a detailed guide on this architecture.

## 3. Input Validation

-   **Strategy:** All user-provided input must be validated and sanitized before being used or stored. This is a primary defense against Cross-Site Scripting (XSS) and other injection attacks.
-   **Implementation:** The `src/security/validation.js` utility provides helper functions for this purpose. It should be used in forms, settings pages, and any other area where users can enter data.