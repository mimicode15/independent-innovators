import { useNavigate } from "react-router-dom";
import { ClerkProvider } from "@clerk/react";
import App from "../App";

// Lets Clerk move between pages without reloading the site.
export default function ClerkWithRouter({ publishableKey }) {
  const navigate = useNavigate();
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/login"
      signUpUrl="/join"
      afterSignOutUrl="/"
    >
      <App />
    </ClerkProvider>
  );
}
