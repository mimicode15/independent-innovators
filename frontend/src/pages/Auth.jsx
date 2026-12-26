import { Link } from "react-router-dom";
import { SignIn, SignUp, useAuth, useClerk } from "@clerk/react";

const appearance = {
  variables: {
    colorPrimary: "#117a7a",
    colorForeground: "#1f2d2d",
    fontFamily: "'Trebuchet MS', sans-serif",
    borderRadius: "0.75rem",
  },
};

export default function Auth({ mode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();

  if (isLoaded && isSignedIn) {
    return (
      <main className="mx-auto flex max-w-md flex-col items-center px-4 py-12">
        <Link
          to="/dashboard"
          className="mb-6 self-start font-display font-bold text-teal"
        >
          &larr; independent<span className="text-coral">.</span>innovators
        </Link>
        <section className="w-full rounded-2xl border-2 border-ink bg-white p-8 shadow-[6px_6px_0_#117a7a]">
          <h1 className="font-display text-2xl font-bold text-teal">
            You&apos;re already signed in
          </h1>
          <p className="mt-2">
            Your browser still has an active session. You can head straight to
            your dashboard, or sign out to switch accounts.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 font-display font-bold">
            <Link
              to="/dashboard"
              className="rounded-full border-2 border-ink bg-coral px-6 py-2 shadow-[3px_3px_0_#1f2d2d]"
            >
              Go to dashboard
            </Link>
            <button
              onClick={() =>
                signOut({ redirectUrl: mode === "join" ? "/join" : "/login" })
              }
              className="rounded-full border-2 border-ink bg-white px-6 py-2 shadow-[3px_3px_0_#117a7a]"
            >
              Sign out &amp; switch account
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-4 py-12">
      <Link to="/" className="mb-6 self-start font-display font-bold text-teal">
        &larr; independent<span className="text-coral">.</span>innovators
      </Link>
      {mode === "join" ? (
        <SignUp
          routing="path"
          path="/join"
          signInUrl="/login"
          forceRedirectUrl="/dashboard"
          appearance={appearance}
        />
      ) : (
        <SignIn
          routing="path"
          path="/login"
          signUpUrl="/join"
          fallbackRedirectUrl="/dashboard"
          appearance={appearance}
        />
      )}
    </main>
  );
}
