import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = React.lazy(() => import('./pages/AgentPanel'));

const HEADER_TITLES = {
  '/my-parcels': 'My Parcels',
  '/book': 'Book a Parcel',
  '/agent': 'Agent Operations Panel',
};

function DashboardShell() {
  const { token, customer, role } = useAuth();
  const location = useLocation();
  const pageTitle = HEADER_TITLES[location.pathname] || 'SwiftParcel';

  if (!token) {
    return (
      <div className="public-shell">
        <main className="public-main">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      <NavBar />
      <div className="dashboard-content-col">
        <header className="topbar">
          <h2 className="topbar-title">{pageTitle}</h2>
          <div className="topbar-user">
            <span className="topbar-name">{customer?.name}</span>
            <span className="topbar-role">{role}</span>
          </div>
        </header>

        <main className="dashboard-main">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <Suspense
                    fallback={
                      <div className="page-container">
                        <div className="state-box">
                          <p>Loading Agent Panel...</p>
                        </div>
                      </div>
                    }
                  >
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <DashboardShell />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
