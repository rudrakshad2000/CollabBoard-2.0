import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
  const { user, isAuthenticated, loading } = useAuth();

  // Also check localStorage directly to guarantee zero redirect on page reload
  const hasToken = !!localStorage.getItem('token') || !!localStorage.getItem('collabboard_user');
  const isAuthorized = isAuthenticated || hasToken || !!user;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-brand-200 border-t-brand-600"></div>
      </div>
    );
  }

  return isAuthorized ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
