export default function BrandMark({ light = false }) {
  return (
    <div className={`flex items-center gap-3 ${light ? "text-white" : "text-[var(--text-primary)]"}`}>
      <span className="grid size-10 place-items-center rounded-2xl bg-[#b9ebd0] text-[#173c2b]">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
          <path d="M5 7.5h8.5a3 3 0 0 1 0 6H10a3 3 0 0 0 0 6h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M5 4v7M19 13v7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="text-lg font-semibold tracking-tight">downbot</span>
    </div>
  );
}
