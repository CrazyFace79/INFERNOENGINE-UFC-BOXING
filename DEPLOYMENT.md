# Deployment Guide

This guide provides instructions for deploying the Deadpool Betting Engine to popular hosting platforms like Vercel and Netlify. The project is a standard Vite/React application and is compatible with any modern static site hosting service.

## Prerequisites

-   A Supabase project (see `README.md` for setup).
-   A GitHub, GitLab, or Bitbucket account.
-   An account with Vercel or Netlify.

## 1. Environment Variables

Before deploying, you must set the following environment variables in your hosting provider's project settings.

-   `VITE_SUPABASE_URL`: Your Supabase project URL.
-   `VITE_SUPABASE_ANON_KEY`: Your Supabase project's `anon` key.

**Where to find them:**
Navigate to your Supabase Project > **Project Settings** > **API**.

## 2. Deploying to Vercel

Vercel is the recommended platform for deploying Vite applications.

1.  **Push your code to a Git repository.**
2.  **Import Project on Vercel:**
    -   Log in to your Vercel account.
    -   Click "Add New..." > "Project".
    -   Select your Git repository.
3.  **Configure Project:**
    -   Vercel will automatically detect that you are using Vite and configure the build settings correctly.
    -   **Framework Preset:** Should be `Vite`.
    -   **Build Command:** `npm run build`
    -   **Output Directory:** `dist`
    -   **Install Command:** `npm install`
4.  **Add Environment Variables:**
    -   Go to the project's **Settings** tab.
    -   Click on **Environment Variables**.
    -   Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with their respective values from your Supabase project.
5.  **Deploy:**
    -   Click the "Deploy" button. Vercel will build and deploy your site.

## 3. Deploying to Netlify

Netlify is another excellent option for static site hosting.

1.  **Push your code to a Git repository.**
2.  **Add New Site on Netlify:**
    -   Log in to your Netlify account.
    -   Click "Add new site" > "Import an existing project".
    -   Connect to your Git provider and select the repository.
3.  **Configure Build Settings:**
    -   **Branch to deploy:** `main` (or your primary branch).
    -   **Build command:** `npm run build`
    -   **Publish directory:** `dist`
4.  **Add Environment Variables:**
    -   Go to **Site settings** > **Build & deploy** > **Environment**.
    -   Click "Edit variables" and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5.  **Deploy Site:**
    -   Click "Deploy site". Netlify will start the build and deployment process.

## 4. Deploying Supabase Edge Functions

Your application's Edge Functions are deployed separately using the Supabase CLI.

1.  **Install the Supabase CLI:**