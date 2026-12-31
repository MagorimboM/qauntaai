# Quanta AI

Quanta AI is a web app for quantity surveyors in construction. A company keeps a library of "recipes" (the materials, labour and overheads needed to build one unit of something), applies them to the measurements of a project, and gets a bill of quantities. An AI assistant answers questions about the project's uploaded documents and the company's policy.

- [How it fits together](#how-it-fits-together)
- [Run it on your computer](#run-it-on-your-computer)
- [Settings (environment variables)](#settings-environment-variables)
- [Before you deploy](#before-you-deploy)
- [Deploy on Render](#deploy-on-render)
- [Check that a deployment works](#check-that-a-deployment-works)
- [Troubleshooting](#troubleshooting)
- [Known problems](#known-problems)

## What the app does

| Area | What a user can do |
| --- | --- |
| Workspaces | Create companies, with an optional policy PDF, and switch between them |
| Projects | Create projects with client, site and wind class details |
| Recipe library and builder | Keep recipes, materials, labour, overheads and cost centres |
| Quantity takeoff | Add measured line items and export a bill of quantities as PDF |
| Documents | Upload PDF specifications to a project |
| AI assistant | Ask questions about a project's documents and the company's policy |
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

### Limits

| What | Limit |
| --- | --- |
| Project documents | PDF, up to 20 files per upload, 25 MB each |
| Text in one project document | 28,000 tokens (roughly, pieces of words); a larger file is refused |
| Document text in one project, for the assistant | 100,000 tokens; above that it refuses the question until you remove documents |
| Company policy | One PDF, 10 MB |
| Requests per client | 100 a minute; 10 a minute each for chat, document upload and company creation |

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
| AWS | A private S3 bucket in Sydney and an IAM user for it ([steps](#step-1-file-storage)) | Bucket name, bucket URL, access key, secret key |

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

With the database from step 3 running, 27 of 32 tests pass. The 5 failures are all dashboard tests: the end-to-end ones do not provide `AccessService` to the module they build, and the repository ones expect other rows than they get.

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
| `WEB_ORIGIN` | For a hosted website | Website address the API accepts requests from, no trailing slash. Comma separated for several |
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

1. **Run the API with `bun src/main.ts`.** `bun run start:prod` expects `dist/main.js`, but `bun run build` writes `dist/src/main.js`, so with Node it fails with `Cannot find module`.
2. **You need a domain name for real users.** Clerk's production keys require a domain you own and can add DNS records to. For a private trial, development keys (`pk_test_`, `sk_test_`) work, with lower limits.
3. **Keep secrets out of Git.** Type them into Render, never into `render.yaml`.

## Deploy on Render

[`render.yaml`](render.yaml) is a Render **Blueprint**: one file that creates everything below, in Singapore (Render has no Australian region).

```mermaid
flowchart LR
    U[Browser] --> W[quanta-web<br/>static site]
    U -->|/api| A[quanta-api<br/>web service]
    A --> D[(quanta-db<br/>PostgreSQL)]
    A --> S[(Amazon S3<br/>your bucket)]
```

**Cost:** the database and API use paid plans (`0.1c-256mb` and `0.5c-512mb`); the website is free. Check [Render's pricing](https://render.com/pricing) first. For a free trial, see [Using free plans](#using-free-plans).

**You need:** accounts at [Render](https://render.com), [Clerk](https://clerk.com), [OpenAI](https://platform.openai.com) and AWS, and this repository on GitHub (or your fork of it) connected to Render.

### Step 1: file storage

Render does not store the PDF files; Amazon S3 does.

1. In the AWS console pick the region **Asia Pacific (Sydney) `ap-southeast-2`** (top right). The code only works with this region.
2. Open **S3** → **Create bucket**. Enter a unique name, for example `yourcompany-quanta-files`.
3. Leave **Block all public access** turned **on**. **Create bucket**.
4. Open **IAM** → **Users** → **Create user**. Name it `quanta-api`. Do not give it console access.
5. Open the user → **Permissions** → **Add permissions** → **Create inline policy** → **JSON**. Paste this, replacing `YOUR_BUCKET`:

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

6. Open the user → **Security credentials** → **Create access key** → use case **Other**. Download the `.csv` file. **The secret is shown only once.**

### Step 2: collect the values

Render asks for these when you create the Blueprint. Have them ready.

| Name | Where to get it |
| --- | --- |
| `CLERK_SECRET_KEY` | Clerk dashboard, API keys (`sk_...`) |
| `VITE_CLERK_PUBLISHABLE_KEY` | Same page (`pk_...`) |
| `CLERK_WEBHOOK_SECRET` | You don't have it yet. Type `pending` and replace it in step 4 |
| `OPEN_AI_KEY` | OpenAI, API keys |
| `AWS_S3_ACCESS_KEY`, `AWS_S3_SECRET_ACCESS_KEY` | The `.csv` file from step 1 |
| `AWS_S3_BUCKET_NAME` | Your bucket name |
| `AWS_S3_BUCKET_URL` | `https://YOUR_BUCKET.s3.ap-southeast-2.amazonaws.com` |

### Step 3: create the Blueprint

1. In Render choose **New** → **Blueprint**, then **Connect** next to the repository.
2. Give the Blueprint a name and select the branch `main`.
3. Enter the values from step 2.
4. Check the list of resources, then **Deploy Blueprint**.

The first deploy takes a few minutes. Before the API starts, `Quanta/server/scripts/load-schema.sh` creates the tables in the empty database.

When it finishes:

- `quanta-api` logs show `successfully started`.
- Note both addresses, for example `https://quanta-api.onrender.com` and `https://quanta-web.onrender.com`. Render may add a suffix if a name is taken.
- Open `quanta-api` → **Environment** and check that `WEB_ORIGIN` is the website's address. Open `quanta-web` → **Environment** and check that `API_ORIGIN` is the API's address. If either is empty, see [Troubleshooting](#troubleshooting).

### Step 4: add the Clerk webhook

Follow [Add the Clerk webhook](#add-the-clerk-webhook) using your API address, then [check the deployment](#check-that-a-deployment-works).

### Day to day

- **Updates:** merging into `main` redeploys automatically.
- **Changing a secret:** service → **Environment** → edit → save and redeploy. Render only asks for `sync: false` values when the Blueprint is first created.
- **Changing settings in `render.yaml`:** edit and merge; Render applies the Blueprint again.
- **Database schema changes:** the script only builds an empty database. For an existing one, back it up and apply the change as SQL. To connect from your computer, add your IP address under the database's **Networking** section (and to `ipAllowList` in `render.yaml`, or the next sync removes it), then use the **External** database URL with `psql`.
- **Undo a bad deploy:** revert the change in Git and merge.

### Own domain

1. Website: `quanta-web` → **Settings** → **Custom Domains** → **+ Add Custom Domain**, add the DNS record Render shows, then **Verify**.
2. In `render.yaml`, replace the `fromService` block of `WEB_ORIGIN` with `value: https://app.example.com`, and merge. Without this the browser blocks every request.
3. If the API gets its own domain too, replace `API_ORIGIN` the same way (no `/api` at the end). The website rebuilds with it.

### Using free plans

Free services sleep after 15 idle minutes, and a free database is deleted after its 30-day expiry and grace period. To use them, in `render.yaml` set both `plan` values to `free` and delete the `preDeployCommand` line. Then create the tables yourself: add your IP under the database's **Networking** section (and set it in `ipAllowList`), install `psql`, and run from the repository folder:

```bash
DATABASE_URL="PASTE_EXTERNAL_URL?sslmode=require" bash Quanta/server/scripts/load-schema.sh
```

## Add the Clerk webhook

The webhook tells the API when a user signs up or edits their profile.

1. Clerk dashboard → **Webhooks** → **Add Endpoint**.
2. Endpoint URL: `https://YOUR-API-ADDRESS/api/auth/webhook`.
3. Subscribe to `user.created` and `user.updated` → **Create**.
4. Copy the **Signing Secret** (`whsec_...`) into `CLERK_WEBHOOK_SECRET` on `quanta-api` → **Environment**, and save and redeploy.

To check it, edit a test user's name in Clerk and open the endpoint's delivery list: the delivery should show as succeeded.

### Going to production with Clerk

In the Clerk dashboard create the **production** instance, add the DNS records it lists on its **Domains** page (can take up to 48 hours), replace `pk_test_`/`sk_test_` with `pk_live_`/`sk_live_`, create the webhook again in production, and redeploy both services.

## Check that a deployment works

Do these in order. Stop at the first failure and look it up in [Troubleshooting](#troubleshooting).

- [ ] `curl -i https://YOUR-API-ADDRESS/api/workspaces` returns `401`.
- [ ] The website opens with a valid padlock.
- [ ] Reloading the `/login` page still shows the page.
- [ ] You can register and sign in.
- [ ] You can create a company, with and without a PDF policy file.
- [ ] You can create a project.
- [ ] You can upload a PDF to the project, open it and delete it.
- [ ] The AI assistant answers a question about a project PDF (upload one again), and one about the company policy.

## Troubleshooting

| What you see | Likely cause and fix |
| --- | --- |
| `Cannot find module '.../dist/main'` when starting | You used `start:prod`. Use `bun src/main.ts` |
| Server stops at start with an OpenAI key error | `OPEN_AI_KEY` is missing or misspelled |
| Browser console says "blocked by CORS" | `WEB_ORIGIN` does not exactly match the website address (check for a trailing slash) |
| `WEB_ORIGIN` or `API_ORIGIN` is empty | In `render.yaml`, replace its `fromService` block with `value:` and the full address, then merge |
| Every request returns `401` after signing in | Publishable and secret keys are from different Clerk applications |
| Requests go to `localhost` or return `404` | `VITE_API_URL` is wrong or lacks `/api`. On Render check `API_ORIGIN`, then redeploy the website |
| "Not Found" after reloading a page | The rewrite to `index.html` is missing on `quanta-web` |
| Deploy fails in the pre-deploy step | Read its log: it runs `scripts/load-schema.sh` against the database |
| `relation "..." does not exist` | The tables were not created in this database |
| Upload says a file "has too much text" | Split the PDF into smaller files ([limits](#limits)) |
| Requests return `429` | The per-minute request limit was reached. Wait a minute |
| Upload fails with an S3 error | Wrong keys, bucket name or region, or the IAM policy names another bucket |
| `port 5432 already in use` on your computer | Another PostgreSQL is running. Stop it, or change the port in `docker-compose.yml` and `DATABASE_URL` |

Logs are on each service's **Logs** tab in Render.

## Known problems

- **`bun run start:prod` does not work with Node.** See [Before you deploy](#before-you-deploy).
- **5 dashboard tests fail.** See [Tests](#tests).
- **No tests run before a deploy.** The repository has no CI, and merging into `main` redeploys.
- **No database migration process.** `load-schema.sh` only creates tables in an empty database.
- **`docker-compose.yml` cannot run the whole app**, only the database, and the Dockerfiles are for development.
