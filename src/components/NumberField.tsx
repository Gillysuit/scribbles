import { useEffect, useState } from "react";

type NumberFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onCommit: (value: number) => void;
};

/**
 * A number input that lets you clear and retype freely.
 * It reports a value only while what is typed is a number inside the range.
 */
export function NumberField({ label, value, min, max, step, onCommit }: NumberFieldProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function handleChange(next: string) {
    setDraft(next);
    const parsed = Number(next);
    if (next.trim() !== "" && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
      onCommit(parsed);
    }
  }

  return (
    <input
      className="number-field"
      type="number"
      aria-label={label}
      value={draft}
      min={min}
      max={max}
      step={step}
      onChange={(event) => handleChange(event.target.value)}
      onBlur={() => setDraft(String(value))}
    />
  );
}
