import SiteNav from "./SiteNav";

export default function PageSkeleton({
  variant = "list",
  label = "Loading your maker's desk...",
}) {
  return (
    <div>
      <SiteNav />
      <main
        aria-busy="true"
        aria-live="polite"
        className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6"
      >
        <span className="sr-only">{label}</span>

        {variant === "dashboard" ? (
          <div className="space-y-8">
            <div className="mx-auto flex max-w-md flex-col items-center gap-3">
              <div className="h-9 w-56 animate-pulse rounded-xl border-2 border-ink/20 bg-white/80" />
              <div className="h-5 w-72 animate-pulse rounded-lg bg-ink/10" />
            </div>
            <div className="flex flex-wrap justify-center gap-2 rounded-2xl border-2 border-ink/30 bg-white/90 p-3 shadow-[5px_5px_0_#117a7a]/40">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-11 w-24 animate-pulse rounded-full border-2 border-ink/20 bg-cream"
                />
              ))}
            </div>
            <div className="rounded-2xl border-2 border-ink/30 bg-white/90 p-6 shadow-[6px_6px_0_#117a7a]/40">
              <div className="h-6 w-48 animate-pulse rounded-lg bg-ink/10" />
              <div className="mt-4 grid grid-cols-6 gap-2">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-3.5 animate-pulse rounded-full border-2 border-ink/20 bg-cream"
                  />
                ))}
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-11 animate-pulse rounded-xl border-2 border-ink/15 bg-cream/70"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : variant === "form" ? (
          <div className="mx-auto max-w-2xl">
            <div className="h-5 w-24 animate-pulse rounded-lg bg-ink/10" />
            <div className="mt-4 space-y-5 rounded-2xl border-2 border-ink/30 bg-cream/90 p-8 shadow-[6px_6px_0_#117a7a]/40">
              <div className="h-8 w-52 animate-pulse rounded-xl bg-ink/10" />
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-32 animate-pulse rounded bg-ink/10" />
                  <div className="h-11 w-full animate-pulse rounded-xl border-2 border-ink/20 bg-white" />
                </div>
              ))}
              <div className="h-12 w-36 animate-pulse rounded-full border-2 border-ink/20 bg-coral/40" />
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="h-9 w-48 animate-pulse rounded-xl bg-ink/10" />
              <div className="h-11 w-36 animate-pulse rounded-full border-2 border-ink/20 bg-coral/40" />
            </div>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="space-y-3 rounded-2xl border-2 border-ink/30 bg-white/90 p-5 shadow-[5px_5px_0_#117a7a]/35"
              >
                <div className="h-6 w-2/3 animate-pulse rounded-lg bg-ink/10" />
                <div className="h-4 w-full animate-pulse rounded bg-ink/10" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-ink/10" />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
