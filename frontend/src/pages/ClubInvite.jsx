import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import SiteNav from "../components/SiteNav";

export default function ClubInvite() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [club, setClub] = useState(null);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/clubs/invite/${code}`)
      .then(setClub)
      .catch(() => setMissing(true));
  }, [code]);

  async function join() {
    setError("");
    try {
      const r = await api(`/clubs/invite/${code}/join`, { method: "POST" });
      navigate(`/clubs/${r.slug}`);
    } catch (e) {
      setError(
        e.message === "Not signed in"
          ? "Please log in or join first, then open this invite link again."
          : e.message,
      );
    }
  }

  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-xl px-6 pb-16">
        {missing && <p className="font-bold">This invite link is not valid.</p>}
        {club && (
          <div className="rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]">
            <p className="font-display text-sm font-bold text-coral">
              You are invited to join
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold">
              {club.name}
            </h1>
            <p className="mt-3">{club.description}</p>
            <p className="mt-3 text-sm font-bold text-teal">
              {club.member_count}{" "}
              {club.member_count === 1 ? "member" : "members"}
            </p>
            {error && (
              <p role="alert" className="mt-3 font-bold text-red-700">
                {error}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3 font-display font-bold">
              <button
                onClick={join}
                className="rounded-full border-2 border-ink bg-coral px-7 py-2 shadow-[3px_3px_0_#1f2d2d]"
              >
                Join club
              </button>
              <Link
                to="/login"
                className="rounded-full border-2 border-ink bg-white px-6 py-2"
              >
                Log in
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
