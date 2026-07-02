import React, { type ReactNode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';

import Feed from './pages/Feed';
import TripDetail from './pages/TripDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import MyTrips from './pages/MyTrips';
import CreateEditTrip from './pages/CreateEditTrip';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page">Загрузка…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/trips/:id" element={<TripDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/my-trips"
            element={
              <RequireAuth>
                <MyTrips />
              </RequireAuth>
            }
          />
          <Route
            path="/new-trip"
            element={
              <RequireAuth>
                <CreateEditTrip />
              </RequireAuth>
            }
          />
          <Route
            path="/trips/:id/edit"
            element={
              <RequireAuth>
                <CreateEditTrip />
              </RequireAuth>
            }
          />
          <Route path="*" element={<div className="page">Страница не найдена</div>} />
        </Routes>
      </main>
    </div>
  );
}
