import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRoles = [] }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900/50 text-center shadow-lg">
        <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">Access Restricted</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
          This area requires one of the following permissions: [{requiredRoles.join(', ')}]. Your current role is '{user.role}'.
        </p>
        <button
          onClick={() => window.history.back()}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold rounded-lg transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  return children;
}
