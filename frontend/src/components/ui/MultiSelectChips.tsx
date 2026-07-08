import { Check } from "lucide-react";

interface MultiSelectChipsProps {
  options: readonly string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function MultiSelectChips({ options, selected, onChange }: MultiSelectChipsProps) {
  const toggle = (option: string) => {
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option],
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              active
                ? "border-pitch-500 bg-pitch-500/15 text-pitch-200"
                : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"
            }`}
          >
            {active && <Check className="h-3.5 w-3.5" />}
            {option}
          </button>
        );
      })}
    </div>
  );
}
