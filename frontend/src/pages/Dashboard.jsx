import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api("/profile/me")
      .then((p) => (p.onboarded ? setProfile(p) : navigate("/welcome")))
      .catch(() => navigate("/login"));
  }, [navigate]);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    navigate("/");
  }

  if (!profile) return null;
  const checklist = [
    ["Write a bio", !!profile.bio],
    ["Add a logo", !!profile.logo_url],
    ["Add a banner", !!profile.banner_url],
    ["Add a link to your work", profile.links.length > 0],
    ["List an accomplishment", profile.accomplishments.length > 0],
  ];
  const done = checklist.filter(([, ok]) => ok).length;

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="font-display text-3xl font-bold text-teal">
        Hi, {profile.display_name}!
      </h1>
      <div className="mt-6 flex flex-wrap gap-3 font-display font-bold">
        <Link
          to={`/u/${profile.username}`}
          className="rounded-full border-2 border-ink bg-coral px-6 py-2 shadow-[3px_3px_0_#1f2d2d]"
        >
          View my page
        </Link>
        <Link
          to="/dashboard/profile"
          className="rounded-full border-2 border-ink bg-white px-6 py-2 shadow-[3px_3px_0_#117a7a]"
        >
          Edit my page
        </Link>
        <button
          onClick={logout}
          className="rounded-full border-2 border-ink bg-white px-6 py-2"
        >
          Log out
        </button>
      </div>

      <section className="mt-10 rounded-2xl border-2 border-ink bg-white p-6 shadow-[6px_6px_0_#117a7a]">
        <h2 className="font-display text-lg font-bold">
          Finish your page ({done} of {checklist.length})
        </h2>
        <ul className="mt-3 space-y-1">
          {checklist.map(([label, ok]) => (
            <li key={label} className={ok ? "text-teal" : ""}>
              {ok ? "Done: " : "To do: "}
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-2xl border-2 border-ink bg-mint p-6">
        <h2 className="font-display text-lg font-bold">Coming soon</h2>
        <p className="mt-1">
          Project directory, Idea Garden, clubs, blog, and trackers.
        </p>
      </section>
    </main>
  );
}
