#!/usr/bin/env bash
# Prepares the database before a deploy. Safe to run on every deploy: the tables
# are only created in an empty database, and vector.sql skips what already exists.
# It does not apply later schema changes to a database that already has tables.
set -euo pipefail

cd "$(dirname "$0")/../prisma"

has_tables=$(psql "$DATABASE_URL" -tAc "SELECT to_regclass('public.users') IS NOT NULL")
if [ "$has_tables" = "f" ]; then
  # All or nothing, so a failure never leaves a half-built database
  psql "$DATABASE_URL" -q -v ON_ERROR_STOP=1 --single-transaction \
    -f migrations/20261228220146_pre_prod_database/migration.sql
fi

psql "$DATABASE_URL" -q -v ON_ERROR_STOP=1 -f vector.sql
