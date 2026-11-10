FROM mcr.microsoft.com/mssql/server:2025-latest AS base

USER root

RUN mkdir -p /var/opt/mssql/backup \
    && chown mssql:root /var/opt/mssql/backup \
    && chmod 770 /var/opt/mssql/backup

FROM base AS backup

ENV TZ=Africa/Casablanca

RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends cron tzdata \
    && rm -rf /var/lib/apt/lists/* \
    && ln -snf /usr/share/zoneinfo/Africa/Casablanca /etc/localtime \
    && echo Africa/Casablanca > /etc/timezone

COPY scripts/backup.sh scripts/backup-entrypoint.sh scripts/restore.sh /usr/local/bin/

RUN chmod 755 /usr/local/bin/backup.sh /usr/local/bin/backup-entrypoint.sh /usr/local/bin/restore.sh

ENTRYPOINT ["/usr/local/bin/backup-entrypoint.sh"]

FROM base AS server

COPY sqlServer/init.sh /usr/local/bin/init.sh
RUN chmod 755 /usr/local/bin/init.sh

USER mssql

ENTRYPOINT ["/usr/local/bin/init.sh"]
