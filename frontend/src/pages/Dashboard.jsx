import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useClerk } from "@clerk/react";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";
import ProjectCard from "../components/ProjectCard";

const pill =
  "rounded-full border-2 border-ink bg-white px-6 py-2 shadow-[3px_3px_0_#117a7a]";

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useClerk();

  useEffect(() => {
    api("/profile/me")
      .then((p) => {
        if (!p.onboarded) return navigate("/welcome");
        setProfile(p);
        api("/auth/me")
          .then((u) => setIsAdmin(u.role === "admin"))
          .catch(() => {});
        api("/projects/mine")
          .then(setProjects)
          .catch(() => {});
      })
      .catch(() => navigate("/login"));
  }, [navigate]);

  const logout = () => signOut({ redirectUrl: "/" });

  if (!profile) return null;
  const checklist = [
    ["Write a bio", !!profile.bio],
    ["Add a logo", !!profile.logo_url],
    ["Add a banner", !!profile.banner_url],
    ["Add a link to your work", profile.links.length > 0],
    ["List an accomplishment", profile.accomplishments.length > 0],
    ["Add your first project", projects.length > 0],
  ];
  const done = checklist.filter(([, ok]) => ok).length;

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-4xl px-6 pb-14 pt-6">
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
          <Link to="/dashboard/profile" className={pill}>
            Edit my page
          </Link>
          <Link to="/dashboard/blog" className={pill}>
            My blog
          </Link>
          <Link to="/dashboard/trackers" className={pill}>
            My trackers
          </Link>
          <Link to="/projects" className={pill}>
            Projects
          </Link>
          <Link to="/ideas" className={pill}>
            Idea Garden
          </Link>
          <Link to="/clubs" className={pill}>
            Clubs
          </Link>
          <Link to="/dashboard/account" className={pill}>
            My account
          </Link>
          {isAdmin && (
            <Link to="/admin" className={pill}>
              Admin
            </Link>
          )}
          <button
            onClick={logout}
            className="rounded-full border-2 border-ink bg-white px-6 py-2"
          >
            Log out
          </button>
        </div>

        <section className="mt-10 rounded-2xl border-2 border-ink bg-white p-6 shadow-[6px_6px_0_#117a7a]">
          <h2 className="font-display text-lg font-bold">
            Finish your setup ({done} of {checklist.length})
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

        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-teal">
              My projects
            </h2>
            <Link
              to="/projects/new"
              className="rounded-full border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-bold shadow-[3px_3px_0_#1f2d2d]"
            >
              + Add project
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="mt-3">You have not added a project yet.</p>
          ) : (
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              {projects.map((p) => (
                <ProjectCard key={p.slug} p={p} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
