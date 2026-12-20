import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

export default function SiteNav() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    api("/auth/me")
      .then(setUser)
      .catch(() => setUser(false));
  }, []);

  return (
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
      <Link to="/" className="font-display text-xl font-bold text-teal">
        independent<span className="text-coral">.</span>innovators
      </Link>
      <div className="flex items-center gap-3 font-display text-sm font-bold">
        <Link to="/clubs" className="px-3">
          Clubs
        </Link>
        <Link to="/ideas" className="px-3">
          Idea Garden
        </Link>
        <Link to="/projects" className="px-3">
          Projects
        </Link>
        {user ? (
          <Link
            to="/dashboard"
            className="rounded-full border-2 border-ink bg-coral px-5 py-2 shadow-[3px_3px_0_#1f2d2d]"
          >
            Dashboard
          </Link>
        ) : user === false ? (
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
