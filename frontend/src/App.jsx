import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./features/auth/hooks/useAuth.js";
import AuthLayout from "./features/auth/ui/components/AuthLayout.jsx";
import LoginPage from "./features/auth/ui/pages/LoginPage.jsx";
import RegisterPage from "./features/auth/ui/pages/RegisterPage.jsx";
import SessionPage from "./features/auth/ui/pages/SessionPage.jsx";

function App() {
  const { restoreSession, user, status } = useAuth();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  if (status === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--page-bg)]">
        <span className="text-sm font-medium text-[var(--text-secondary)]">Opening your space…</span>
      </main>
    );
  }

  if (user) {
    return <SessionPage />;
  }

  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
