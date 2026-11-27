import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col items-center justify-center px-4 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xl max-w-md w-full">
        <h1 className="text-6xl font-extrabold text-brand-600">404</h1>
        <h2 className="mt-2 text-xl font-bold text-slate-900">Page Not Found</h2>
        <p className="mt-2 text-xs text-slate-500 mb-6">
          The whiteboard or route you are looking for does not exist or has been removed.
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-500/25 hover:bg-brand-500 transition"
        >
          <i className="bi bi-house-door"></i>
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
