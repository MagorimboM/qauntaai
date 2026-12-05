import * as Sentry from "@sentry/react";

// Error tracking. Install first:  bun add @sentry/react
// With no VITE_SENTRY_DSN (local development) nothing is sent and errors only
// go to the console. Put it at @/common/monitoring/monitoring.ts.
const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;


// Call once, before the app renders (see README: main.tsx)
export function initMonitoring() {
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    // Set VITE_RELEASE to the git commit in Vercel so errors map to a deploy
    release: import.meta.env.VITE_RELEASE as string | undefined,
    // Performance sampling: 10% of page loads
    tracesSampleRate: 0.1,
        integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.browserProfilingIntegration()
  ],
  });
}

// Report an error the app caught itself (the error boundary uses this)
export function captureError(
  error: unknown,
  context?: Record<string, unknown>,
) {
  if (dsn) Sentry.captureException(error, { extra: context });
  else console.error(error, context);
}

// Tag errors with who and which company, so one user's problem can be found.
// Ids only: no names or emails.
export function setMonitoringScope(scope: {
  userId?: string | null;
  companyId?: string | null;
}) {
  if (!dsn) return;
  Sentry.setUser(scope.userId ? { id: scope.userId } : null);
  Sentry.setTag("companyId", scope.companyId ?? "none");
}

Sentry.metrics.count('button_click', 1);
Sentry.metrics.gauge('page_load_time', 150);
Sentry.metrics.distribution('response_time', 200);
