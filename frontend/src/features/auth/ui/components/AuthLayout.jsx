import { Link, Outlet, useLocation } from "react-router-dom";
import BrandMark from "./BrandMark.jsx";

export default function AuthLayout() {
  const { pathname } = useLocation();
  const isRegister = pathname === "/register";

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
      <div className="grid w-full max-w-[1020px] overflow-hidden rounded-[28px] bg-[var(--surface)] shadow-[0_24px_80px_var(--shadow)] md:min-h-[640px] md:grid-cols-[0.92fr_1.08fr]">
        <section className="flex flex-col justify-between bg-[#173b2b] p-8 text-white sm:p-11">
          <BrandMark light />
          <div className="my-12 max-w-sm">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-[#d3f3df]">
              <span className="size-1.5 rounded-full bg-[#a7e7c1]" />
              A clearer space to think
            </div>
            <h1 className="text-4xl font-medium leading-[1.12] tracking-[-0.04em] sm:text-[46px]">
              Good ideas begin with a conversation.
            </h1>
            <p className="mt-5 max-w-xs text-[15px] leading-7 text-white/65">
              One thoughtful space for the AI tools you reach for every day.
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-white/15 pt-5 text-xs text-white/55">
            <span>Make room for better thinking.</span>
            <span>© Downbot</span>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12 md:px-14">
          <div className="w-full max-w-[360px]">
            <div className="mb-10 flex items-center justify-between md:hidden">
              <BrandMark />
              <span className="text-xs text-[var(--text-muted)]">Your AI space</span>
            </div>
            <Outlet />
            <p className="mt-8 text-center text-sm text-[var(--text-secondary)]">
              {isRegister ? "Already have an account?" : "New to Downbot?"}{" "}
              <Link
                to={isRegister ? "/login" : "/register"}
                className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
              >
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
