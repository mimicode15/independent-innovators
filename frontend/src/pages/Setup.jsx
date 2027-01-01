import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";
import FieldError from "../components/FieldError";
import { fieldBorder } from "../lib/validation";

const USERNAME_RE = /^[a-zA-Z0-9_]{3,30}$/;

function validateSetup(f) {
  const errs = {};
  const u = f.username.trim();
  if (!USERNAME_RE.test(u)) {
    errs.username =
      "Username must be 3–30 characters using only letters, numbers, and underscores.";
  }
  if (f.age_band !== "16-17" && f.age_band !== "18+") {
    errs.age_band = "Please choose your age group.";
  }
  if (!f.accepted_rules) {
    errs.accepted_rules =
      "Please confirm you are 16+ and agree to the community rules and policies.";
  }
  return errs;
}

export default function Setup() {
  const { userId } = useAuth();
  const [f, setF] = useState({
    username: "",
    age_band: "",
    accepted_rules: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!userId) return <Navigate to="/join" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    const errs = validateSetup(f);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const id = errs.username
        ? "setup-username"
        : errs.age_band
          ? "setup-age"
          : "setup-rules";
      document.getElementById(id)?.focus();
      return;
    }

    setBusy(true);
    try {
      await api("/auth/setup", {
        method: "POST",
        body: { ...f, username: f.username.trim() },
      });
      window.location.assign("/welcome"); // reload so the app sees the account
    } catch (err) {
      if (err.message === "Your account is already set up") {
        window.location.assign("/dashboard");
      } else {
        setError(err.message);
        setBusy(false);
      }
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-14">
      <form
        noValidate
        onSubmit={submit}
        className="space-y-4 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]"
      >
        <h1 className="font-display text-2xl font-bold text-teal">
          One more step
        </h1>
        <p className="text-sm text-ink/80">
          Independent Innovators is for makers ages 16–25. Users under 16 are
          not permitted.
        </p>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label className="font-bold" htmlFor="setup-username">
              Username <span className="text-coral">*</span>
            </label>
            <span className="text-xs font-bold text-ink/70">
              {f.username.trim().length}/30
            </span>
          </div>
          <input
            id="setup-username"
            className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.username)}`}
            placeholder="Letters, numbers, _"
            maxLength={30}
            value={f.username}
            onChange={(e) => {
              setF({ ...f, username: e.target.value });
              setError("");
              if (fieldErrors.username)
                setFieldErrors((p) => ({ ...p, username: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.username)}
          />
          <FieldError message={fieldErrors.username} />
        </div>

        <div>
          <label className="block font-bold" htmlFor="setup-age">
            Age group (this cannot be changed later){" "}
            <span className="text-coral">*</span>
          </label>
          <select
            id="setup-age"
            className={`${inputClass} mt-1 ${fieldBorder(fieldErrors.age_band)}`}
            value={f.age_band}
            onChange={(e) => {
              setF({ ...f, age_band: e.target.value });
              setError("");
              if (fieldErrors.age_band)
                setFieldErrors((p) => ({ ...p, age_band: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.age_band)}
          >
            <option value="">Choose one</option>
            <option value="16-17">I am 16 to 17</option>
            <option value="18+">I am 18 or older</option>
          </select>
          <FieldError message={fieldErrors.age_band} />
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-sm leading-snug">
            <input
              id="setup-rules"
              type="checkbox"
              className="mt-1 h-4 w-4 shrink-0"
              checked={f.accepted_rules}
              onChange={(e) => {
                setF({ ...f, accepted_rules: e.target.checked });
                setError("");
                if (fieldErrors.accepted_rules)
                  setFieldErrors((p) => ({ ...p, accepted_rules: "" }));
              }}
              aria-invalid={Boolean(fieldErrors.accepted_rules)}
            />
            <span>
              I confirm I am at least 16 years old and agree to the{" "}
              <Link
                to="/safety"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-teal underline"
              >
                community rules
              </Link>{" "}
              (be kind, keep it public, no romance, protect privacy), the{" "}
              <Link
                to="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-teal underline"
              >
                Terms of Service
              </Link>
              , and the{" "}
              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-teal underline"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <FieldError message={fieldErrors.accepted_rules} />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border-2 border-red-700 bg-red-50 px-4 py-2 text-sm font-bold text-red-800"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          onMouseDown={(e) => e.preventDefault()}
          className="ii-btn min-h-[44px] w-full rounded-full border-2 border-ink bg-coral py-3 font-display font-bold shadow-[4px_4px_0_#1f2d2d] disabled:opacity-60"
        >
          {busy ? "Setting up..." : "Finish"}
        </button>
      </form>
    </main>
  );
}
