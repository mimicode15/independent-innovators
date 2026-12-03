import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/join" element={<Auth mode="join" />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}
