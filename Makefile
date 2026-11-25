SHELL := /bin/bash
export DISASTER_BACKUP_DIR

all: up

up: secrets infisical-auth backup-volume
	docker compose run --rm --no-deps infisical-login
	docker compose up -d --build

infisical-auth:
	docker volume create souqcraft-infisical-auth

# Compose checks external volumes even when running only the login service.
backup-volume:
	docker volume create mssql-backups

infisical-login: secrets infisical-auth backup-volume
	docker compose run --rm --no-deps infisical-login login-force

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

re: fclean all

env:
	@test -f .env || cp .env.example .env

secrets: env
	./gen-secrets.sh

stripe-config:
	bash scripts/configure-stripe.sh

.PHONY: all up down clean fclean re env secrets infisical-auth backup-volume infisical-login stripe-config backup backup-logs restore ps disaster-backup disaster-restore
