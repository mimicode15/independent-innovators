import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, useClerk } from "@clerk/react";
import { api } from "../lib/api";

// Waits for Clerk, then makes sure a signed-in person has a member account.
export default function SessionGate({ children }) {
  const { isLoaded, userId } = useAuth();
  const { signOut } = useClerk();
  const { pathname } = useLocation();
  const [state, setState] = useState({ userId: null });

  useEffect(() => {
    if (!isLoaded || !userId) return;
    api("/auth/session", { method: "POST" })
      .then((d) => setState({ userId, needsSetup: d.needs_setup }))
      .catch((e) => setState({ userId, error: e.message }));
  }, [isLoaded, userId]);

  const current = userId && state.userId === userId;
  const open = ["/setup", "/safety"];

  if (!isLoaded || (userId && !current))
    return <p className="p-10 font-display font-bold">Loading...</p>;

  if (userId && state.error)
    return (
      <main className="mx-auto max-w-md px-6 py-16">
        <p role="alert" className="font-bold">
          {state.error}
        </p>
        <button
          onClick={() => signOut()}
          className="mt-4 rounded-full border-2 border-ink bg-coral px-6 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
        >
          Sign out
        </button>
      </main>
    );

  if (current && state.needsSetup && !open.includes(pathname))
    return <Navigate to="/setup" replace />;

  return children;
}
