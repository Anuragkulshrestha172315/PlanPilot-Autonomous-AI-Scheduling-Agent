import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import AuthField from "../components/AuthField.jsx";
import SubmitButton from "../components/SubmitButton.jsx";

export default function RegisterPage() {
  const { register, user, status, error } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    await register({ name, email, password });
  }

  return (
    <div>
      <p className="text-sm font-medium text-[#4c8b68]">Start here</p>
      <h2 className="mt-2 text-[32px] font-semibold tracking-[-0.04em] text-[#17211f]">Create your account</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">A little space for your next big idea.</p>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <AuthField
          label="Your name"
          id="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          minLength={2}
        />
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
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
        />
        <p className="-mt-1 text-xs text-slate-400">Use at least 8 characters, including a letter and a number.</p>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <SubmitButton loading={status === "checking"}>Create account</SubmitButton>
      </form>
    </div>
  );
}
