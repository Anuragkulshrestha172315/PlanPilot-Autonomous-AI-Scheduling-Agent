import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import AuthField from "../components/AuthField.jsx";
import SubmitButton from "../components/SubmitButton.jsx";

export default function LoginPage() {
  const { login, user, status, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    await login({ email, password });
  }

  return (
    <div>
      <p className="text-sm font-medium text-[var(--accent)]">Welcome back</p>
      <h2 className="mt-2 text-[32px] font-semibold tracking-[-0.04em] text-[var(--text-primary)]">Sign in to Downbot</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Pick up where your curiosity left off.</p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <AuthField
          label="Email address"
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <AuthField
          label="Password"
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <SubmitButton loading={status === "checking"}>Sign in</SubmitButton>
      </form>

      <p className="mt-6 text-center text-xs leading-5 text-[var(--text-muted)]">
        Your account is protected with secure, private sign-in.
      </p>
    </div>
  );
}
