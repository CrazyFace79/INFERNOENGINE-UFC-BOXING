/**
 * @fileoverview Helper functions for writing tests (e.g., with Jest and React Testing Library).
 */

import React from 'react';
import { render } from '@testing-library/react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/SupabaseAuthContext';

/**
 * A custom render function for React Testing Library that wraps components
 * in all necessary providers.
 * @param {React.ReactElement} ui - The component to render.
 * @param {object} [options] - RTL render options.
 * @returns The result of the RTL render function.
 */
export const renderWithProviders = (ui, options) => {
  const AllTheProviders = ({ children }) => {
    return (
      <LanguageProvider>
        <AuthProvider>
          {children}
        </AuthProvider>
      </LanguageProvider>
    );
  };

  return render(ui, { wrapper: AllTheProviders, ...options });
};

/**
 * Creates a mock Supabase user session for testing authenticated components.
 * @returns {object} A mock session object.
 */
export const createMockSession = () => ({
  user: {
    id: 'a-mock-user-id',
    email: 'test@example.com',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString(),
  },
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
});

// Example Usage in a test file:
/*
import { renderWithProviders, createMockSession } from '@/utils/testHelpers';
import MyAuthenticatedComponent from '@/components/MyAuthenticatedComponent';

// Mock the useAuth hook
jest.mock('@/contexts/SupabaseAuthContext', () => ({
  ...jest.requireActual('@/contexts/SupabaseAuthContext'),
  useAuth: () => ({ session: createMockSession(), user: createMockSession().user }),
}));

test('renders the authenticated component', () => {
  renderWithProviders(<MyAuthenticatedComponent />);
  // ... your assertions
});
*/