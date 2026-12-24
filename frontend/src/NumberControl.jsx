import { useEffect, useState } from "react";

// One number, three easy ways to set it: buttons, typing, or a slider.
export default function NumberControl({ label, prefix, suffix, value, onChange, max, step, slider, digits = String(max).length }) {
  const [text, setText] = useState(String(value));
  useEffect(() => { setText((old) => (Number(old) === value && old !== "" ? old : String(value))); }, [value]);

  const set = (n) => onChange(Math.min(Math.max(Math.round(n), 0), max));

  function type(raw) {
    setText(raw);
    if (raw !== "" && Number(raw) >= 0) set(Number(raw));
  }

  return (
    <div className="number-control">
      <span className="control-label">{label}</span>
      <div className="stepper">
        <button type="button" aria-label={`Less: ${label}`} disabled={value <= 0} onClick={() => set(value - step)}>−</button>
        <label>
          {prefix}
          <input type="number" inputMode="numeric" min="0" max={max} value={text} aria-label={label} style={{ width: `${digits + 0.5}ch` }}
            onChange={(e) => type(e.target.value)} onBlur={() => setText(String(value))} />
          {suffix}
        </label>
        <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => set(value + step)}>+</button>
      </div>
      {slider && (
        <input type="range" min="0" max={max} step={slider} value={value} aria-label={`${label}, slider`}
          style={{ "--filled": `${max ? (value / max) * 100 : 0}%` }}
          onChange={(e) => set(Number(e.target.value))} />
      )}
    </div>
  );
}
