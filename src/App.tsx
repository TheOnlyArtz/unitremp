import { BrowserRouter, Route, Routes, Navigate } from "react-router";
import { PinkModeProvider } from "@/features/pink-mode/PinkModeContext";

import ProtectedRoute from "@/components/features/ProtectedRoute";
import HomePage from "@/pages/HomePage";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import SignUpPage from "@/pages/SignUpPage";
import ForgotPassword from "@/routes/ForgotPassword";
import SettingsPage from "@/pages/settings/SettingsPage";

function App() {
  return (
    <PinkModeProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </PinkModeProvider>
  );
}
export default App;
