import { Suspense, lazy } from "react";
import { Link, Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing";
import ErrorBoundary from "./components/ErrorBoundary";
import SessionGate from "./components/SessionGate";
import SiteNav from "./components/SiteNav";
import SiteFooter from "./components/SiteFooter";
import GyroscopeCursor from "./components/GyroscopeCursor";
import DraftingRulers from "./components/DraftingRulers";

const Auth = lazy(() => import("./pages/Auth"));
const Welcome = lazy(() => import("./pages/Welcome"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const PublicProfile = lazy(() => import("./pages/PublicProfile"));
const Directory = lazy(() => import("./pages/Directory"));
const ProjectForm = lazy(() => import("./pages/ProjectForm"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const IdeaGarden = lazy(() => import("./pages/IdeaGarden"));
const IdeaForm = lazy(() => import("./pages/IdeaForm"));
const IdeaDetail = lazy(() => import("./pages/IdeaDetail"));
const Clubs = lazy(() => import("./pages/Clubs"));
const ClubForm = lazy(() => import("./pages/ClubForm"));
const ClubDetail = lazy(() => import("./pages/ClubDetail"));
const ClubInvite = lazy(() => import("./pages/ClubInvite"));
const BlogManage = lazy(() => import("./pages/BlogManage"));
const BlogEditor = lazy(() => import("./pages/BlogEditor"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const Trackers = lazy(() => import("./pages/Trackers"));
const Admin = lazy(() => import("./pages/Admin"));
const Safety = lazy(() => import("./pages/Safety"));
const Setup = lazy(() => import("./pages/Setup"));
const Account = lazy(() => import("./pages/Account"));
const Privacy = lazy(() =>
  import("./pages/Legal").then((m) => ({ default: m.Privacy })),
);
const Terms = lazy(() =>
  import("./pages/Legal").then((m) => ({ default: m.Terms })),
);

function PageLoader() {
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-4xl px-6 py-16 text-center font-display text-sm font-bold text-teal">
        Loading your maker&apos;s desk...
      </main>
    </div>
  );
}

function NotFound() {
  return (
    <div>
      <SiteNav />
      <main className="mx-auto max-w-lg px-6 py-16">
        <div className="rounded-2xl border-2 border-ink bg-white p-8 shadow-[6px_6px_0_#117a7a]">
          <p className="inline-block -rotate-2 rounded-md border-2 border-ink bg-sun px-3 py-1 font-display text-xs font-bold">
            404
          </p>
          <h1 className="mt-4 font-display text-2xl font-bold text-teal">
            That page is not here
          </h1>
          <p className="mt-2">
            The link may be outdated or mistyped. Let&apos;s get you back on
            track.
          </p>
          <Link
            to="/"
            className="ii-btn mt-6 inline-flex items-center rounded-full border-2 border-ink bg-coral px-6 py-2 font-display text-sm font-bold shadow-[4px_4px_0_#1f2d2d]"
          >
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GyroscopeCursor />
      <DraftingRulers />
      <SessionGate>
        <div className="flex min-h-screen flex-col">
          <div className="flex-1">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/join/*" element={<Auth mode="join" />} />
                <Route path="/login/*" element={<Auth mode="login" />} />
                <Route path="/setup" element={<Setup />} />
                <Route path="/dashboard/account" element={<Account />} />
                <Route path="/welcome" element={<Welcome />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/profile" element={<EditProfile />} />
                <Route path="/dashboard/blog" element={<BlogManage />} />
                <Route path="/dashboard/blog/new" element={<BlogEditor />} />
                <Route path="/dashboard/blog/:id/edit" element={<BlogEditor />} />
                <Route path="/dashboard/trackers" element={<Trackers />} />
                <Route path="/u/:username" element={<PublicProfile />} />
                <Route path="/u/:username/blog/:slug" element={<BlogPostPage />} />
                <Route path="/projects" element={<Directory />} />
                <Route path="/projects/new" element={<ProjectForm />} />
                <Route path="/projects/:slug" element={<ProjectDetail />} />
                <Route path="/projects/:slug/edit" element={<ProjectForm />} />
                <Route path="/ideas" element={<IdeaGarden />} />
                <Route path="/ideas/new" element={<IdeaForm />} />
                <Route path="/ideas/:id" element={<IdeaDetail />} />
                <Route path="/clubs" element={<Clubs />} />
                <Route path="/clubs/new" element={<ClubForm />} />
                <Route path="/clubs/join/:code" element={<ClubInvite />} />
                <Route path="/clubs/:slug" element={<ClubDetail />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/safety" element={<Safety />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
          <SiteFooter />
        </div>
      </SessionGate>
    </ErrorBoundary>
  );
}
