import type { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly string[];
}

export function Select({ options, className = "", ...props }: SelectProps) {
  return (
    <select className={`input-base ${className}`} {...props}>
      {options.map((option) => (
        <option key={option} value={option} className="bg-ink-900">
          {option}
        </option>
      ))}
    </select>
  );
}
