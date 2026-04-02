import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminGuard } from './components/auth/AdminGuard';
import { SuperAdminGuard } from './components/auth/SuperAdminGuard';
import { AppLayout } from './components/layout/AppLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminHomePage from './pages/AdminHomePage';
import CreateEventPage from './pages/CreateEventPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import GuestEventPage from './pages/GuestEventPage';
import SuperAdminPage from './pages/SuperAdminPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/event/:inviteCode" element={
          <ProtectedRoute>
            <GuestEventPage />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminHomePage />
          </ProtectedRoute>
        } />
        <Route path="/admin/new" element={
          <ProtectedRoute>
            <CreateEventPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/:eventId" element={
          <ProtectedRoute>
            <AdminGuard>
              <AdminDashboardPage />
            </AdminGuard>
          </ProtectedRoute>
        } />
        <Route path="/superadmin" element={
          <ProtectedRoute>
            <SuperAdminGuard>
              <SuperAdminPage />
            </SuperAdminGuard>
          </ProtectedRoute>
        } />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
