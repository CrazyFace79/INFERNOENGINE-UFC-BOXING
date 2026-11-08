# Feature Flags Guide

Feature flags allow for enabling or disabling certain features of the application without changing the code. This is useful for A/B testing, gradual rollouts, or managing features in different environments.

The flags are defined in `src/config/featureFlags.js` and can be overridden by setting environment variables.

## How to Use

To override a default feature flag, create or edit your `.env` file and add the corresponding environment variable. The variable name is the flag name in uppercase, prefixed with `VITE_FEATURE_`.

**Example `.env` file:**