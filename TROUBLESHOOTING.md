# Troubleshooting Guide

This guide provides solutions to common problems you might encounter while setting up or running the Deadpool Betting Engine.

## Frontend & Setup Issues

---

### **Problem:** The app shows "Failed to fetch" or Supabase connection errors.

**Solution:**

1.  **Check Environment Variables:** Ensure your `.env` file is correctly set up with the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These values must exactly match those in your Supabase project's API settings.
2.  **Verify Supabase Status:** Check the [Supabase status page](https://status.supabase.com/) to ensure there are no ongoing incidents.
3.  **Row Level Security (RLS):** If you can connect but can't see any data after logging in, ensure that RLS is enabled on your tables and that you have policies in place. Refer to `src/config/supabaseSchema.sql` for the correct policies.

---

### **Problem:** I get a 404 error on a specific page after reloading.

**Solution:**

This is common with Single Page Applications (SPAs) on some static hosts. The server doesn't know how to handle client-side routes like `/ufc`.

-   **Vercel/Netlify:** This is handled automatically.
-   **Local Vite dev server:** This is also handled automatically.
-   **Other hosts:** You need to configure a "rewrite rule" that redirects all requests to `index.html`. For Nginx, this would look something like `try_files $uri $uri/ /index.html;`.

---

### **Problem:** A component or page is blank or throws a "Cannot find module" error.

**Solution:**

1.  **Check Imports:** Verify that the file path in the `import` statement is correct. The project uses absolute paths with `@/` which maps to `src/`. For example: `import MyComponent from '@/components/MyComponent';`.
2.  **Check Exports:** Ensure the component or utility you are trying to import has a `export default` or a named `export` in its source file.

---

## Data & Prediction Issues

---

### **Problem:** Predictions are not being generated, or the analysis screen is stuck loading.

**Solution:**

1.  **Check Browser Console:** Open the developer tools (F12 or Ctrl+Shift+I) and look for errors in the console. This is the most direct way to find the root cause.
2.  **Mock Data:** Ensure the JSON files in `src/mock/` are valid and accessible. An error in one of these files can cause the data loading to fail.
3.  **Edge Function Errors:** If you are running real APIs, check the logs for your Supabase Edge Functions in the Supabase dashboard to see if they are erroring out.

---

### **Problem:** The `DataQualityIndicator` shows a low score.

**Solution:**

This is expected in simulation mode, as the mock data is intentionally incomplete to test the data reinforcement pipeline. The indicator shows that the system is correctly identifying missing data points and using fallbacks or statistical inference. This is a feature, not a bug.

---

## General Advice

-   **Clear Console:** Always keep your browser's developer console open. It provides the most valuable clues for debugging frontend issues.
-   **Update Dependencies:** If you encounter strange build errors, try deleting `node_modules` and the `package-lock.json` file, then running `npm install` again.
-   **Check the Guides:** Review the `QUICKSTART.md`, `API_INTEGRATION.md`, and `DEPLOYMENT.md` guides for configuration-specific information.