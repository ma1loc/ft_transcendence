all: up

up: secrets
	docker compose up -d --build

down:
	docker compose down

clean:
	docker compose down

fclean:
	docker compose down -v --rmi local --remove-orphans
	rm -rf secrets

re: fclean all

secrets:
	./gen-secrets.sh

.PHONY: all up down clean fclean re secrets