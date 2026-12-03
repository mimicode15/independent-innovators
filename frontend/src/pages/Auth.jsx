import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

const input = "w-full rounded-xl border-2 border-ink bg-white px-4 py-2";

export default function Auth({ mode }) {
  const join = mode === "join";
  const navigate = useNavigate();
  const [f, setF] = useState({
    email: "",
    username: "",
    password: "",
    age_band: "18+",
    accepted_rules: false,
  });
  const [error, setError] = useState("");
  const set = (k) => (e) =>
    setF({
      ...f,
      [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api(join ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: join ? f : { email: f.email, password: f.password },
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Link to="/" className="font-display font-bold text-teal">
        &larr; independent.innovators
      </Link>
      <form
        onSubmit={submit}
        className="mt-6 space-y-4 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]"
      >
        <h1 className="font-display text-2xl font-bold text-teal">
          {join ? "Join the crew" : "Welcome back"}
        </h1>
        <input
          className={input}
          type="email"
          placeholder="Email"
          value={f.email}
          onChange={set("email")}
          required
        />
        {join && (
          <input
            className={input}
            placeholder="Username (letters, numbers, _)"
            value={f.username}
            onChange={set("username")}
            required
          />
        )}
        <input
          className={input}
          type="password"
          placeholder="Password (8+ characters)"
          value={f.password}
          onChange={set("password")}
          required
        />
        {join && (
          <>
            <select
              className={input}
              value={f.age_band}
              onChange={set("age_band")}
            >
              <option value="16-17">I am 16 to 17</option>
              <option value="18+">I am 18 or older</option>
            </select>
            <label className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={f.accepted_rules}
                onChange={set("accepted_rules")}
                required
              />
              I agree to the community rules: be kind, keep it public, no
              romance, protect privacy, give honest feedback.
            </label>
          </>
        )}
        {error && (
          <p role="alert" className="font-bold text-red-700">
            {error}
          </p>
        )}
        <button className="w-full rounded-full border-2 border-ink bg-coral py-3 font-display font-bold shadow-[3px_3px_0_#1f2d2d]">
          {join ? "Create account" : "Log in"}
        </button>
        <p className="text-sm">
          {join ? (
            <>
              Already a member?{" "}
              <Link className="font-bold underline" to="/login">
                Log in
              </Link>
            </>
          ) : (
            <>
              New here?{" "}
              <Link className="font-bold underline" to="/join">
                Join
              </Link>
            </>
          )}
        </p>
      </form>
    </main>
  );
}
