import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import UserManagementPage from "../pages/users/UserManagementPage";
import MyCasesPage from "../pages/cases/MyCasesPage";
import CreateCasePage from "../pages/cases/CreateCasePage";
import CaseDetailsPage from "../pages/cases/CaseDetailsPage";
import SignatureSettingsPage from "../pages/profile/SignatureSettingsPage";

import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../hooks/useAuth";

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  // Avoid rendering redirects before authentication is initialized.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-600">
          Initializing FCMS...
        </p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public route */}
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
        }
      />

      {/* Protected dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <UserManagementPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cases"
        element={
          <ProtectedRoute>
            <MyCasesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cases/new"
        element={
          <ProtectedRoute allowedRoles={["data_entry"]}>
            <CreateCasePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cases/:id/edit"
        element={
          <ProtectedRoute allowedRoles={["data_entry"]}>
            <CreateCasePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cases/:id"
        element={
          <ProtectedRoute>
            <CaseDetailsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/signature"
        element={
          <ProtectedRoute allowedRoles={["admin", "moderator"]}>
            <SignatureSettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Default route */}
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
        }
      />

      {/* Unknown routes */}
      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
        }
      />
    </Routes>
  );
}

export default AppRoutes;
