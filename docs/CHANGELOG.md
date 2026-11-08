# Changelog

All notable changes to the **Deadpool Betting Engine** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [7.0.0] - 2025-11-18

This is the initial major release, culminating from 12 phases of development.

### Added

-   **Core Application Shell:** Vite + React 18 + TailwindCSS setup.
-   **Supabase Integration:** Full backend support using Supabase for Auth, Database, and Edge Functions.
-   **Multi-Sport Analyzers:** Dedicated pages for UFC, Boxing, K1, Football, NBA, Tennis, and more.
-   **AI Prediction Engine:** Core logic for calculating win probability, EV, and Kelly Criterion stakes.
-   **God Mode Center:** Advanced analytics suite for deep-diving into predictions.
-   **Data Quality System:** A robust pipeline for data validation, reinforcement, and quality scoring. Includes a `DataQualityIndicator` component and a `DataQualityDashboard`.
-   **Performance Optimizations:** Code-splitting via `React.lazy`, skeleton loaders, and caching hooks.
-   **Error Handling:** Global `ErrorBoundary` and centralized logging services.
-   **Premium & Monetization Scaffolding:** Complete UI and service structure for a freemium subscription model, including a `PremiumPage`, `UpgradePrompt`, and `usePremium` hook.
- a **Community Features Scaffolding:** UI and routes for a `CommunityPage` and `LeaderboardPage`.
-   **Advanced User Utilities:** Structure for analytics, data export, and notifications.
-   **Comprehensive Documentation:** Full suite of documentation covering setup, deployment, security, and more, organized in the `/docs` folder.
-   **Security & Hardening:** Implementation of client-side validation, caching, and network status indicators.

### Changed

-   Refactored `useSportData` hook to include a client-side caching layer.
-   Updated `Dashboard` to include a `NetworkStatus` indicator.
-   Updated `SidebarNavigation` to include links to new pages (Premium, Analytics, Community, etc.).

### Fixed

-   Corrected a JSX closing tag error in `LanguageContext.jsx`.