# Deadpool Betting Engine v7.0 - System Architecture

This document outlines the architecture of the Deadpool Betting Engine, a sophisticated sports analytics platform built with React, Vite, TailwindCSS, and Supabase.

## Core Philosophy

The architecture is designed around a **frontend-first, serverless-driven** model. All business logic, from AI calculations to data synchronization, is handled either on the client-side for immediate feedback or through serverless Supabase Edge Functions for more intensive tasks. This eliminates the need for a traditional, stateful backend server, simplifying deployment and improving scalability.

## Technology Stack

-   **Frontend:** React 18, Vite, TailwindCSS, shadcn/ui, Framer Motion
-   **Routing:** React Router
-   **Backend-as-a-Service (BaaS):** Supabase
    -   **Database:** Supabase Postgres
    -   **Serverless Logic:** Supabase Edge Functions (Deno runtime)
    -   **Authentication:** Supabase Auth (currently disabled in favor of simulation mode)
-   **Language:** JavaScript (ESM) with JSX

## Data Flow

The application's data flow is designed to be reactive and efficient, primarily moving from data sources to the user interface via a series of services and hooks.

1.  **Data Ingestion (Simulation):**
    -   In the current simulation mode, `mockDataService.js` reads static JSON files from the `/src/mock` directory.
    -   In a production environment, `syncManager.js` would orchestrate calls to Supabase Edge Functions (e.g., `sync-ufc`). These functions would fetch data from third-party sports APIs, normalize it, and cache it in the Supabase Postgres database.

2.  **Data Services:**
    -   Dedicated services for each sport (e.g., `ufcService.js`, `footballService.js`) are responsible for querying data. Currently, they point to `mockDataService.js`. In a production setup, they would query the Supabase database directly.
    -   These services abstract the data source, so the UI components don't need to know if the data is coming from a mock file or a database.

3.  **AI Analysis & Prediction Engine:**
    -   The core AI logic resides in Supabase Edge Function `rec-engine`.
    -   When a user requests an analysis (e.g., on the `UFCAnalyzer.jsx` page), the `usePrediction.js` hook is called.
    -   This hook invokes the `rec-engine` Edge Function, passing the event data and user settings.
    -   The Edge Function bundles and runs various AI modules (`calculateWinProbability.js`, `calculateEV.js`, `kellyCriterion.js`, `riskModel.js`) on the serverless runtime.
    -   The function returns a complete JSON object containing the full analysis, including probabilities, expected value, recommended stakes, and risk assessment.

4.  **State Management & UI:**
    -   React hooks (`useState`, `useEffect`, `useContext`) are the primary method for managing local component state.
    -   Custom hooks (e.g., `usePrediction.js`, `useUserSettings.js`) encapsulate complex logic, side effects, and interactions with services, keeping UI components clean.
    -   `LanguageContext.jsx` provides global state for internationalization (i18n).
    -   Data is rendered via reusable React components, styled with TailwindCSS and `shadcn/ui` primitives.

## Directory Structure