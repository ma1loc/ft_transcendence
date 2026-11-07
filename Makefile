SHELL := /bin/bash
export DISASTER_BACKUP_DIR

all: up

up: secrets
	docker volume create mssql-backups
	docker compose up -d --build

backup:
	docker compose run --rm --no-deps --entrypoint /usr/local/bin/backup.sh backup

backup-logs:
	docker compose logs -f backup

disaster-backup: backup
	@set -euo pipefail; \
	work=$$(mktemp -d); \
	trap 'rm -rf "$$work"' EXIT; \
	docker compose run --rm -T --no-deps --entrypoint /bin/bash backup -c '\
		set -e; \
		backup=$$(find /var/opt/mssql/backup -maxdepth 1 -type f -name "$${DB_NAME}_*.bak" | sort | tail -n 1); \
		test -n "$$backup"; \
		tar -C /var/opt/mssql/backup -cf - "$$(basename "$$backup")"' \
		| tar --no-same-owner -xf - -C "$$work"; \
	bash scripts/disaster-backup.sh "$$work"

disaster-restore:
	@set -euo pipefail; \
	work=$$(mktemp -d); \
	trap 'rm -rf "$$work"' EXIT; \
	bash scripts/disaster-restore.sh "$$work"; \
	docker volume create mssql-backups; \
	docker compose build mssql backup; \
	docker compose stop api backup; \
	docker compose up -d --wait mssql; \
	docker compose run --rm -T --no-deps --volume "$$work:/recovery:ro" --entrypoint /bin/bash backup -c '\
		set -e; \
		backup=$$(find /recovery -maxdepth 1 -type f -name "$${DB_NAME}_*.bak" | sort | tail -n 1); \
		test -n "$$backup"; \
		filename=$$(basename "$$backup"); \
		cp "$$backup" "/var/opt/mssql/backup/$$filename"; \
		chown mssql:root "/var/opt/mssql/backup/$$filename"; \
		exec /usr/local/bin/restore.sh "$$filename"'; \
	$(MAKE) up; \
	echo "Disaster recovery completed. Run make ps to check service health."

restore:
	docker compose run --rm --no-deps --entrypoint /bin/sh backup -c \
		'find /var/opt/mssql/backup -maxdepth 1 -type f -name "$${DB_NAME}_*.bak" -print -quit | grep -q . || { echo "No backup found. Run make backup first." >&2; exit 1; }'
	docker compose stop api backup
	docker compose run --rm --no-deps --entrypoint /usr/local/bin/restore.sh backup
	docker compose start api backup

ps:
	docker compose ps -a

down:
	docker compose down

clean:
	docker compose down

fclean:
	docker compose down -v --rmi local --remove-orphans
	rm -rf secrets

re: fclean all

env:
	@test -f .env || cp .env.example .env

secrets: env
	./gen-secrets.sh

.PHONY: all up down clean fclean re env secrets backup backup-logs restore ps disaster-backup disaster-restore
