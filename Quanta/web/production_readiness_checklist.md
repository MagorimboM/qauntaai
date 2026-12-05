# Production Readiness Checklist

> **Pre-deployment verification standard for transitioning cloud applications (Vercel, Railway, AWS) beyond MVP to mass usage.**

| Field               | Value                                     |
| :------------------ | :---------------------------------------- |
| **Application**     |                                           |
| **Release Version** |                                           |
| **Cloud Target**    | _(e.g., Vercel + Railway, AWS ECS + RDS)_ |
| **Review Date**     |                                           |

---

## 1. Security, IAM & Edge Protection

- [x] **Authentication & RBAC:** Verify every protected route enforces auth tokens/sessions and role-based access control (RBAC) on the server, never relying solely on UI guards.
- [x] **Input Validation:** Validate and sanitize all incoming payloads, query parameters, and file uploads strictly at the API boundary to prevent injection and malformed data.
- [x] **CORS, SSL & Headers:** Lock down `Access-Control-Allow-Origin` to exact custom production domains (no wildcards `*`) and enforce HTTPS/TLS, HSTS, and Content Security Policy (CSP) headers.
- [x] **Secrets & IAM Scoping:** Keep zero secrets in Git, isolate Vercel preview vs. production env vars, and restrict AWS IAM roles/S3 bucket policies to strict least-privilege permissions.
- [ ] **WAF & Rate Limiting:** Enable edge WAF/DDoS protection (Vercel Firewall / AWS WAF) and enforce rate limits on auth, public, and high-cost AI/LLM routes to stop abuse.

## 2. Cloud Database & Object Storage

- [x] **Safe Schema Migrations:** Run database migrations cleanly as a pre-deploy step without data loss and disable automatic destructive schema pushes (`db push` / `synchronize: true`).
- [ ] **Indexes & Query Speed:** Confirm indexes exist on foreign keys, frequent filter/sort columns, and search vectors so query latency stays flat under concurrent load.
- [ ] **Serverless Pooling:** Route connections through a transaction-mode pooler (PgBouncer, RDS Proxy, or Prisma Accelerate) so serverless cold starts do not exhaust DB connection limits.
- [ ] **Object Storage Offload:** Stream user uploads directly to external object storage (AWS S3 / Cloudflare R2) via presigned URLs rather than buffering files in container memory or ephemeral disk.
- [ ] **Automated Backups:** Enable point-in-time recovery (PITR) or scheduled automated snapshots, and execute a full test restore procedure prior to opening mass access.

## 3. Cloud Compute, Scaling & Resilience

- [ ] **Function & Timeout Caps:** Audit serverless execution timeouts (Vercel `maxDuration` / AWS Lambda) and container memory limits so heavy endpoints never silently terminate mid-request.
- [ ] **Async Background Jobs:** Offload long-running tasks (emails, AI generation, video/file processing, webhooks) to durable queues or dedicated Railway/ECS workers with retries and dead-letter queues.
- [x] **Edge CDN & Caching:** Configure explicit `Cache-Control` headers, CDN static asset caching, and Redis/edge caching for expensive read queries to absorb sudden traffic surges.
- [ ] **Timeouts & Error Guards:** Catch unhandled exceptions globally and set explicit timeouts with exponential backoff on third-party API calls so slow external services cannot stall worker threads.
- [ ] **Graceful Shutdowns:** Handle `SIGTERM` and `SIGINT` signals in Railway/AWS containers to drain in-flight HTTP requests and close DB/Redis sockets during zero-downtime rolling deploys.

## 4. Observability & Cloud Cost Guardrails

- [ ] **Structured Log Drain:** Emit structured JSON logs (with request ID and user ID, stripped of PII/tokens) and forward ephemeral Vercel/Railway logs to a persistent log drain for retention.
- [x] **Real-Time Error Tracking:** Connect crash and exception alerting (e.g., Sentry) with production source maps uploaded so minified serverless and frontend stack traces resolve cleanly.
- [ ] **Probe & Uptime Checks:** Configure a fast `/health` probe verifying database connectivity for Railway/AWS load balancer health checks and wire up external multi-region uptime alerts.
- [ ] **Auto-Scale & Spend Caps:** Set hard billing limits, AWS Budget alarms, Vercel spend management caps, and max replica/concurrency ceilings so viral traffic or loops cannot cause runaway bills.

## 5. CI/CD Deployment, QA & Compliance

- [x] **Production Build Parity:** Confirm `NODE_ENV=production` is active, source/debug flags are off, and containerized or serverless builds compile cleanly with zero type or bundler errors.
- [x] **CI/CD & Instant Rollback:** Verify automated CI checks gate production merges and confirm instant deployment promotion/rollback works cleanly on Vercel, Railway, or AWS ECS.
- [ ] **Load & Smoke Testing:** Run concurrency load tests against staging to spot cold-start or DB bottlenecks, then run an end-to-end smoke test (auth, core workflow, uploads, billing) on production.
- [ ] **Legal & Data Privacy:** Publish accessible Terms of Service and Privacy Policy pages, and verify user account/data deletion workflows purge records from both DB and S3/R2 buckets.

---

### Release Sign-Off

- **Lead Developer:** ************\_\_\_************
- **Date / Time:** ************\_\_\_************
