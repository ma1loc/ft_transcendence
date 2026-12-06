SHELL := /bin/bash
export DISASTER_BACKUP_DIR

all: up

up: env secrets
	bash scripts/start-souqcraft.sh

api:
	docker compose up -d --no-deps --build api

client:
	docker compose up -d --no-deps --build client

start:
	docker compose up -d

infisical-auth:
	docker volume create souqcraft-infisical-auth

# Compose checks external volumes even when running only the login service.
backup-volume:
	docker volume create mssql-backups

infisical-login: env infisical-auth backup-volume
	docker compose run --rm --no-deps infisical-login login-force

stripe-login stripe-listen stripe-webhook-secret: | env infisical-auth backup-volume

stripe-login:
	docker compose run --rm --no-deps --entrypoint /bin/stripe stripe-cli login

stripe-listen:
	docker compose up -d --no-deps stripe-cli

stripe-webhook-secret:
	@docker compose run --rm --no-deps -T --entrypoint /bin/stripe stripe-cli listen --print-secret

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
	docker compose exec -T redis redis-cli -e INCR products:cache-version
	docker compose start api backup

ps:
	docker compose ps -a

down: env
	docker compose --profile stripe-listener down

clean: down

fclean: env
	docker compose --profile stripe-listener down -v --rmi local --remove-orphans

# DESTRUCTIVE: applies to the current Docker daemon, across all projects.
# Includes database, uploads, backups, and the saved Infisical login volume.
prune:
	@containers="$$(docker container ls -aq)" || exit 1; \
	if [ -n "$$containers" ]; then docker container rm --force $$containers; fi
	docker system prune --all --volumes --force
	docker volume prune --all --force
	rm -f .env

re: fclean all

env:
	@test -f .env || cp .env.development.example .env

# Select the template, then start the whole project.
prod: production

dev: development

production:
	cp .env.production.example .env
	$(MAKE) up

development:
	cp .env.development.example .env
	$(MAKE) up

secrets:  infisical-auth backup-volume
	docker compose run --rm --no-deps infisical-login
	bash scripts/infisical-core-secrets.sh

.PHONY: all up down clean fclean prune re env dev prod production development secrets infisical-auth backup-volume infisical-login stripe-login stripe-listen stripe-webhook-secret backup backup-logs restore ps disaster-backup disaster-restore api client start
