.PHONY: demo demo-down demo-logs demo-reset demo-test demo-e2e postgres

COMPOSE_FILE ?= docker-compose.yml
COMPOSE := docker compose -f $(COMPOSE_FILE)
POSTGRES_HOST_PORT ?= 5433
API_HOST_PORT ?= 3000
UI_HOST_PORT ?= 5173

export POSTGRES_HOST_PORT API_HOST_PORT UI_HOST_PORT

postgres:
	$(COMPOSE) up -d postgres

demo:
	$(COMPOSE) up --build -d
	@echo "UI http://localhost:$(UI_HOST_PORT) | API http://localhost:$(API_HOST_PORT)/api/v1"

demo-down:
	$(COMPOSE) down

demo-logs:
	$(COMPOSE) logs -f

demo-reset:
	$(COMPOSE) up -d postgres
	@echo "Aguardar Postgres..."
	@for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30; do \
		docker exec mcfc-postgres pg_isready -U mcfc -d mcfc >/dev/null 2>&1 && break; \
		sleep 1; \
	done
	cd backend && DATABASE_URL=postgresql://mcfc:mcfc_dev@localhost:$(POSTGRES_HOST_PORT)/mcfc npm run demo:reset

demo-test:
	cd backend && npm test
	cd frontend && npm run test:unit

demo-e2e:
	cd frontend && npm run demo:e2e
