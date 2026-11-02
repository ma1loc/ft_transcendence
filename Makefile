all: up

up: secrets
	docker volume create mssql-backups
	docker compose up -d --build

backup:
	docker compose exec -T backup /usr/local/bin/backup.sh

backup-logs:
	docker compose logs -f backup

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

.PHONY: all up down clean fclean re env secrets backup backup-logs
