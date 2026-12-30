# Quanta AI

Quanta AI is a web app for quantity surveyors in construction. A company keeps a library of "recipes" (the materials, labour and overheads needed to build one unit of something), applies them to the measurements of a project, and gets a bill of quantities. An AI assistant answers questions about the project's uploaded documents.

- [How it fits together](#how-it-fits-together)
- [Run it on your computer](#run-it-on-your-computer)
- [Settings (environment variables)](#settings-environment-variables)
- [Before you deploy](#before-you-deploy)
- [Deploy on AWS](#deploy-on-aws)
- [Deploy on Render](#deploy-on-render)
- [Deploy on Railway](#deploy-on-railway)
- [Check that a deployment works](#check-that-a-deployment-works)
- [Troubleshooting](#troubleshooting)
- [Known problems](#known-problems)

## What the app does

| Area | What a user can do |
| --- | --- |
| Workspaces | Create companies and switch between them |
| Projects | Create projects with client, site and wind class details |
| Recipe library and builder | Keep recipes, materials, labour, overheads and cost centres |
| Quantity takeoff | Add measured line items and export a bill of quantities as PDF |
| Documents | Upload PDF specifications to a project |
| AI assistant | Ask questions about the uploaded documents |
| Dashboard and settings | See recent work, edit company details and the team list |

## How it fits together

```mermaid
flowchart LR
    U[Browser] --> W[Web app<br/>React + Vite]
    U -->|sign in| C[Clerk]
    W -->|/api with Clerk token| A[API<br/>NestJS on Bun]
    C -->|webhook| A
    A --> P[(PostgreSQL<br/>+ pgvector)]
    A --> S[(Amazon S3<br/>PDF files)]
    A --> O[OpenAI]
```

| Part | Technology | Folder |
| --- | --- | --- |
| Web app | React, Vite, Tailwind | `Quanta/web` |
| API | NestJS, Prisma, run by Bun | `Quanta/server` |
| Database | PostgreSQL with the `pgvector` extension | schema in `Quanta/server/prisma` |
| Sign-in | [Clerk](https://clerk.com) | |
| File storage | Amazon S3, region `ap-southeast-2` (Sydney). Required even if you host elsewhere | |
| AI | OpenAI | |
| Error tracking (optional) | Sentry | |

Feature specifications are in `docs/`. `docs/authentication.md` describes an older sign-in design; the app uses Clerk.

## Run it on your computer

### 1. Install the tools

- [Git](https://git-scm.com/downloads)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) or OrbStack (only used to run the database)
- [Bun](https://bun.com/docs/installation) 1.3 or later. It installs packages and runs the code. Use Bun, not `npm`: the `package-lock.json` files are out of date.

### 2. Create the outside accounts

You need your own keys. Ask your team first; they may already have shared development accounts.

| Service | What to create | What you copy |
| --- | --- | --- |
| Clerk | An application (development instance) | Publishable key (`pk_test_...`), secret key (`sk_test_...`) |
| OpenAI | An API key | The key |
| AWS | A private S3 bucket in Sydney and an IAM user for it ([steps](#aws-step-1-file-storage)) | Bucket name, bucket URL, access key, secret key |

### 3. Get the code and start the database

```bash
git clone https://github.com/MagorimboM/qauntaai.git
cd qauntaai/Quanta
docker compose up -d --wait postgres
```

The first start creates all tables, enables `pgvector` and loads sample data.

Only start the `postgres` service. The `web` and `server` services in `docker-compose.yml` are not set up with the keys or the right API address.

### 4. Start the API

```bash
cd server
bun install --frozen-lockfile
bunx prisma generate
```

Create the file `Quanta/server/.env` (Git ignores it):

```ini
DATABASE_URL=postgresql://postgres:quanta_password@localhost:5432/quanta
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=
OPEN_AI_KEY=sk-...
AWS_S3_ACCESS_KEY=...
AWS_S3_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET_NAME=your-bucket
AWS_S3_BUCKET_URL=https://your-bucket.s3.ap-southeast-2.amazonaws.com
PORT=3000
```

```bash
bun run start:dev
```

Wait for `Nest application successfully started`.

### 5. Start the web app

In a second terminal, from `Quanta/web`, create `.env.local` (Git ignores files ending in `.local`):

```ini
VITE_API_URL=http://localhost:3000/api
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

The publishable key and the server's secret key **must come from the same Clerk application**. A `.env` file with another key is committed, and `.env.local` overrides it.

```bash
bun install --frozen-lockfile
bun run dev
```

Open <http://localhost:5173>, register, and create a company.

### Tests

```bash
cd Quanta/server
bun test
```

Some existing tests expect particular sample rows in a running database, and 5 of them currently fail.

To start the database again from nothing (this deletes your local data): `docker compose down -v`.

## Settings (environment variables)

### API (`Quanta/server`)

| Name | Required | What it is |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key |
| `CLERK_WEBHOOK_SECRET` | For the webhook | Signing secret of the Clerk webhook (`whsec_...`) |
| `OPEN_AI_KEY` | Yes | OpenAI key. The server will not start without it. Note the spelling |
| `AWS_S3_ACCESS_KEY`, `AWS_S3_SECRET_ACCESS_KEY` | For files | IAM user keys |
| `AWS_S3_BUCKET_NAME` | For files | Bucket name |
| `AWS_S3_BUCKET_URL` | For files | `https://<bucket>.s3.ap-southeast-2.amazonaws.com` |
| `PORT` | No | Default 3000 |
| `SENTRY_DNS` | No | Sentry address. The code really does spell it `DNS` |

### Web app (`Quanta/web`)

These are read **when the app is built**, not when it runs. After changing one, rebuild.

| Name | Required | What it is |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Public address of the API, **ending in `/api`** |
| `VITE_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key |

Anything starting with `VITE_` is visible to everyone who opens the site. Never put a secret there.

The web app sends errors and session recordings to a Sentry project whose address is written into `Quanta/web/src/core/monitoring/instrument.ts`. Change or remove it if that is not your project.

## Before you deploy

Read this once, whichever host you choose.

1. **Fix file storage first.** Until [pull request #1](https://github.com/MagorimboM/qauntaai/pull/1) is merged, two documents with the same name overwrite each other, across all users. Do not give real users a deployment without it.
2. **Run the API with `bun src/main.ts`.** `bun run build` followed by `bun run start:prod` does not work: the built files fail with `Cannot find module`.
3. **Load the database schema yourself.** A new database is empty. You run two SQL files, in this order: `migration.sql`, then `vector.sql`. Do **not** load `seed.sql`; it is sample data. Do not use `prisma migrate`: `prisma.config.ts` only points at a local database.
4. **You need a domain name for real users.** Clerk's production keys require a domain you own and can add DNS records to. For a private trial, development keys (`pk_test_`, `sk_test_`) work, with lower limits.
5. **Web and API on different addresses?** Then add the web address to `ALLOWED_ORIGINS` in `Quanta/server/src/main.ts`, or the browser blocks every request. The AWS guide puts both on one address, so it needs no change.
6. **Keep secrets out of Git.** Type them into the host's settings or a `.env` file on the server.

### Which host?

| | AWS | Render | Railway |
| --- | --- | --- | --- |
| Effort | Most: you set up a server | Low | Low |
| Code change needed | None | Add your web address to `ALLOWED_ORIGINS` | Same as Render |
| You maintain | Server updates, HTTPS setup (automatic), database | The app | The app |
| Good for | Long-term production | Quick trial, small production | Quick trial, small production |

Prices and free limits change. Check each provider's pricing page before you start.

## Deploy on AWS

You will build this:

```mermaid
flowchart LR
    U[Browser] -->|https://app.example.com| C
    subgraph EC2[One EC2 server]
      C[Caddy] -->|/api| A[API on port 3000]
      C -->|everything else| W[Built web files]
    end
    A --> R[(RDS PostgreSQL)]
    A --> S[(S3 bucket)]
```

(AWS App Runner is closed to new customers, so it is not used.)

**You need:** an AWS account, a domain whose DNS you can edit, and your Clerk and OpenAI keys. Pick the region **Asia Pacific (Sydney) `ap-southeast-2`** in the top-right of the AWS console, and stay in it. AWS sometimes renames buttons; if a label differs, look for the closest one.

Set a budget alert first (console → **Billing** → **Budgets**). The server, database and public IP address are billed while they exist.

### AWS step 1: file storage

1. Open **S3** → **Create bucket**.
2. Enter a unique name, for example `yourcompany-quanta-files`. Region: Sydney.
3. Leave **Block all public access** turned **on**. The API reads the files itself; nobody else needs to.
4. **Create bucket**.
5. Open **IAM** → **Users** → **Create user**. Name it `quanta-api`. Do not give it console access.
6. Open the user → **Permissions** → **Add permissions** → **Create inline policy** → **JSON**. Paste this, replacing `YOUR_BUCKET`:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
         "Resource": "arn:aws:s3:::YOUR_BUCKET/*"
       }
     ]
   }
   ```

7. Open the user → **Security credentials** → **Create access key** → use case **Other**. Download the `.csv` file. **The secret is shown only once.**

### AWS step 2: the server

1. Open **EC2** → **Launch instance**.
2. Name: `quanta`.
3. Image: **Ubuntu Server 24.04 LTS**.
4. Instance type: **t3.small** (2 GB of memory). A 1 GB server can run out of memory while building.
5. **Key pair**: create one and keep the downloaded `.pem` file safe.
6. **Network settings**: allow **SSH from My IP**, **HTTPS from anywhere** and **HTTP from anywhere**. Do not open port 3000.
7. Storage: 20 GB. **Launch instance**.
8. In the left menu open **Elastic IPs** → **Allocate Elastic IP address**, then **Associate** it with the `quanta` instance. This address stays the same after restarts.
9. At your domain provider, add an **A record**: name `app` (giving `app.example.com`), value the Elastic IP.

### AWS step 3: the database

1. Open **RDS** → **Create database** → **Standard create** → **PostgreSQL**. Keep the default version.
2. Choose a small template or instance class (for example `db.t4g.micro`).
3. Identifier `quanta-db`, username `postgres`. Choose **Self managed** and set a long password using **letters and numbers only** (symbols would need escaping in the connection string).
4. Under **Connectivity** choose **Connect to an EC2 compute resource** and pick `quanta`. This lets the server, and nothing on the internet, reach the database.
5. **Create database**. When its status is **Available**, copy the **Endpoint**.

### AWS step 4: install the software

Connect from your computer:

```bash
chmod 400 ~/Downloads/your-key.pem
ssh -i ~/Downloads/your-key.pem ubuntu@YOUR_ELASTIC_IP
```

Everything from here runs **on the server**.

```bash
# basic tools
sudo apt update && sudo apt install -y curl unzip git gpg postgresql-client \
  debian-keyring debian-archive-keyring apt-transport-https

# Bun
curl -fsSL https://bun.com/install | bash -s "bun-v1.3.14"
source ~/.bashrc
bun --version

# Caddy (web server; gets HTTPS certificates by itself)
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install -y caddy

# the code
sudo mkdir -p /opt/quanta && sudo chown ubuntu:ubuntu /opt/quanta
git clone https://github.com/MagorimboM/qauntaai.git /opt/quanta
```

### AWS step 5: connect to the database and load the schema

```bash
# certificate that proves you are talking to the real RDS
curl -fsSL https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem -o /opt/quanta/rds-ca.pem

export DB_HOST=YOUR_RDS_ENDPOINT
export DB_PASS=YOUR_DB_PASSWORD
export SSL="sslmode=verify-full&sslrootcert=/opt/quanta/rds-ca.pem"

psql "postgresql://postgres:$DB_PASS@$DB_HOST:5432/postgres?$SSL" -c 'CREATE DATABASE quanta'

export DATABASE_URL="postgresql://postgres:$DB_PASS@$DB_HOST:5432/quanta?$SSL"
cd /opt/quanta/Quanta/server/prisma
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/20261228220146_pre_prod_database/migration.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f vector.sql
```

Check: `psql "$DATABASE_URL" -c '\dt'` lists the tables. A warning that there is no transaction in progress is harmless.

### AWS step 6: configure and start the API

```bash
cd /opt/quanta/Quanta/server
bun install --frozen-lockfile
bunx prisma generate
nano .env
```

Paste, fill in, then save (`Ctrl+O`, `Enter`, `Ctrl+X`):

```ini
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://postgres:YOUR_DB_PASSWORD@YOUR_RDS_ENDPOINT:5432/quanta?sslmode=verify-full&sslrootcert=/opt/quanta/rds-ca.pem
CLERK_SECRET_KEY=sk_...
CLERK_WEBHOOK_SECRET=
OPEN_AI_KEY=sk-...
AWS_S3_ACCESS_KEY=...
AWS_S3_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET_NAME=yourcompany-quanta-files
AWS_S3_BUCKET_URL=https://yourcompany-quanta-files.s3.ap-southeast-2.amazonaws.com
```

```bash
chmod 600 .env
sudo nano /etc/systemd/system/quanta.service
```

This file keeps the API running and restarts it after a crash or reboot:

```ini
[Unit]
Description=Quanta API
After=network-online.target
Wants=network-online.target

[Service]
User=ubuntu
WorkingDirectory=/opt/quanta/Quanta/server
ExecStart=/home/ubuntu/.bun/bin/bun src/main.ts
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now quanta
journalctl -u quanta -n 30 --no-pager      # look for "successfully started"
curl -i http://localhost:3000/api/workspaces   # expect 401
```

`401 Unauthorized` is correct: the API is running and refuses requests without a sign-in.

### AWS step 7: build the web app and turn on HTTPS

```bash
cd /opt/quanta/Quanta/web
nano .env.production.local
```

```ini
VITE_API_URL=https://app.example.com/api
VITE_CLERK_PUBLISHABLE_KEY=pk_...
```

```bash
bun install --frozen-lockfile
bun run build
sudo nano /etc/caddy/Caddyfile
```

Replace the whole file with this, using your domain:

```caddyfile
app.example.com {
	root * /opt/quanta/Quanta/web/dist

	handle /api/* {
		reverse_proxy localhost:3000 {
			header_up X-Real-IP {remote_host}
		}
	}

	handle {
		try_files {path} /index.html
		file_server
	}
}
```

```bash
sudo systemctl reload caddy
journalctl -u caddy -n 30 --no-pager
```

The `X-Real-IP` line matters: the API counts requests per address using that header, and this stops a visitor from faking it.

Open `https://app.example.com`. The certificate can take a minute. It needs the A record to point at the server and ports 80 and 443 to be open.

Now [add the Clerk webhook](#add-the-clerk-webhook) and [check the deployment](#check-that-a-deployment-works).

### Update the AWS deployment later

```bash
cd /opt/quanta && git pull
cd Quanta/server && bun install --frozen-lockfile && bunx prisma generate
sudo systemctl restart quanta
cd ../web && bun install --frozen-lockfile && bun run build
```

If `prisma/` changed, the database needs a matching SQL change. Take a snapshot first (RDS → your database → **Actions** → **Take snapshot**) and ask the person who changed the schema for the SQL. Also keep automated backups turned on.

To undo a bad update: `git checkout <previous commit>` and repeat the commands above.

## Deploy on Render

Render runs the API, the website and the database for you. File storage is still Amazon S3, so do [AWS step 1](#aws-step-1-file-storage) first. Install `psql` on your computer (macOS: `brew install libpq`, then `brew link --force libpq`).

Sign up at <https://render.com> and connect your GitHub account. Render has no Australian region; **Singapore** is the closest.

### Render step 1: database

1. **+ New** → **Postgres**.
2. Name `quanta-db`, database `quanta`, region **Singapore**, pick a plan. A **free database is deleted after its 30-day expiry and grace period**, so use a paid plan for anything you want to keep.
3. When it is ready, open **Connect** and copy both the **External** and **Internal** database URLs.
4. On your computer, from the repository folder:

   ```bash
   export DB="PASTE_EXTERNAL_URL?sslmode=require"
   cd Quanta/server/prisma
   psql "$DB" -v ON_ERROR_STOP=1 -f migrations/20261228220146_pre_prod_database/migration.sql
   psql "$DB" -v ON_ERROR_STOP=1 -f vector.sql
   psql "$DB" -c '\dt'
   ```

### Render step 2: API

1. **+ New** → **Web Service** → choose the repository.
2. Fill in:

   | Field | Value |
   | --- | --- |
   | Name | `quanta-api` |
   | Language | **Node** (not Docker: the Dockerfile is for development) |
   | Branch | `main` |
   | Region | Singapore (same as the database) |
   | Root Directory | `Quanta/server` |
   | Build Command | `bun install --frozen-lockfile && bunx prisma generate` |
   | Start Command | `bun src/main.ts` |

3. Under **Environment**, add the [API settings](#api-quantaserver). `DATABASE_URL` is the **Internal** URL. Add `BUN_VERSION` = `1.3.14`. Do not add `PORT`; Render sets it.
4. Leave the health check path empty. Every API route requires sign-in, so an HTTP health check would fail.
5. **Create Web Service**. Wait for `successfully started` in the logs and note the address, for example `https://quanta-api.onrender.com`.

A free web service sleeps after 15 idle minutes, and the next request takes about a minute.

### Render step 3: web app

1. **+ New** → **Static Site** → same repository.
2. Root Directory `Quanta/web`, Build Command `bun install --frozen-lockfile && bun run build`, Publish Directory `dist`.
3. Environment: `VITE_API_URL` = `https://quanta-api.onrender.com/api`, `VITE_CLERK_PUBLISHABLE_KEY`, `BUN_VERSION` = `1.3.14`.
4. Create it, then open **Redirects/Rewrites** and add: Source `/*`, Destination `/index.html`, Action **Rewrite**. Without this, reloading any page except the first shows "Not Found".

### Render step 4: let the website call the API

In `Quanta/server/src/main.ts`, add your static site address to `ALLOWED_ORIGINS` (no slash at the end):

```ts
const ALLOWED_ORIGINS = [
  'https://quanta-web.onrender.com', // your address
  // ...
];
```

Commit this on a branch, open a pull request and merge it. Render redeploys by itself. Then [add the Clerk webhook](#add-the-clerk-webhook).

**Own domain:** on each service, **Settings** → **Custom Domains** → **+ Add Custom Domain**, add the DNS record Render shows, then **Verify**. Afterwards update `VITE_API_URL` (and rebuild) and `ALLOWED_ORIGINS`.

## Deploy on Railway

Do [AWS step 1](#aws-step-1-file-storage) first for file storage, and install `psql` as described for Render. Sign up at <https://railway.com> and connect GitHub. Use a paid plan for real use; the free plan's memory is very small for building the web app.

Changes to settings and variables in Railway are **staged**: click **Deploy** to apply them.

### Railway step 1: database

1. **New Project**, then **+ New** → **Database** → **PostgreSQL**. Keep the service name `Postgres`.
2. Open it → **Settings** → **Networking** → add **Public Access**. Copy `DATABASE_PUBLIC_URL` from **Variables**.
3. On your computer, from the repository folder:

   ```bash
   export DB="PASTE_DATABASE_PUBLIC_URL"
   cd Quanta/server/prisma
   psql "$DB" -v ON_ERROR_STOP=1 -f migrations/20261228220146_pre_prod_database/migration.sql
   psql "$DB" -v ON_ERROR_STOP=1 -f vector.sql
   psql "$DB" -c '\dt'
   ```

4. **Remove Public Access** again, so the database is not reachable from the internet.

### Railway step 2: API

1. **+ New** → **GitHub Repo** → choose the repository.
2. **Settings**: Root Directory `Quanta/server`; Custom Start Command `bun src/main.ts`.
3. **Variables**: the [API settings](#api-quantaserver), plus:

   ```ini
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   PORT=3000
   ```

4. **Deploy**. If the build log says `Using detected Dockerfile!`, that is expected: the start command replaces the Dockerfile's development command. If it does not (Railway built it another way), set **Custom Build Command** to `bunx prisma generate` and deploy again.
5. **Settings** → **Networking** → **Generate Domain**, target port `3000`.

### Railway step 3: web app

1. **+ New** → **GitHub Repo** → same repository.
2. **Settings**: Root Directory `Quanta/web`; Custom Start Command, exactly:

   ```bash
   sh -c 'bun run build && bunx serve@14 -s dist -l tcp://0.0.0.0:$PORT'
   ```

   It builds the site, then serves it. `-s` makes page reloads work.

3. **Variables**:

   ```ini
   VITE_API_URL=https://YOUR-API-DOMAIN/api
   VITE_CLERK_PUBLISHABLE_KEY=pk_...
   PORT=4173
   ```

4. **Deploy**, then **Generate Domain** with target port `4173`.

### Railway step 4: let the website call the API

Add the web domain to `ALLOWED_ORIGINS`, exactly as in [Render step 4](#render-step-4-let-the-website-call-the-api). Then add the Clerk webhook.

**Own domain:** **Settings** → **Public Networking** → **+ Custom Domain**, add **both** DNS records Railway shows, then update `VITE_API_URL` and `ALLOWED_ORIGINS` and redeploy.

## Add the Clerk webhook

The webhook tells the API when a user signs up or edits their profile.

1. Clerk dashboard → **Webhooks** → **Add Endpoint**.
2. Endpoint URL: `https://YOUR-API-ADDRESS/api/auth/webhook` (on AWS: `https://app.example.com/api/auth/webhook`).
3. Subscribe to `user.created` and `user.updated` → **Create**.
4. Copy the **Signing Secret** (`whsec_...`) into `CLERK_WEBHOOK_SECRET` and restart the API (AWS: `sudo systemctl restart quanta`).

Deliveries currently show as **failed (500)** because of a [known problem](#known-problems). The app still works.

### Going to production with Clerk

In the Clerk dashboard create the **production** instance, add the DNS records it lists on its **Domains** page (can take up to 48 hours), replace `pk_test_`/`sk_test_` with `pk_live_`/`sk_live_`, create the webhook again in production, and rebuild the web app.

## Check that a deployment works

Do these in order. Stop at the first failure and look it up in [Troubleshooting](#troubleshooting).

- [ ] `curl -i https://YOUR-API-ADDRESS/api/workspaces` returns `401`.
- [ ] The website opens with a valid padlock.
- [ ] Reloading the `/login` page still shows the page.
- [ ] You can register and sign in.
- [ ] You can create a company, choosing a PDF policy file (without a file it fails until pull request #1 is merged).
- [ ] You can create a project.
- [ ] You can upload a PDF to the project, open it and delete it.
- [ ] The AI assistant answers a question about that PDF.

## Troubleshooting

| What you see | Likely cause and fix |
| --- | --- |
| `Cannot find module ... .ts` when starting | You started the built files. Use `bun src/main.ts` |
| Server stops at start with an OpenAI key error | `OPEN_AI_KEY` is missing or misspelled |
| Browser console says "blocked by CORS" | The website address is not in `ALLOWED_ORIGINS`, or has a trailing slash |
| Every request returns `401` after signing in | Publishable and secret keys are from different Clerk applications |
| Requests go to `localhost` or return `404` | `VITE_API_URL` is wrong or lacks `/api`. Fix it and **rebuild** the web app |
| "Not Found" after reloading a page | The rewrite to `index.html` is missing |
| `relation "..." does not exist` | The two SQL files were not loaded into this database |
| `type "vector" does not exist` | `vector.sql` was not run |
| `no pg_hba.conf entry ... no encryption` | RDS requires SSL. Use the `sslmode=verify-full&sslrootcert=...` address |
| Database connection times out | AWS: the server is not allowed in the database's security group (step 3) |
| Upload fails with an S3 error | Wrong keys, bucket name or region, or the IAM policy names another bucket |
| Caddy shows no certificate | DNS does not point at the server yet, or port 80 or 443 is closed |
| `port 5432 already in use` on your computer | Another PostgreSQL is running. Stop it, or change the port in `docker-compose.yml` and `DATABASE_URL` |

Where the logs are: AWS `journalctl -u quanta -f`; Render the service's **Logs** tab; Railway the deployment's **Logs**.

## Known problems

- **Files with the same name overwrite each other**, and a company cannot be created without a policy PDF. Both are addressed in [pull request #1](https://github.com/MagorimboM/qauntaai/pull/1).
- **The Clerk webhook returns 500.** The installed `svix` library's `verify()` returns nothing, and `auth.service.ts` expects the event back. Users are still created on their first request, but later name or email changes are not copied.
- **The production build does not run.** Use `bun src/main.ts`.
- **`docker-compose.yml` cannot run the whole app**, only the database, and the Dockerfiles are for development.
- **No automated deployment or database migration process** exists yet.
