/**
 * main.tsx
 *
 * The entry point of the app. It starts error monitoring, then renders App
 * inside the error boundary, the Clerk sign-in provider and the router.
 */

import { StrictMode } from "react";
import './core/monitoring/instrument.ts'; 
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { BrowserRouter } from "react-router";
import "@/index.css";
import { ClerkProvider } from "@clerk/react";
import * as Sentry from "@sentry/react"

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPublishableKey) {
  throw new Error(
    "Missing VITE_CLERK_PUBLISHABLE_KEY -- add it to your .env file (get it from your Clerk dashboard).",
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Sentry.ErrorBoundary fallback={<p>An error has occurred</p>}>
      <ClerkProvider publishableKey={clerkPublishableKey}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClerkProvider>
    </Sentry.ErrorBoundary>
  </StrictMode>,
);