# Employee Workload Monitoring & Burnout Prediction System — Backend

## Quick Start

### Prerequisites
- Java 17+, Maven 3.9+, Docker & Docker Compose, MySQL 8 (or use Docker)

### Run with Docker
```bash
cp .env.example .env          # Edit credentials
docker-compose up --build -d
```

### Run Locally (without Docker)
1. Create MySQL database: `CREATE DATABASE workload_db;`
2. Update `src/main/resources/application.properties` if needed
3. `mvn spring-boot:run`
4. API runs on: http://localhost:8081

## Default Admin Credentials
- **Email:** admin@workloadmonitor.com
- **Password:** password (plain text = `password`, BCrypt stored)

## API Base URLs
| Module   | Base Path    | Role Required |
|----------|-------------|---------------|
| Auth     | /auth/**    | Public        |
| Employee | /employee/**| EMPLOYEE      |
| Manager  | /manager/** | MANAGER/ADMIN |
| Admin    | /admin/**   | ADMIN         |

## Burnout Logic
Rule-based prediction — no ML needed. Configurable via /admin/config.

| Level  | Trigger Conditions |
|--------|--------------------|
| HIGH   | >9h for 5+ consecutive days; avg stress >8; stress trending up 10+ days; 3+ HIGH intensity in 5 days |
| MEDIUM | >9h for 3-4 days; avg stress 6-8; no LOW recovery in 7 days |
| LOW    | All other cases |
