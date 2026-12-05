// Import with `const Sentry = require("@sentry/nestjs");` if you are using CJS
import * as Sentry from "@sentry/nestjs"

const dns = process.env.SENTRY_DNS

Sentry.init({
  dsn: dns,
});