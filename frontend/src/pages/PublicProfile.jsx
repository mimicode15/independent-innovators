import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import ProfileView from "../components/ProfileView";
import ReportButton from "../components/ReportButton";

export default function PublicProfile() {
  const { username } = useParams();
  const [p, setP] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setP(null);
    setMissing(false);
    api(`/profiles/${username}`)
      .then(setP)
      .catch(() => setMissing(true));
  }, [username]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link to="/" className="font-display font-bold text-teal">
        independent<span className="text-coral">.</span>innovators
      </Link>
      <div className="mt-6">
        {missing && <p className="font-bold">No one here by that name yet.</p>}
        {p && (
          <>
            <ProfileView p={p} />
            <div className="mt-4">
              <ReportButton contentType="profile" target={p.username} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
