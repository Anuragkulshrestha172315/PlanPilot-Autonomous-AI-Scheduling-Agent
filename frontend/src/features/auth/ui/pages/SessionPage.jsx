import BrandMark from "../components/BrandMark.jsx";
import { useAuth } from "../../hooks/useAuth.js";

export default function SessionPage() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-[#f7f7f4] px-6 py-8 sm:px-10">
      <header className="mx-auto flex max-w-6xl items-center justify-between">
        <BrandMark />
        <button
          type="button"
          onClick={logout}
          className="rounded-xl border border-[#dfe6e0] bg-white px-4 py-2.5 text-sm font-semibold text-[#31443a] transition hover:border-[#b8c8bc] hover:bg-[#fbfcfa]"
        >
          Sign out
        </button>
      </header>
      <section className="mx-auto flex min-h-[calc(100vh-120px)] max-w-6xl items-center justify-center">
        <div className="w-full max-w-xl rounded-[28px] bg-white px-8 py-12 text-center shadow-[0_20px_70px_rgba(27,39,34,0.06)] sm:px-16 sm:py-16">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#e6f5eb] text-[#246447]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
              <path d="m6 12 4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <p className="mt-7 text-sm font-medium text-[#4c8b68]">You’re signed in</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#17211f]">
            Welcome, {user?.name}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
            Your Downbot account is ready. The conversation space is yours to shape.
          </p>
        </div>
      </section>
    </main>
  );
}
