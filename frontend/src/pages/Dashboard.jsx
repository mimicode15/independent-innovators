import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api("/auth/me")
      .then(setUser)
      .catch(() => navigate("/login"));
  }, [navigate]);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    navigate("/");
  }

  if (!user) return null;
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-bold text-teal">
        Welcome, {user.username}!
      </h1>
      <p className="mt-4">Your dashboard is coming soon.</p>
      <button
        onClick={logout}
        className="mt-6 rounded-full border-2 border-ink bg-white px-6 py-2 font-display font-bold"
      >
        Log out
      </button>
    </main>
  );
}
