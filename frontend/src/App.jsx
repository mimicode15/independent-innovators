import { Link, Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Welcome from "./pages/Welcome";
import Dashboard from "./pages/Dashboard";
import EditProfile from "./pages/EditProfile";
import PublicProfile from "./pages/PublicProfile";
import Directory from "./pages/Directory";
import ProjectForm from "./pages/ProjectForm";
import ProjectDetail from "./pages/ProjectDetail";
import IdeaGarden from "./pages/IdeaGarden";
import IdeaForm from "./pages/IdeaForm";
import IdeaDetail from "./pages/IdeaDetail";
import Clubs from "./pages/Clubs";
import ClubForm from "./pages/ClubForm";
import ClubDetail from "./pages/ClubDetail";
import ClubInvite from "./pages/ClubInvite";
import BlogManage from "./pages/BlogManage";
import BlogEditor from "./pages/BlogEditor";
import BlogPostPage from "./pages/BlogPostPage";
import Trackers from "./pages/Trackers";
import Admin from "./pages/Admin";
import Safety from "./pages/Safety";
import { Privacy, Terms } from "./pages/Legal";
import Setup from "./pages/Setup";
import Account from "./pages/Account";
import ErrorBoundary from "./components/ErrorBoundary";
import SessionGate from "./components/SessionGate";
import SiteNav from "./components/SiteNav";
import GyroscopeCursor from "./components/GyroscopeCursor";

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
      <SessionGate>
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
      </SessionGate>
    </ErrorBoundary>
  );
}
