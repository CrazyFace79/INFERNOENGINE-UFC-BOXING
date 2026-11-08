/**
 * @fileoverview A set of debug utilities for development environments.
 * These functions will not run in production.
 */
import React from 'react';

const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Logs a message only in development mode.
 * @param {...any} args - Arguments to log.
 */
export const devLog = (...args) => {
  if (isDevelopment) {
    console.log('[DEV LOG]', ...args);
  }
};

/**
 * A hook for logging a component's lifecycle events in development.
 * @param {string} componentName - The name of the component.
 * @param {object} props - The component's props.
 */
export const useComponentLogger = (componentName, props) => {
  React.useEffect(() => {
    if (!isDevelopment) return;
    devLog(`${componentName} mounted`);
    return () => {
      devLog(`${componentName} unmounted`);
    };
  }, [componentName]);

  React.useEffect(() => {
    if (!isDevelopment) return;
    devLog(`${componentName} updated with props:`, props);
  }, [componentName, props]);
};

/**
 * Exposes a variable to the global window object for easy console access in development.
 * @param {string} name - The name to use on the window object.
 * @param {any} value - The value to expose.
 */
export const exposeToWindow = (name, value) => {
  if (isDevelopment && typeof window !== 'undefined') {
    window[name] = value;
  }
};