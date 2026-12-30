import { Link } from "react-router-dom";
import SiteNav from "../components/SiteNav";
import {
  CONTACT_EMAIL,
  GOVERNING_LAW_PLACEHOLDER,
  SITE_NAME,
} from "../lib/site";

const hasGoverningLaw =
  Boolean(GOVERNING_LAW_PLACEHOLDER) &&
  !GOVERNING_LAW_PLACEHOLDER.trim().startsWith("[");

export function Terms() {
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <div className="rounded-2xl border-2 border-ink bg-white p-8 shadow-[6px_6px_0_#117a7a]">
          <h1 className="font-display text-3xl font-bold text-teal">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm opacity-75">Last updated: December 30, 2026</p>

          <p className="mt-4">
            Welcome to {SITE_NAME}. By creating an account or using this site,
            you agree to these Terms of Service, our{" "}
            <Link to="/privacy" className="font-bold text-teal underline">
              Privacy Policy
            </Link>
            , and our{" "}
            <Link to="/safety" className="font-bold text-teal underline">
              Safety and community rules
            </Link>
            .
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            1. Who can join (16+ only)
          </h2>
          <p className="mt-2">
            {SITE_NAME} is built for young founders, creators, and independent
            learners ages 16 to 25. <strong>Users under 16 are not allowed.</strong>{" "}
            You must select your real age group during account setup (16–17 or
            18+). If we learn that an account belongs to someone under 16, we
            will remove the account and its data promptly.
          </p>
          <p className="mt-2">
            If you are 16 or 17, please make sure a parent or legal guardian
            knows you are using the site and agrees where required by local law.
            (Under GDPR, the age of digital consent ranges from 13 to 16 across
            EU/EEA countries, so our 16+ minimum is designed to meet those
            thresholds; COPPA applies to children under 13, who are not
            permitted on {SITE_NAME}.)
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            2. Community rules
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>Be kind: no bullying, hate speech, harassment, or threats.</li>
            <li>
              Keep it public: there are no private 1:1 DMs on {SITE_NAME}. Do
              not try to move minors into private messaging apps or share
              personal contact details (phone numbers, street addresses,
              schools, or private chat invites).
            </li>
            <li>No romantic, dating, or sexual content.</li>
            <li>
              Only upload images and post content that you created or have
              permission to share.
            </li>
            <li>
              Invite-only clubs are grouped by age band (16–17 or 18+) and
              require at least 3 members before posting unlocks. Do not try to
              bypass these protections.
            </li>
          </ul>

          <h2 className="mt-8 font-display text-xl font-bold">
            3. Your content and automated safety checks
          </h2>
          <p className="mt-2">
            You keep ownership of the projects, ideas, blog posts, comments, and
            images you post. By posting on {SITE_NAME}, you give us permission
            to host and display your content on the platform and to check your
            submitted text with automated safety filters (including AI-assisted
            moderation via Groq) to enforce our community rules.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            4. Reporting abuse and copyright (DMCA)
          </h2>
          <p className="mt-2">
            Every public profile, project, idea, club, and post includes a{" "}
            <strong>Report</strong> button. You can also report safety concerns
            or send copyright / DMCA takedown notices to{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-bold text-teal underline"
            >
              {CONTACT_EMAIL}
            </a>
            . For copyright notices, please include the URL of the material, a
            description of the copyrighted work, and your contact information.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            5. Moderation and account removal
          </h2>
          <p className="mt-2">
            We may remove content (including uploaded images) or suspend
            accounts that break these rules or put members at risk. You can
            download a copy of your data or permanently delete your account at
            any time from{" "}
            <Link
              to="/dashboard/account"
              className="font-bold text-teal underline"
            >
              My account
            </Link>
            .
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            6. No guarantees
          </h2>
          <p className="mt-2">
            {SITE_NAME} is provided &ldquo;as is,&rdquo; free of charge. We work
            hard to keep the site running and safe, but we cannot guarantee
            uninterrupted uptime or that automated filters will catch every
            violation.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            7. {hasGoverningLaw ? "Governing law and changes to these terms" : "Changes to these terms"}
          </h2>
          <p className="mt-2">
            {hasGoverningLaw && (
              <>
                These terms are governed by the laws of{" "}
                {GOVERNING_LAW_PLACEHOLDER}, without regard to conflict-of-law
                rules.{" "}
              </>
            )}
            We may update these terms as the platform grows; when we make
            meaningful changes, we will update the &ldquo;Last updated&rdquo;
            date above and post a notice on the site.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">8. Contact</h2>
          <p className="mt-2">
            Questions about these terms? Email us at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-bold text-teal underline"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}

export function Privacy() {
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <div className="rounded-2xl border-2 border-ink bg-white p-8 shadow-[6px_6px_0_#117a7a]">
          <h1 className="font-display text-3xl font-bold text-teal">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm opacity-75">Last updated: December 30, 2026</p>

          <p className="mt-4">
            We believe in collecting only what is needed to run a safe, ad-free
            community. We do not sell your personal information and we do not
            run third-party ad trackers.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            1. What we collect
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong>Account info:</strong> your email address (handled by
              Clerk for sign-in), chosen username, and age group (16–17 or 18+).
            </li>
            <li>
              <strong>Content you post:</strong> your profile, uploaded banner
              and logo images, projects, ideas, comments, club posts, blog
              posts, and goal trackers.
            </li>
            <li>
              <strong>Safety logs:</strong> abuse reports and moderation records
              so we can protect members and enforce our rules.
            </li>
          </ul>

          <h2 className="mt-8 font-display text-xl font-bold">
            2. Minors (ages 16–17) and under-16 policy
          </h2>
          <p className="mt-2">
            {SITE_NAME} is strictly for users ages 16 and older. We do not
            knowingly collect data from anyone under 16. If you believe someone
            under 16 has created an account, or if you are a parent or guardian
            of a 16–17 user and want to ask questions or request account
            deletion, email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-bold text-teal underline"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            and we will act promptly.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            3. Services we use and international transfers
          </h2>
          <p className="mt-2">
            To run {SITE_NAME}, we share only the minimum data needed with these
            trusted infrastructure providers, which may process data in the
            United States or the European Union:
          </p>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong>Clerk:</strong> sign-in and authentication.
            </li>
            <li>
              <strong>Neon (PostgreSQL) &amp; Render:</strong> database and web
              application hosting.
            </li>
            <li>
              <strong>Supabase Storage:</strong> hosting images you upload.
              Before storing an image, our server re-encodes it to strip hidden
              metadata (such as GPS location and camera EXIF data) and downscale
              oversized files.
            </li>
            <li>
              <strong>Groq:</strong> automated AI text and image safety
              moderation. Text and uploaded images are sent to Groq&apos;s API
              to check for rule violations; uploaded images also appear in our
              admin review queue.
            </li>
          </ul>

          <h2 className="mt-8 font-display text-xl font-bold">4. Cookies</h2>
          <p className="mt-2">
            {SITE_NAME} uses <strong>essential cookies only</strong> (set by
            Clerk to keep you signed in and protect against CSRF/bot abuse). All
            web fonts are self-hosted on our server. We do not use advertising
            cookies, cross-site trackers, or third-party analytics scripts.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            5. Data retention
          </h2>
          <p className="mt-2">
            We keep your account and public posts until you edit or delete them.
            If you delete your account from{" "}
            <Link
              to="/dashboard/account"
              className="font-bold text-teal underline"
            >
              My account
            </Link>
            , your profile, projects, posts, and uploaded images are removed
            immediately. Minimal safety/moderation records may be retained only
            as long as needed to prevent abuse or comply with legal obligations.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            6. Your rights and choices
          </h2>
          <p className="mt-2">
            You can export a JSON copy of your data or delete your account at
            any time from{" "}
            <Link
              to="/dashboard/account"
              className="font-bold text-teal underline"
            >
              My account
            </Link>
            . You can also contact{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-bold text-teal underline"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            for privacy requests, corrections, or questions.
          </p>

          <h2 className="mt-8 font-display text-xl font-bold">
            7. Changes to this policy
          </h2>
          <p className="mt-2">
            If we update this Privacy Policy, we will post the new version here
            with an updated date.
          </p>
        </div>
      </main>
    </div>
  );
}
