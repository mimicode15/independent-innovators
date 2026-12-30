import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";

export default function SiteFooter() {
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <footer className="mt-auto border-t-2 border-dashed border-ink/20">
      <div className="mx-auto max-w-6xl px-4 py-8 text-center text-sm sm:px-6">
        <Link to="/" aria-label="Independent Innovators home" className="mb-3 inline-block">
          <img src="/icon-192.png?v=3" alt="" width="48" height="48" className="h-12 w-12 object-contain" />
        </Link>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-display font-bold">
          <Link to="/projects" className="inline-flex min-h-[44px] items-center px-1 hover:text-teal hover:underline">
            Projects
          </Link>
          <Link to="/ideas" className="inline-flex min-h-[44px] items-center px-1 hover:text-teal hover:underline">
            Idea Garden
          </Link>
          <Link to="/clubs" className="inline-flex min-h-[44px] items-center px-1 hover:text-teal hover:underline">
            Clubs
          </Link>
          <Link to="/safety" className="inline-flex min-h-[44px] items-center px-1 hover:text-teal hover:underline">
            Safety
          </Link>
          <Link to="/privacy" className="inline-flex min-h-[44px] items-center px-1 hover:text-teal hover:underline">
            Privacy
          </Link>
          <Link to="/terms" className="inline-flex min-h-[44px] items-center px-1 hover:text-teal hover:underline">
            Terms
          </Link>
          {isLoaded && isSignedIn && (
            <Link
              to="/dashboard/account"
              className="inline-flex min-h-[44px] items-center px-1 hover:text-teal hover:underline"
            >
              Account
            </Link>
          )}
        </div>
        <p className="mt-2 text-xs text-ink/70">
          Independent Innovators — built for young adult builders. No algorithms, ads, or private DMs.
        </p>
      </div>
    </footer>
  );
}
