import SiteNav from "../components/SiteNav";

const rules = [
  [
    "Be kind.",
    "No bullying, hate, or harassment. Disagree with ideas, not people.",
  ],
  [
    "Keep it public.",
    "There are no private one-on-one messages here. Conversations happen in the open or in clubs.",
  ],
  [
    "No romance.",
    "This is a place to build and learn. No flirting, dating, or sexual content.",
  ],
  [
    "Protect privacy.",
    "Do not share phone numbers, email addresses, home addresses, or schools, yours or anyone else's.",
  ],
  [
    "Give honest, useful feedback.",
    "Tell people what works and what could be better.",
  ],
];

export default function Safety() {
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <h1 className="font-display text-3xl font-bold text-teal">
          Safety and community rules
        </h1>
        <p className="mt-3">
          Independent Innovators is for ages 16 to 25. Safety is built into how
          the site works, not added on top.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold">Our five rules</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {rules.map(([t, d]) => (
            <li key={t}>
              <strong>{t}</strong> {d}
            </li>
          ))}
        </ol>

        <h2 className="mt-8 font-display text-xl font-bold">
          How we check things
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Text you save (profiles, projects, ideas, clubs, blog posts,
            trackers, and usernames) is checked by simple filters and an AI
            safety check before it appears. Your text is sent to Groq for that
            check. If the check is unavailable, saving pauses instead of letting
            unchecked text through.
          </li>
          <li>
            Uploaded images are re-encoded on our server to strip hidden photo
            metadata (such as GPS location and camera EXIF data), screened with
            an automated vision check via Groq when available, and listed in our
            admin review queue. Please upload logos, artwork, or project
            screenshots rather than photos of real people&apos;s faces or
            personal info.
          </li>
          <li>
            Content that is blocked is logged briefly so our admin can review
            mistakes and repeat problems.
          </li>
          <li>
            Every public profile, project, idea, club, and post has a Report
            button. Humans review reports, and AI never makes the final call on
            removing someone.
          </li>
          <li>
            No system is perfect. We do not promise that everything is caught,
            only that we take every report seriously.
          </li>
        </ul>

        <h2 className="mt-8 font-display text-xl font-bold">
          If you need support
        </h2>
        <p className="mt-3">
          If you are having a hard time, you are not alone. findahelpline.com
          lists free support lines around the world. If someone is in immediate
          danger, contact your local emergency services.
        </p>
      </main>
    </div>
  );
}
