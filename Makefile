all: up

up: env secrets
	docker compose up -d --build

env:
	@if [ ! -f .env ]; then cp .env.example .env; fi

down:
	docker compose down


fclean:
	docker compose down -v --rmi local --remove-orphans
	rm -rf secrets

re: fclean all

secrets:
	./gen-secrets.sh

.PHONY: all up down clean fclean re secrets