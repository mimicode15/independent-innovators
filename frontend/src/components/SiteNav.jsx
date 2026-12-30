import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@clerk/react";

const NAV_LINKS = [
  { to: "/projects", label: "Projects" },
  { to: "/ideas", label: "Idea Garden" },
  { to: "/clubs", label: "Clubs" },
  { to: "/safety", label: "Safety" },
];

export default function SiteNav() {
  const { isLoaded, isSignedIn } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const drawerRef = useRef(null);
  const btnRef = useRef(null);

  // Close mobile drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape key & focus trap while mobile menu is open
  useEffect(() => {
    if (!open) return;
    const panel = drawerRef.current;
    const focusables = panel
      ? Array.from(panel.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])'))
      : [];
    focusables[0]?.focus();

    function onKeyDown(e) {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function isActive(to) {
    return pathname === to || pathname.startsWith(`${to}/`);
  }

  return (
    <header className="relative z-40 mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-5">
      <nav
        aria-label="Main navigation"
        className="flex items-center justify-between gap-3"
      >
        <Link
          to="/"
          className="inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg px-1 font-display text-base font-bold text-teal sm:text-xl md:text-sm lg:text-xl"
        >
          <img src="/icon-192.png?v=3" alt="" width="40" height="40" className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10" />
          <span className="whitespace-nowrap">independent<span className="text-coral">.</span>innovators</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-0 font-display text-sm font-bold md:flex lg:gap-2">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`inline-flex min-h-[44px] items-center rounded-full px-2 py-2 lg:px-3.5 transition hover:text-teal ${
                isActive(item.to)
                  ? "bg-mint/70 text-ink underline decoration-2 underline-offset-4"
                  : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
          {isLoaded && isSignedIn ? (
            <Link
              to="/dashboard"
              className="ii-btn ml-1 inline-flex min-h-[44px] items-center rounded-full border-2 border-ink bg-coral px-3.5 py-2 lg:px-5 shadow-[3px_3px_0_#1f2d2d]"
            >
              Dashboard
            </Link>
          ) : isLoaded ? (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center rounded-full px-2 py-2 lg:px-3.5 transition hover:text-teal"
              >
                Sign in
              </Link>
              <Link
                to="/join"
                className="ii-btn ml-1 inline-flex min-h-[44px] items-center rounded-full border-2 border-ink bg-coral px-3.5 py-2 lg:px-5 shadow-[3px_3px_0_#1f2d2d]"
              >
                Join
              </Link>
            </>
          ) : null}
        </div>

        {/* Mobile hamburger button (<768px) */}
        <button
          ref={btnRef}
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav-drawer"
          onClick={() => setOpen((v) => !v)}
          className="ii-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-cream shadow-[3px_3px_0_#1f2d2d] md:hidden"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            aria-hidden="true"
          >
            {open ? (
              <path
                d="M5 5L17 17M17 5L5 17"
                stroke="#1f2d2d"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M3 6H19M3 11H19M3 16H19"
                stroke="#1f2d2d"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile full-width cream drawer */}
      {open && (
        <div
          id="mobile-nav-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
          className="mt-3 rounded-2xl border-2 border-ink bg-cream p-4 shadow-[6px_6px_0_#117a7a] md:hidden"
        >
          <ul className="flex flex-col gap-2 font-display text-base font-bold">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-[44px] w-full items-center rounded-xl border-2 px-4 py-2.5 ${
                    isActive(item.to)
                      ? "border-ink bg-mint"
                      : "border-transparent bg-white/80 hover:border-ink"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="mt-1 border-t-2 border-dashed border-ink/20 pt-3">
              {isLoaded && isSignedIn ? (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setOpen(false)}
                    className="ii-btn flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-ink bg-coral px-3.5 py-2 lg:px-5.5 shadow-[3px_3px_0_#1f2d2d]"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/dashboard/account"
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-ink bg-white px-5 py-2 text-sm"
                  >
                    Account
                  </Link>
                </div>
              ) : isLoaded ? (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/join"
                    onClick={() => setOpen(false)}
                    className="ii-btn flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-ink bg-coral px-3.5 py-2 lg:px-5.5 shadow-[3px_3px_0_#1f2d2d]"
                  >
                    Join
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="ii-btn flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-ink bg-white px-5 py-2.5 shadow-[3px_3px_0_#1f2d2d]"
                  >
                    Sign in
                  </Link>
                </div>
              ) : null}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
