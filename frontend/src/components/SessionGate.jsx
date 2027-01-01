import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, useClerk } from "@clerk/react";
import { api } from "../lib/api";

const OPEN_BEFORE_SETUP = [
  "/setup",
  "/safety",
  "/terms",
  "/privacy",
  "/guidelines",
];

// Waits for Clerk, then makes sure a signed-in person has a member account.
export default function SessionGate({ children }) {
  const { isLoaded, userId } = useAuth();
  const { signOut } = useClerk();
  const { pathname } = useLocation();
  const [state, setState] = useState({ userId: null });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isLoaded || !userId) return;
    let cancelled = false;
    api("/auth/session", { method: "POST" })
      .then((d) => {
        if (!cancelled) setState({ userId, needsSetup: d.needs_setup });
      })
      .catch((e) => {
        if (!cancelled) setState({ userId, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, userId, retryCount]);

  const current = userId && state.userId === userId;

  if (!isLoaded || (userId && !current))
    return <p className="p-10 font-display font-bold">Loading...</p>;

  if (userId && state.error)
    return (
      <main className="mx-auto max-w-md px-6 py-16">
        <p role="alert" className="font-bold text-red-700">
          {state.error}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setState({ userId: null });
              setRetryCount((n) => n + 1);
            }}
            className="ii-btn rounded-full border-2 border-ink bg-mint px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => signOut()}
            className="ii-btn rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
          >
            Sign out
          </button>
        </div>
      </main>
    );

  if (current && state.needsSetup && !OPEN_BEFORE_SETUP.includes(pathname))
    return <Navigate to="/setup" replace />;

  return children;
}
