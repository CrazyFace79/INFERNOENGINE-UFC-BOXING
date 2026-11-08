// This is a conceptual file. In a client-side React app, "middleware"
// is typically implemented using Higher-Order Components (HOCs) or hooks
// that check authentication status before rendering a component.

import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '@/contexts/SupabaseAuthContext';
import LoadingState from '@/components/LoadingState';

/**
 * A Higher-Order Component that protects a route, redirecting to a login page
 * if the user is not authenticated.
 * 
 * @param {React.Component} Component The component to render if authenticated.
 * @returns A component that renders the protected component or redirects.
 */
export const withAuth = (Component) => {
  return (props) => {
    const { user, loading } = useContext(AuthContext);
    const location = useLocation();

    if (loading) {
      return <LoadingState />;
    }

    if (!user) {
      // User is not logged in, redirect them to the home/login page.
      // Pass the current location so we can redirect them back after login.
      return <Navigate to="/" state={{ from: location }} replace />;
    }

    // User is authenticated, render the component.
    return <Component {...props} />;
  };
};

// Example usage in App.jsx (if a login system were fully implemented):
// import { withAuth } from '@/middleware/authMiddleware';
// const ProtectedDashboard = withAuth(Dashboard);
// <Route path="/dashboard" element={<ProtectedDashboard />} />