import PageSkeleton from "../components/PageSkeleton";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { CATEGORIES, inputClass } from "../lib/options";
import PalettePicker from "../components/PalettePicker";
import ImageUpload from "../components/ImageUpload";

export default function Welcome() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [cats, setCats] = useState([]);
  const [accent, setAccent] = useState("coral");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/profile/me")
      .then((p) => {
        setProfile(p);
        setName(p.display_name);
        setBio(p.bio);
        setCats(p.categories);
        setAccent(p.accent);
      })
      .catch(() => navigate("/login"));
  }, [navigate]);

  const toggle = (c) =>
    setCats(
      cats.includes(c)
        ? cats.filter((x) => x !== c)
        : cats.length < 6
          ? [...cats, c]
          : cats,
    );

  async function finish() {
    setError("");
    try {
      await api("/profile/me", {
        method: "PUT",
        body: {
          display_name: name || profile.username,
          bio,
          categories: cats,
          accent,
          onboarded: true,
        },
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!profile) return <PageSkeleton variant="form" label="Loading your welcome desk..." />;
  return (
    <main className="mx-auto max-w-xl px-6 py-14">
      <p className="font-display text-sm font-bold text-coral">
        Step {step} of 2
      </p>
      <div className="mt-2 rounded-2xl border-2 border-ink bg-cream p-8 shadow-[6px_6px_0_#117a7a]">
        {step === 1 ? (
          <>
            <h1 className="font-display text-2xl font-bold text-teal">
              What do you build?
            </h1>
            <p className="mt-1 text-sm">
              Pick up to 6. This helps others find you.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cats.includes(c)}
                  onClick={() => toggle(c)}
                  className={`rounded-full border-2 border-ink px-4 py-1 font-bold ${cats.includes(c) ? "bg-coral" : "bg-white"}`}
                >
                  {c}
                </button>
              ))}
            </div>
            <label className="mt-6 block font-bold" htmlFor="bio">
              Say hi in one line
            </label>
            <input
              id="bio"
              className={`${inputClass} mt-1`}
              maxLength={160}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="I run a teen poetry zine and need an editor"
            />
            <button
              onClick={() => setStep(2)}
              className="mt-6 rounded-full border-2 border-ink bg-coral px-7 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
            >
              Next
            </button>
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-teal">
              Make it yours
            </h1>
            <label className="mt-4 block font-bold" htmlFor="name">
              Display name
            </label>
            <input
              id="name"
              className={`${inputClass} mt-1`}
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <p className="mt-5 font-bold">Your color</p>
            <div className="mt-2">
              <PalettePicker value={accent} onChange={setAccent} />
            </div>
            <p className="mt-5 font-bold">Logo or photo (optional)</p>
            <div className="mt-2 flex items-center gap-3">
              <ImageUpload
                kind="logo"
                label="Choose image"
                onDone={setProfile}
              />
              {profile.logo_url && (
                <img
                  src={profile.logo_url}
                  alt="Your logo"
                  className="h-12 w-12 rounded-full border-2 border-ink object-cover"
                />
              )}
            </div>
            <p className="mt-4 text-sm">
              Tip: do not use a photo with personal details like your address or
              school.
            </p>
            {error && (
              <p role="alert" className="mt-3 font-bold text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="rounded-full border-2 border-ink bg-white px-6 py-2 font-display font-bold"
              >
                Back
              </button>
              <button
                onClick={finish}
                className="rounded-full border-2 border-ink bg-coral px-7 py-2 font-display font-bold shadow-[3px_3px_0_#1f2d2d]"
              >
                Finish
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
