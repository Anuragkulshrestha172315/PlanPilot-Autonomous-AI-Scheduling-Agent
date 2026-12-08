export default function AuthField({ label, id, type = "text", autoComplete, value, onChange, required = true, minLength }) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-2 block text-sm font-medium text-[#26332e]">{label}</span>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        className="h-[50px] w-full rounded-xl border border-[#e4e9e5] bg-white px-4 text-[15px] text-[#17211f] outline-none transition placeholder:text-slate-400 focus:border-[#438b67] focus:ring-4 focus:ring-[#438b67]/10"
      />
    </label>
  );
}
