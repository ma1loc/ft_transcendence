FROM mcr.microsoft.com/mssql/server:2025-latest

USER root

COPY init.sh /usr/local/bin/init.sh

RUN chmod +x /usr/local/bin/init.sh

USER mssql

ENTRYPOINT ["/usr/local/bin/init.sh"]