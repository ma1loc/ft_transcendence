#!/bin/bash

set -e

export MSSQL_PASSWORD=$(cat ${DB_PASSWORD_FILE})
export MSSQL_SA_PASSWORD=$(cat ${DB_SA_PASSWORD_FILE})

exec /opt/mssql/bin/launch_sqlservr.sh "$@"
