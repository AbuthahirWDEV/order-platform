#!/bin/bash
# Runs once, the first time the PostgreSQL container starts with an empty data volume.
# Creates one login role and one database per service.
set -e

create_service_db() {
  local name=$1
  local password=$2
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE ROLE ${name}_app LOGIN PASSWORD '${password}';
    CREATE DATABASE ${name} OWNER ${name}_app;
EOSQL
}

create_service_db orders        "$ORDERS_DB_PASSWORD"
create_service_db users         "$USERS_DB_PASSWORD"
create_service_db notifications "$NOTIFICATIONS_DB_PASSWORD"
