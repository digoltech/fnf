#!/usr/bin/env bash
# Creates the restricted application role that the API and workers connect as.
#
# Why two roles: row-level security does not apply to a table's owner unless the
# table also declares FORCE ROW LEVEL SECURITY, and it never applies to a
# superuser. Alembic migrates as the owner (POSTGRES_USER); the application
# connects as this restricted role, so a missing or wrong policy fails closed
# instead of silently returning another workspace's rows.
#
# Runs once, on first initialization of an empty data volume. To rotate the
# password on an existing volume, run the ALTER ROLE statement by hand.
set -euo pipefail

if [ -z "${APP_DB_PASSWORD:-}" ]; then
  echo "APP_DB_PASSWORD is not set. Copy .env.example to .env and set it." >&2
  exit 1
fi

psql -v ON_ERROR_STOP=1 \
     --username "$POSTGRES_USER" \
     --dbname "$POSTGRES_DB" \
     --set app_password="$APP_DB_PASSWORD" <<-'SQL'
	-- No SUPERUSER, no BYPASSRLS, no CREATEDB, no CREATEROLE.
	CREATE ROLE fnf_app WITH LOGIN PASSWORD :'app_password';

	-- Connect and read the schema, but never create or drop objects.
	GRANT CONNECT ON DATABASE :"DBNAME" TO fnf_app;
	GRANT USAGE ON SCHEMA public TO fnf_app;
	REVOKE CREATE ON SCHEMA public FROM fnf_app;
	REVOKE CREATE ON SCHEMA public FROM PUBLIC;

	-- Tables do not exist yet; Alembic creates them as POSTGRES_USER. Default
	-- privileges grant the application role DML on whatever that role creates
	-- from here on, so no migration has to remember to grant.
	ALTER DEFAULT PRIVILEGES FOR ROLE :"USER" IN SCHEMA public
	  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO fnf_app;
	ALTER DEFAULT PRIVILEGES FOR ROLE :"USER" IN SCHEMA public
	  GRANT USAGE, SELECT ON SEQUENCES TO fnf_app;

	-- The tenant scope that row-level security policies read. Declaring it here
	-- means current_setting('app.current_workspace', true) is always valid and
	-- returns NULL rather than erroring when a connection has not set it.
	ALTER DATABASE :"DBNAME" SET app.current_workspace TO '';
SQL

echo "Created restricted application role fnf_app."
