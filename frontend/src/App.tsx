import { ThemeProvider } from './contexts/ThemeContext';
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { UnauthorizedPage } from './pages/auth/UnauthorizedPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { TechnicianDashboard } from './pages/technician/TechnicianDashboard';
import { InventoryDashboard } from './pages/inventory/InventoryDashboard';
import { FuelDashboard } from './pages/fuel/FuelDashboard';
import { AccountsDashboard } from './pages/accounts/AccountsDashboard';
import { CrmDashboard } from './pages/crm/CrmDashboard';

export const App: React.FC = () => {
  return (
    <ThemeProvider><AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/technician/dashboard"
            element={
              <ProtectedRoute allowedRoles={['SERVICE_TECHNICIAN', 'ADMIN']}>
                <TechnicianDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/dashboard"
            element={
              <ProtectedRoute allowedRoles={['SERVICE_TECHNICIAN', 'ACCOUNTS_OFFICER', 'ADMIN']}>
                <InventoryDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fuel/dashboard"
            element={
              <ProtectedRoute allowedRoles={['FUEL_ATTENDANT', 'ADMIN']}>
                <FuelDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/accounts/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ACCOUNTS_OFFICER', 'ADMIN']}>
                <AccountsDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crm/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER_RELATIONS_OFFICER', 'ADMIN']}>
                <CrmDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
  );
};

export default App;