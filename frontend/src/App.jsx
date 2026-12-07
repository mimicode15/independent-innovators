import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Welcome from "./pages/Welcome";
import Dashboard from "./pages/Dashboard";
import EditProfile from "./pages/EditProfile";
import PublicProfile from "./pages/PublicProfile";
import Directory from "./pages/Directory";
import ProjectForm from "./pages/ProjectForm";
import ProjectDetail from "./pages/ProjectDetail";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/join" element={<Auth mode="join" />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/dashboard/profile" element={<EditProfile />} />
      <Route path="/u/:username" element={<PublicProfile />} />
      <Route path="/projects" element={<Directory />} />
      <Route path="/projects/new" element={<ProjectForm />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
      <Route path="/projects/:slug/edit" element={<ProjectForm />} />
    </Routes>
  );
}
