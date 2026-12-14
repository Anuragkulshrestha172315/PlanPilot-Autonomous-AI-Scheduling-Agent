export default function AuthField({ label, id, type = "text", autoComplete, value, onChange, required = true, minLength }) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--text-primary)]">{label}</span>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        className="h-[50px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-[15px] text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[#438b67] focus:ring-4 focus:ring-[#438b67]/10"
      />
    </label>
  );
}
