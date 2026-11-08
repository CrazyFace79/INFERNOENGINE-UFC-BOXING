import React from 'react';

/**
 * A higher-order function for memoizing another function's results.
 * @param {Function} fn - The function to memoize.
 * @returns {Function} The memoized function.
 */
export const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

/**
 * Delays execution of a function until the browser is idle.
 * @param {Function} fn - The function to execute.
 */
export const runWhenIdle = (fn) => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(fn);
  } else {
    // Fallback for browsers that don't support it
    setTimeout(fn, 200);
  }
};

/**
 * Dynamically loads a component. This is a wrapper around React.lazy
 * to demonstrate the concept, although React.lazy is typically used directly.
 * @param {Function} importFn - The function that calls `import()`.
 * @returns {React.LazyExoticComponent}
 */
export const lazyLoadComponent = (importFn) => {
  return React.lazy(importFn);
};

// Code Splitting Suggestion:
// The best way to implement code splitting in this app is to use React.lazy()
// on the page components within the main router (`App.jsx`). This ensures
// that the code for each analyzer page is only downloaded when the user
// navigates to it.

/*
// Example in src/App.jsx:
import React, { Suspense } from 'react';
const UFCAnalyzer = React.lazy(() => import('@/pages/UFCAnalyzer'));

function App() {
  return (
    <Router>
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path="/ufc" element={<UFCAnalyzer />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
*/