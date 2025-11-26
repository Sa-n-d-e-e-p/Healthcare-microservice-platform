# Healthcare Microservices (Admin-secured) — Full Stack

Services:
- **gateway** (8080) — Spring Cloud Gateway
- **auth-service** (8081) — JWT auth; self-register PATIENT only; ADMIN bootstrap; ADMIN creates DOCTOR accounts
- **appointment-service** (8082) — JWT-protected appointments; patient can book; doctor sees own appointments
- **profile-service** (8083) — Patients & Doctors; POST /doctors is ADMIN-only; by-email lookup for doctors
- **notification-service** (8084) — Stores notifications on bookings
- **frontend** — React + Vite (role-aware UI)

Infra:
- **Postgres** + **pgAdmin** via `docker-compose.yml`

## Prereqs
- Java 17+, Maven 3.9+, Node 18+, Docker (for Postgres) + `docker compose`

## Run (Dev)
1) Start DB:
```bash
docker compose up -d
```

2) Start **auth-service** first (seeds admin):
```bash
cd auth-service
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=Admin@123 mvn spring-boot:run
```

3) Start the rest (new terminals for each):
```bash
cd profile-service && mvn spring-boot:run
cd notification-service && mvn spring-boot:run
cd appointment-service && mvn spring-boot:run
cd gateway && mvn spring-boot:run
```

4) Start frontend:
```bash
cd frontend
cp .env.example .env    # VITE_API_BASE=http://localhost:8080
npm install
npm run dev             # http://localhost:5173
```

## Demo (Terminal)
```bash
# Login as admin
ADMIN_TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login       -H 'Content-Type: application/json'       -d '{"email":"admin@example.com","password":"Admin@123"}' | jq -r '.token')

# Admin creates DOCTOR account
curl -s -X POST http://localhost:8080/api/admin/users/doctors       -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json'       -d '{"email":"doc1@clinic.org","password":"DocPass@123"}'

# Admin creates Doctor PROFILE (email must match)
curl -s -X POST http://localhost:8080/api/profiles/doctors       -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json'       -d '{"firstName":"Meera","lastName":"Iyer","specialization":"Dermatology","email":"doc1@clinic.org"}'

# Patient registers self (PATIENT only)
curl -s -X POST http://localhost:8080/api/auth/register -H 'Content-Type: application/json'       -d '{"email":"pat@example.com","password":"pass123","role":"PATIENT"}'

# Patient login
PAT_TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login -H 'Content-Type: application/json'       -d '{"email":"pat@example.com","password":"pass123"}' | jq -r '.token')

# Patient books appointment (assume doctor id=1; check /api/profiles/doctors)
curl -s -X POST http://localhost:8080/api/appointments       -H "Authorization: Bearer $PAT_TOKEN" -H 'Content-Type: application/json'       -d '{"patientId":1,"doctorId":1,"scheduledAt":"2025-10-01T16:30:00Z","durationMinutes":30,"reason":"Checkup"}'

# Doctor login & see own appointments
DOC_TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login -H 'Content-Type: application/json'       -d '{"email":"doc1@clinic.org","password":"DocPass@123"}' | jq -r '.token')

curl -s 'http://localhost:8080/api/appointments?mine=true' -H "Authorization: Bearer $DOC_TOKEN" | jq


docker compose down -v
docker compose up -d

ADMIN_TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"Admin@123"}' | jq -r '.token')

  curl -s -X POST http://localhost:8080/api/admin/users/doctors \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
  -d '{"email":"doc1@clinic.org","password":"DocPass@123"}'

docker exec -it hc_postgres psql -U app -d healthcare \
  -c "SELECT id,email,role FROM users ORDER BY id;"




