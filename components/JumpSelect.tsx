'use client';
// /tools jaisa dropdown: chunne par page ke us hisse par le jaata hai.
export function JumpSelect({ label, all, options }: { label: string; all: string; options: { name: string; href: string }[] }) {
  return (
    <label className="pick"><span className="vh">{label}</span>
      <select defaultValue="" onChange={e => { const h = e.target.value; if (h) location.hash = h; else scrollTo({ top: 0 }); }}>
        <option value="">{all}</option>
        {options.map(o => <option key={o.href} value={o.href}>{o.name}</option>)}
      </select>
    </label>
  );
}
