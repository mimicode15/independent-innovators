export default function ProgressBar({ done, total }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div
        className="h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress"
      >
        <div className="h-full bg-coral" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-sm font-bold">
        {done} of {total} done ({pct}%)
      </p>
    </div>
  );
}
