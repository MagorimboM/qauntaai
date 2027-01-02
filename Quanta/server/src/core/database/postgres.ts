import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../../generated/prisma/client";

// TODO :: [infra] Nothing writes to AuditLog yet, insert a row from each mutation
// TODO :: [infra] Add indexes on companyId, userId and categoryId (every filter is a full scan today)
// TODO :: [infra] Raise the Prisma connection pool or put PgBouncer in front of Postgres
// TODO :: [infra] Add rate limiting
// TODO :: [infra] Cache rarely-changing data such as categories
// TODO :: [infra] Audit the queries we haven't reviewed for fan-out and N+1 bugs
// DONE :: Migrations now run on every deploy via `start:prod` (prisma migrate deploy)

let prismaInstance: PrismaClient | null = null;

// SSL settings for the database connection.
// DigitalOcean signs its database certificate with its own CA, so the app must be given
// that CA to verify it. Set DATABASE_CA_CERT=${<db-name>.CA_CERT} in the App Spec.
// Without DATABASE_CA_CERT (e.g. a local Postgres with no SSL), no SSL settings are applied.
function getSslConfig() {
  const ca = process.env.DATABASE_CA_CERT;
  if (!ca) return undefined;

  return {
    // Some dashboards store the certificate with literal "\n" instead of real line breaks
    ca: ca.replace(/\\n/g, "\n"),
    rejectUnauthorized: true,
  };
}

export function getPrismaClient(): PrismaClient {
  if (prismaInstance) return prismaInstance;

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set — check your .env file (local dev) or the app's environment variables on DigitalOcean.",
    );
  }

  const ssl = getSslConfig();

  // pg lets `sslmode` in the URL override the ssl settings we pass in,
  // so remove it when we're supplying our own certificate.
  const url = new URL(databaseUrl);
  if (ssl) url.searchParams.delete("sslmode");

  const adapter = new PrismaPg({ connectionString: url.toString(), ssl });
  prismaInstance = new PrismaClient({ adapter });

  return prismaInstance;
}

// Proxy instance to maintain backward compatibility with existing `import { prisma }` statements
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop);
    return typeof value === "function" ? value.bind(client) : value;
  },
});