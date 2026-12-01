SHELL := /bin/bash
export DISASTER_BACKUP_DIR

all: up

up: secrets
	docker volume create mssql-backups
	docker compose up -d --build

api:
	docker compose up -d --no-deps --build api

client:
	docker compose up -d --no-deps --build client

start:
	docker compose up -d

backup:
	docker compose run --rm --no-deps --entrypoint /usr/local/bin/backup.sh backup

backup-logs:
	docker compose logs -f backup

disaster-backup:
	bash scripts/disaster-backup.sh

disaster-restore:
	bash scripts/disaster-restore.sh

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

.PHONY: all up api client start down clean fclean re env secrets backup backup-logs restore ps disaster-backup disaster-restore
