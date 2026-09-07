FROM mcr.microsoft.com/mssql/server:2025-latest

COPY init.sh /usr/local/bin/init.sh

ENTRYPOINT ["/usr/local/bin/init.sh"]

CMD ["/opt/mssql/bin/sqlservr"]
