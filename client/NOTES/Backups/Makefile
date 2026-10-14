up: secrets 
	docker compose up -d --build

up-sql: secrets 
	docker compose up -d sqlServer

down:
	docker compose down

secrets: env
	./gen-secrete.sh

env:
	cp .env.example .env

start:
	docker compose start

logs:
	docker compose logs
clean:
	docker compose down

fclean:
	docker compose down -v --rmi all
	rm -rf secrets .env

re: fclean up

.PHONY: up up-sql down start logs clean fclean re
