import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';
import '@/styles/animations.css';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/SupabaseAuthContext';
import '@/i18n/i18n'; // Initialize i18next
import LoadingState from '@/components/LoadingState';
import { setupGlobalErrorHandler } from '@/middleware/errorMiddleware';

// Setup global error handlers for uncaught exceptions
setupGlobalErrorHandler();

ReactDOM.createRoot(document.getElementById('root')).render(
  <>
    <Suspense fallback={<LoadingState />}>
      <LanguageProvider>
          <AuthProvider>
              <App />
          </AuthProvider>
      </LanguageProvider>
    </Suspense>
  </>
);