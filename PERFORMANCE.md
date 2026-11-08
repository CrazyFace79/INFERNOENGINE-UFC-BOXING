# Performance Optimization Guide

This guide provides strategies and best practices for maintaining and improving the performance of the Deadpool Betting Engine.

## 1. Code Splitting

**Strategy:** The application uses `React.lazy()` and `Suspense` to split the code for each analyzer page. This is the most effective performance optimization, as it dramatically reduces the initial JavaScript bundle size. Users only download the code for the page they are currently viewing.

**Implementation:**
Located in `src/App.jsx`, each route is wrapped in a `Suspense` boundary, and page components are loaded lazily.