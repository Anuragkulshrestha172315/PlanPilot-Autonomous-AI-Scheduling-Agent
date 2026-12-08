export default function SubmitButton({ children, loading }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-1 flex h-[50px] w-full items-center justify-center rounded-xl bg-[#173b2b] px-4 text-sm font-semibold text-white transition hover:bg-[#22543d] focus:outline-none focus:ring-4 focus:ring-[#438b67]/20 disabled:cursor-wait disabled:opacity-70"
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}
