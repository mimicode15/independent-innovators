import { PALETTES } from "../lib/options";

export default function PalettePicker({ value, onChange }) {
  return (
    <div
      className="flex flex-wrap gap-3"
      role="radiogroup"
      aria-label="Color palette"
    >
      {Object.entries(PALETTES).map(([key, pal]) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={value === key}
          onClick={() => onChange(key)}
          className={`flex items-center gap-2 rounded-full border-2 px-3 py-1 font-bold ${value === key ? "border-ink bg-white shadow-[2px_2px_0_#1f2d2d]" : "border-transparent"}`}
        >
          <span
            className="h-5 w-5 rounded-full border-2 border-ink"
            style={{ backgroundColor: pal.main }}
          />
          {pal.name}
        </button>
      ))}
    </div>
  );
}
