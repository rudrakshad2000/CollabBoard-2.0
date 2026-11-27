import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminAuthPage from './pages/AdminAuthPage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import CreateWhiteboardPage from './pages/CreateWhiteboardPage';
import WhiteboardPage from './pages/WhiteboardPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

const App = () => {
  const location = useLocation();
  // Check if current route is the immersive whiteboard canvas
  const isWhiteboardWorkspace = location.pathname.startsWith('/board/');
  const isSingleScreenPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/admin' ||
    location.pathname === '/create-board';

  return (
    <div className={`flex flex-col ${isSingleScreenPage ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
      <ScrollToTop />
      {!isWhiteboardWorkspace && <Navbar />}
      <main className={`flex-grow flex flex-col ${isSingleScreenPage ? 'overflow-hidden' : ''}`}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin" element={<AdminAuthPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/create-board" element={<CreateWhiteboardPage />} />
            <Route path="/board/:roomId" element={<WhiteboardPage />} />
            <Route path="/board/*" element={<WhiteboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {location.pathname === '/' && <Footer />}
    </div>
  );
};

export default App;
