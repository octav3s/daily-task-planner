import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRoute";
import Dashboard from "./Pages/Dashboard";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";

function ProtectedDashboard({ section }) {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <Dashboard key={user?.email || "guest"} section={section} />
    </ProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />
          <Route path="/dashboard" element={<ProtectedDashboard section="dashboard" />} />
          <Route path="/today" element={<ProtectedDashboard section="today" />} />
          <Route path="/upcoming" element={<ProtectedDashboard section="upcoming" />} />
          <Route path="/overdue" element={<ProtectedDashboard section="overdue" />} />
          <Route path="/projects" element={<ProtectedDashboard section="projects" />} />
          <Route path="/calendar" element={<ProtectedDashboard section="calendar" />} />
          <Route path="/profile" element={<ProtectedDashboard section="profile" />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;