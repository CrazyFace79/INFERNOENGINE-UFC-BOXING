# Deployment Checklist

This checklist provides a step-by-step guide to ensure a smooth and successful deployment of the Deadpool Betting Engine to a production environment.

## Phase 1: Pre-Deployment

-   [ ] **Code Freeze:** Ensure no new features are being merged into the `main` branch. Only critical bug fixes should be considered.
-   [ ] **Final Testing:**
    -   [ ] Run all automated tests (if any) and ensure they pass.
    -   [ ] Perform manual end-to-end testing of all critical user flows (e.g., registration, login, generating a prediction, viewing history).
-   [ ] **Update Version Number:** Increment the version number in `package.json` according to [Semantic Versioning](https://semver.org/).
-   [ ] **Update Changelog:** Add all notable changes for the new version to `docs/CHANGELOG.md`.
-   [ ] **Merge to `main`:** Ensure your release branch is fully merged into the `main` branch.
-   [ ] **Create Git Tag:** Create a version tag for the release (e.g., `git tag -a v7.0.0 -m "Version 7.0.0 Release"` and `git push --tags`).

## Phase 2: Environment Configuration

-   [ ] **Supabase Project Ready:**
    -   [ ] Confirm your Supabase project is active and not paused.
    -   [ ] Verify that all database migrations have been run successfully.
    -   [ ] Ensure all Row Level Security (RLS) policies are enabled and correct.
-   [ ] **Environment Variables:**
    -   [ ] In your hosting provider (Vercel, Netlify, etc.), ensure the following environment variables are set correctly for the production environment:
        -   `VITE_SUPABASE_URL`
        -   `VITE_SUPABASE_ANON_KEY`
    -   [ ] Double-check that these are **NOT** the keys from a development project.
-   [ ] **Supabase Secrets:**
    -   [ ] If using live data, confirm that all third-party API keys are securely stored as Supabase Secrets and **NOT** in the frontend environment variables.
-   [ ] **Edge Functions Deployed:**
    -   [ ] Ensure all required Supabase Edge Functions have been deployed using the Supabase CLI (`supabase functions deploy --project-ref <your-project-ref>`).

## Phase 3: Deployment

-   [ ] **Trigger Production Build:**
    -   Pushing to the `main` branch should automatically trigger a new build and deployment on your hosting provider (Vercel/Netlify).
    -   Monitor the build logs for any errors.
-   [ ] **Verify Build Output:**
    -   **Build Command:** `npm run build`
    -   **Output Directory:** `dist`
    -   Ensure the hosting provider's settings match these values.

## Phase 4: Post-Deployment

-   [ ] **Smoke Testing:**
    -   [ ] Open the live production URL and perform a quick check of critical functionality.
    -   [ ] Can you load the homepage?
    -   [ ] Can you log in?
    -   [ ] Does an analyzer page load and generate a (mock) prediction?
-   [ ] **Check Console for Errors:** Open the browser's developer console on the live site and check for any unexpected errors.
-   [ ] **Monitor Services:**
    -   [ ] Check the Supabase Dashboard for any unusual API error rates.
    -   [ ] Check the logs for your Edge Functions to ensure they are running without errors.
-   [ ] **Announce Release:** Inform stakeholders or users that the new version has been deployed.