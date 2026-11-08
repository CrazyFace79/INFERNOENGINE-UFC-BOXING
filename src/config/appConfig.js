const config = {
  // Environment
  env: import.meta.env.MODE, // 'development', 'production'

  // Feature Flags
  featureFlags: {
    enableAnalytics: true,
    enableJarvis: true,
    enableAlerts: true,
    enableCommunity: false, // Example of a disabled feature
  },

  // API Endpoints
  apiEndpoints: {
    // In a real app, these would come from environment variables
    oddsApi: 'https://api.the-odds-api.com/v4',
    // ... other APIs
  },

  // Cache settings
  cache: {
    ttl: 5 * 60 * 1000, // 5 minutes
  },

  // Logging level
  logLevel: import.meta.env.MODE === 'development' ? 'debug' : 'warn',
};

export default config;export const AppConfig = { SPORT_DATA_CACHE_DURATION: 5 * 60 * 1000, ...config };
