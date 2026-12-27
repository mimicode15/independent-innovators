import { Link } from "react-router-dom";
import SiteNav from "../components/SiteNav";

export function Terms() {
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <h1 className="font-display text-3xl font-bold text-teal">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm opacity-75">Last updated: December 2026</p>

        <p className="mt-4">
          Welcome to Independent Innovators. By creating an account or using
          this site, you agree to these terms and our{" "}
          <Link to="/safety" className="font-bold text-teal underline">
            Safety and community rules
          </Link>
          .
        </p>

        <h2 className="mt-8 font-display text-xl font-bold">1. Who can join</h2>
        <p className="mt-2">
          Independent Innovators is for young founders, creators, and
          independent learners ages 16 to 25. You must choose your real age
          group during setup. If you are 16 or 17, make sure a parent or
          guardian knows you are using the site if required where you live.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold">
          2. Community rules
        </h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>Be kind: no bullying, hate speech, harassment, or threats.</li>
          <li>
            Keep it public: do not try to move minors into private messaging
            apps or share personal contact details (phone numbers, addresses,
            schools).
          </li>
          <li>No romantic, dating, or sexual content.</li>
          <li>
            Only post content and images you created or have permission to
            share.
          </li>
        </ul>

        <h2 className="mt-8 font-display text-xl font-bold">3. Your content</h2>
        <p className="mt-2">
          You keep ownership of the projects, ideas, blog posts, and images you
          post. You give Independent Innovators permission to display them on
          the platform and check your text with automated safety filters so we
          can keep the community safe.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold">
          4. Moderation and account removal
        </h2>
        <p className="mt-2">
          We may remove content or suspend accounts that break these rules or
          put members at risk. You can download your data or delete your account
          at any time from{" "}
          <Link
            to="/dashboard/account"
            className="font-bold text-teal underline"
          >
            My account
          </Link>
          .
        </p>

        <h2 className="mt-8 font-display text-xl font-bold">
          5. No guarantees
        </h2>
        <p className="mt-2">
          Independent Innovators is provided as-is, free of charge. We do our
          best to keep the site running and safe, but we cannot promise zero
          downtime or that every bad post will be caught automatically.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold">6. Contact</h2>
        <p className="mt-2">
          Questions about these terms? Reach out to our team at{" "}
          <strong>hello@your-domain.com</strong>.
        </p>
      </main>
    </div>
  );
}

export function Privacy() {
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <h1 className="font-display text-3xl font-bold text-teal">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm opacity-75">Last updated: December 2026</p>

        <p className="mt-4">
          We collect only what is needed to run Independent Innovators safely
          and never sell your personal information.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold">
          1. What we collect
        </h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            <strong>Account info:</strong> your email address (verified through
            Clerk), username, and age group (16–17 or 18+).
          </li>
          <li>
            <strong>Content you create:</strong> your profile, projects, ideas,
            comments, club posts, blog posts, trackers, and uploaded images.
          </li>
          <li>
            <strong>Safety records:</strong> reports you submit and brief
            excerpts of blocked text so human moderators can review false
            positives and repeat abuse.
          </li>
        </ul>

        <h2 className="mt-8 font-display text-xl font-bold">
          2. Services we use to run the site
        </h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            <strong>Clerk</strong> handles sign-in, email verification, and
            password security.
          </li>
          <li>
            <strong>Groq</strong> checks user-submitted text for safety before
            it is published.
          </li>
          <li>
            <strong>Cloudflare R2</strong> stores uploaded profile and project
            images.
          </li>
          <li>
            <strong>Neon &amp; Render</strong> host our database and web server.
          </li>
        </ul>

        <h2 className="mt-8 font-display text-xl font-bold">
          3. Your choices and rights
        </h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            <strong>Download your data:</strong> visit{" "}
            <Link
              to="/dashboard/account"
              className="font-bold text-teal underline"
            >
              My account
            </Link>{" "}
            to export a copy of your account and content as JSON.
          </li>
          <li>
            <strong>Delete your account:</strong> visit{" "}
            <Link
              to="/dashboard/account"
              className="font-bold text-teal underline"
            >
              My account
            </Link>{" "}
            to permanently delete your account, content, and uploaded images.
          </li>
        </ul>

        <h2 className="mt-8 font-display text-xl font-bold">4. Contact</h2>
        <p className="mt-2">
          Privacy questions or parent/guardian requests? Contact{" "}
          <strong>joy.eden.ashby@gmail.com</strong>.
        </p>
      </main>
    </div>
  );
}
