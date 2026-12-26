import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { api } from "../lib/api";
import { inputClass } from "../lib/options";

export default function Setup() {
  const { userId } = useAuth();
  const [f, setF] = useState({
    username: "",
    age_band: "",
    accepted_rules: false,
  });
  const [error, setError] = useState("");

  if (!userId) return <Navigate to="/join" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/auth/setup", { method: "POST", body: f });
      window.location.assign("/welcome"); // reload so the app sees the account
    } catch (err) {
      if (err.message === "Your account is already set up")
        window.location.assign("/dashboard");
      else setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-14">
      <form
        onSubmit={submit}
        className="space-y-4 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]"
      >
        <h1 className="font-display text-2xl font-bold text-teal">
          One more step
        </h1>
        <label className="block font-bold">
          Username
          <input
            className={`${inputClass} mt-1`}
            placeholder="Letters, numbers, _"
            pattern="[a-zA-Z0-9_]{3,30}"
            value={f.username}
            onChange={(e) => setF({ ...f, username: e.target.value })}
            required
          />
        </label>
        <label className="block font-bold">
          Age group (this cannot be changed later)
          <select
            className={`${inputClass} mt-1`}
            value={f.age_band}
            onChange={(e) => setF({ ...f, age_band: e.target.value })}
            required
          >
            <option value="">Choose one</option>
            <option value="16-17">I am 16 to 17</option>
            <option value="18+">I am 18 or older</option>
          </select>
        </label>
        <label className="flex gap-2 text-sm">
          <input
            type="checkbox"
            checked={f.accepted_rules}
            onChange={(e) => setF({ ...f, accepted_rules: e.target.checked })}
            required
          />
          I agree to the community rules: be kind, keep it public, no romance,
          protect privacy, give honest feedback.
        </label>
        {error && (
          <p role="alert" className="font-bold text-red-700">
            {error}
          </p>
        )}
        <button className="w-full rounded-full border-2 border-ink bg-coral py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d]">
          Finish
        </button>
      </form>
    </main>
  );
}
