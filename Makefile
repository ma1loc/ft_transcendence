up: secrets 
	docker compose up -d

up-sql: secrets 
	docker compose up -d sqlServer

down:
	docker compose down

secrets: env
	./gen-secrete.sh

env:
	cp .env.example .env