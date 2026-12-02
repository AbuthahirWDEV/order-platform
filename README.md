# Order Platform

A small microservices order platform used as a hands-on DevOps learning project.
It has four services, each with its own unit tests. This stage covers application code only.
Dockerfiles, pipelines, and cloud infrastructure come in later phases.

## Services and ports

| Service | Stack | Local port | Health check | Main endpoint |
|---|---|---|---|---|
| frontend | React, TypeScript, Vite, MUI | 5173 | (dev server) | http://localhost:5173 |
| orders-service | .NET 8, ASP.NET Core minimal API | 5001 | `/healthz` | `GET /api/orders` |
| users-service | Java 17, Spring Boot 3.3 | 8081 | `/actuator/health` | `GET /api/users` |
| notifications-service | Python 3.11+, FastAPI | 8003 | `/healthz` | `GET /api/notifications` |

The frontend's Vite dev server forwards `/api/orders`, `/api/users`, and `/api/notifications` to the
matching service, so the browser never makes cross-origin calls.

## Prerequisites

- Node.js 20 or newer (`node -v`)
- .NET SDK 8 (`dotnet --version`)
- JDK 17 or newer and Maven 3.9+ (`java -version`, `mvn -v`)
- Python 3.11 or newer (`python3 --version`)

## Run each service locally

Open one terminal per service. Start the backends first, then the frontend.

### 1. orders-service (port 5001)

```bash
cd orders-service
dotnet run --project src/OrdersService --urls http://localhost:5001
```

### 2. users-service (port 8081)

```bash
cd users-service
mvn spring-boot:run
```

### 3. notifications-service (port 8003)

```bash
cd notifications-service
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8003
```

### 4. frontend (port 5173)

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The Orders, Users, and Notifications tabs each load their data from the
matching service.

## Verify each service with curl

```bash
curl -s http://localhost:5001/healthz
curl -s http://localhost:5001/api/orders

curl -s http://localhost:8081/actuator/health
curl -s http://localhost:8081/api/users

curl -s http://localhost:8003/healthz
curl -s http://localhost:8003/api/notifications
```

Interactive API docs for the Python service are at http://localhost:8003/docs.

## Run the unit tests

```bash
cd frontend && npm test                        # Vitest + Testing Library
cd orders-service && dotnet test               # xUnit + Moq
cd users-service && mvn test                   # JUnit 5 + Mockito + MockMvc
cd notifications-service && pytest             # pytest (activate .venv first)
```

## Configuration

Settings come from environment variables, so nothing is hard-coded for a specific environment.

| Variable | Service | Default | Purpose |
|---|---|---|---|
| `Orders__SeedSampleData` | orders-service | `true` | Load sample orders into memory |
| `SERVER_PORT` | users-service | `8081` | HTTP port |
| `NOTIFICATIONS_SEED_SAMPLE_DATA` | notifications-service | `true` | Load sample notifications |
| `ORDERS_SERVICE_URL`, `USERS_SERVICE_URL`, `NOTIFICATIONS_SERVICE_URL` | frontend (Vite proxy) | localhost ports above | Backend targets for the dev proxy |

Copy `frontend/.env.example` to `frontend/.env` to override the proxy targets. Never commit `.env` files.

## Project layout

```
order-platform/
├── frontend/              React + TypeScript + Vite + MUI, Vitest tests
├── orders-service/        .NET 8 minimal API, xUnit tests
├── users-service/         Spring Boot, JUnit tests
└── notifications-service/ FastAPI, pytest tests
```
