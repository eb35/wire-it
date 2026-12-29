import { ClerkProvider } from "@clerk/clerk-react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { getClerkPublishableKey, isClerkEnabled, loadClerkConfig } from "./lib/clerk";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

void loadClerkConfig().then(() => {
  const clerkPublishableKey = getClerkPublishableKey();
  root.render(
    <StrictMode>
      {isClerkEnabled() ? (
        <ClerkProvider publishableKey={clerkPublishableKey} afterSignOutUrl="/">
          <App />
        </ClerkProvider>
      ) : (
        <App />
      )}
    </StrictMode>,
  );
});
