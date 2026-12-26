import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ClerkWithRouter from "./components/ClerkWithRouter.jsx";
import "./index.css";

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {key ? (
      <BrowserRouter>
        <ClerkWithRouter publishableKey={key} />
      </BrowserRouter>
    ) : (
      <p>Add VITE_CLERK_PUBLISHABLE_KEY to frontend/.env.local</p>
    )}
  </StrictMode>,
);
