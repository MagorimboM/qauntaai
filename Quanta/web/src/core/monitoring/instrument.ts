import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://552efb3e7e0ca1a759650c2afa0dbc0b@o4512539686010880.ingest.us.sentry.io/4512545616691200",
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],
  // Tracing
  // Capture 100% of spans. Reduce this value in production.
  tracesSampleRate: 1.0,
  // Set 'tracePropagationTargets' to control for which URLs distributed tracing should be enabled
  tracePropagationTargets: ["localhost", /^https:\/\/yourserver\.io\/api/],
  // Session Replay
  // Capture 10% of all sessions, plus 100% of sessions with an error.
  // You may want to capture 100% of sessions while in development.
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});