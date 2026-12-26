import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";

export default function SiteNav() {
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
      <Link
        to={isSignedIn ? "/dashboard" : "/"}
        className="font-display text-xl font-bold text-teal"
      >
        independent<span className="text-coral">.</span>innovators
      </Link>
      <div className="flex flex-wrap items-center gap-1 font-display sm:gap-3 text-sm font-bold">
        <Link to="/clubs" className="px-3">
          Clubs
        </Link>
        <Link to="/ideas" className="px-3">
          Idea Garden
        </Link>
        <Link to="/projects" className="px-3">
          Projects
        </Link>
        {isLoaded && isSignedIn ? (
          <Link
            to="/dashboard"
            className="rounded-full border-2 border-ink bg-coral px-5 py-2 shadow-[3px_3px_0_#1f2d2d]"
          >
            Dashboard
          </Link>
        ) : isLoaded ? (
          <>
            <Link to="/login" className="px-3">
              Log in
            </Link>
            <Link
              to="/join"
              className="rounded-full border-2 border-ink bg-coral px-5 py-2 shadow-[3px_3px_0_#1f2d2d]"
            >
              Join
            </Link>
          </>
        ) : null}
      </div>
    </nav>
  );
}
