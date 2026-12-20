REGISTRY := suurennuslasi
BACKEND  := backend
FRONTEND := frontend

.PHONY: base stack all test-backend

test-backend:
	cd $(BACKEND) && poetry run pytest

base:
	docker build -t $(REGISTRY)/suurennuslasi-base:latest $(BACKEND)/docker/suurennuslasi-base/
	docker build -t $(REGISTRY)/geoparser-base:latest $(BACKEND)/docker/geoparser-base/

stack:
	docker build -t $(REGISTRY)/api:latest -f $(BACKEND)/services/api/Dockerfile $(BACKEND)
	docker build -t $(REGISTRY)/importer:latest -f $(BACKEND)/services/importer/Dockerfile $(BACKEND)
	docker build -t $(REGISTRY)/geoparser:latest -f $(BACKEND)/services/geoparser/Dockerfile $(BACKEND)
	docker build -t $(REGISTRY)/frontend:latest -f $(FRONTEND)/Dockerfile $(FRONTEND)

all: base stack
