# Healthcare Microservices Platform - Comprehensive Project Report

**Prepared for:** Prof. ____________________  
**Prepared by:** ____________________  
**Date:** ____________________

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Project Background](#project-background)
3. [Goals and Objectives](#goals-and-objectives)
4. [Project Scope](#project-scope)
5. [Stakeholders and User Personas](#stakeholders-and-user-personas)
6. [Requirements Analysis](#requirements-analysis)
7. [Technology Stack](#technology-stack)
8. [System Architecture](#system-architecture)
9. [Service-Level Design](#service-level-design)
    1. [Auth Service](#auth-service)
    2. [Profile Service](#profile-service)
    3. [Appointment Service](#appointment-service)
    4. [Notification Service](#notification-service)
    5. [Gateway Service](#gateway-service)
    6. [Frontend Application](#frontend-application)
10. [Data Persistence and Schema Overview](#data-persistence-and-schema-overview)
11. [Security Architecture](#security-architecture)
12. [Inter-Service Communication](#inter-service-communication)
13. [DevOps and Deployment Strategy](#devops-and-deployment-strategy)
14. [Testing and Quality Assurance](#testing-and-quality-assurance)
15. [Demonstration Playbook](#demonstration-playbook)
16. [Operational Considerations](#operational-considerations)
17. [Risk Assessment and Mitigation](#risk-assessment-and-mitigation)
18. [Maintenance and Support Plan](#maintenance-and-support-plan)
19. [Future Roadmap](#future-roadmap)
20. [Conclusion](#conclusion)
21. [Appendix A - Detailed API Reference](#appendix-a--detailed-api-reference)
22. [Appendix B - Sample Request and Response Payloads](#appendix-b--sample-request-and-response-payloads)
23. [Appendix C - Sequence Flow Narratives](#appendix-c--sequence-flow-narratives)
24. [Appendix D - Manual Test Scenarios](#appendix-d--manual-test-scenarios)
25. [Appendix E - Environment Configuration Reference](#appendix-e--environment-configuration-reference)
26. [Appendix F - Glossary](#appendix-f--glossary)
27. [Appendix G - References and Further Reading](#appendix-g--references-and-further-reading)

---

## Executive Summary
The Healthcare Microservices Platform is a role-aware appointment coordination solution built on a distributed microservices architecture. The platform streamlines coordination among three primary user groups:

- **Administrators** onboard doctors and manage operational data.
- **Doctors** receive a consolidated view of their upcoming appointments.
- **Patients** self-register and schedule visits with available doctors.

The solution is designed to showcase modern engineering practices such as domain-driven service boundaries, stateless authentication via JSON Web Tokens (JWT), infrastructure-as-code for shared data services, and a responsive web frontend built with React and Vite. Each microservice encapsulates a specific domain responsibility, allowing teams to evolve functionality independently while exposing RESTful APIs through a central Spring Cloud Gateway.

Key differentiators include built-in role-based access control (RBAC), consistent data validation across services, and extensibility hooks for future notification delivery channels. The system is optimized for local development using Docker Compose for database provisioning, and can be adapted for cloud deployments with minimal changes.

---

## Project Background
Healthcare providers often struggle with fragmented systems that silo authentication, scheduling, and profile management. Manual coordination leads to appointment conflicts, poor patient satisfaction, and limited visibility for clinical staff. This project explores how a microservices-based approach can unify these workflows while allowing independent scaling of components.

The project was scoped as an academic exercise to demonstrate microservice design principles, cross-service communication, and secure frontend integration. The implementation emphasizes pragmatic patterns that can translate to production scenarios, such as stateless JWT authentication, dedicated domain services, and a minimal gateway acting as an ingress controller.

---

## Goals and Objectives
1. **Deliver a working end-to-end system** where patients can book appointments with doctors who are managed by administrators.
2. **Demonstrate microservices best practices** including independent deployment, service-specific databases, and stateless authentication.
3. **Provide a role-aware frontend experience** that responds dynamically to user roles embedded within JWT tokens.
4. **Ensure security fundamentals** through JWT-based authentication, encrypted password storage, and fine-grained route protection.
5. **Produce reusable documentation** and demonstration scripts suitable for academic presentations and future enhancements.

---

## Project Scope
### In Scope
- Authentication, authorization, and user management for administrator, doctor, and patient roles.
- Profile management for doctors and patients, including essential contact and specialization fields.
- Appointment scheduling with conflict detection and role-aware views.
- Notification persistence to facilitate future delivery mechanisms.
- React-based frontend with role-specific navigation and booking workflows.
- Documentation, demonstration scripts, and deployment instructions for local environments.

### Out of Scope
- Advanced patient portal capabilities (billing, prescriptions, labs).
- Real-time notifications (SMS, email, push) beyond data persistence.
- External identity provider integration (OAuth, SSO).
- High-availability infrastructure (load balancers, service meshes).
- Automated CI/CD pipelines beyond documented recommendations.

---

## Stakeholders and User Personas
| Persona | Description | Goals | Key Pain Points |
|---------|-------------|-------|-----------------|
| **Administrator** | Operations staff responsible for onboarding doctors and overseeing data consistency. | Rapidly add new doctors, ensure platform is properly seeded, monitor overall activity. | Manual provisioning delays, inconsistent doctor data, lack of centralized control. |
| **Doctor** | Healthcare provider delivering clinical services. | View upcoming appointments, prepare for patient visits, maintain availability. | Fragmented schedules, double-bookings, limited patient context. |
| **Patient** | Individual seeking medical care. | Register quickly, locate doctors, schedule appointments, receive confirmation. | Difficult scheduling processes, no transparency on doctor availability. |
| **Engineering Team** | Developers maintaining and evolving the platform. | Build modular services, ensure security, enable quick iterations. | Tight coupling, brittle deployments, insufficient monitoring. |
| **Academic Evaluator** | Professor or mentor reviewing the project. | Assess architectural choices, verify functionality, evaluate documentation quality. | Lack of clarity, missing demo paths, incomplete rationale for decisions. |

---

## Requirements Analysis
### Functional Requirements
1. Patients shall be able to self-register with email and password, creating a PATIENT role account.
2. Administrators shall be auto-provisioned on system bootstrap with credentials supplied via environment variables.
3. Administrators shall be able to create doctor accounts and matching profile records.
4. Authenticated patients shall book appointments with a selected doctor and time slot.
5. Appointment booking shall prevent overlapping time ranges for the same doctor.
6. Doctors shall view appointments associated with their account when requesting "mine" scoped data.
7. Notifications shall be persisted whenever an appointment is created, storing payload details for audit.
8. All services shall reject unauthenticated requests except for whitelisted endpoints.
9. The frontend shall adjust available pages based on the user role contained in the JWT token.

### Non-Functional Requirements
- **Security:** Enforce encrypted password storage, JWT signature validation, and role-based route restrictions.
- **Performance:** API requests should respond in under 500 ms under normal lab conditions.
- **Scalability:** Stateless services must support horizontal scaling without session affinity.
- **Reliability:** Service restarts should not corrupt data; persistence layer must ensure durability.
- **Maintainability:** Code should be organized by feature, with clear separation of concerns and minimal coupling.
- **Usability:** Frontend should provide intuitive navigation and clear feedback for error states.
- **Portability:** Services should run with minimal configuration in standard Java and Node environments.

### User Stories
- As a patient, I want to register myself so that I can access the booking portal.
- As an administrator, I want to create doctor accounts so that doctors can log in and manage schedules.
- As a doctor, I want to view my upcoming appointments so that I can prepare for patient visits.
- As a patient, I want to see a success message after booking to confirm my appointment.
- As an administrator, I want to access system health endpoints so that I can monitor uptime.

---

## Technology Stack
| Layer | Technologies | Rationale |
|-------|--------------|-----------|
| **Backend Services** | Java 17, Spring Boot 3.3.x, Spring Web, Spring Security, Spring Data JPA | Mature ecosystem, comprehensive support for REST, security, and data access. |
| **Security** | Spring Security, JWT (jjwt 0.11.5), BCryptPasswordEncoder | Provides robust authentication and authorization with industry-standard hashing. |
| **Database** | PostgreSQL 16 | Reliable relational database with strong tooling and JSON support. |
| **Frontend** | React 18, Vite, React Router, Context API | Offers reactive UI, fast dev server, and modern component-based design. |
| **Gateway** | Spring Cloud Gateway | Lightweight routing layer with built-in filters and CORS management. |
| **Infrastructure** | Docker Compose, pgAdmin | Simplifies local setup and database inspection. |
| **Build Tools** | Maven 3.9+, npm 10+, Node 18+ | Standard tooling for Java and JavaScript ecosystems. |

---

## System Architecture
The system follows a microservices architecture with clear domain boundaries:

1. **Gateway Layer:** Acts as the single entry point, applying CORS rules and routing requests to specific services.
2. **Service Layer:** Contains autonomous services responsible for authentication, profile management, appointment scheduling, and notification persistence.
3. **Data Layer:** Backed by a shared PostgreSQL instance where each service owns its tables.
4. **Presentation Layer:** A React SPA connecting exclusively through the gateway, ensuring consistent security policies.

### Logical Architecture Diagram (Textual)
```
[Frontend SPA] --> [Spring Cloud Gateway] --> [Auth Service]
                                       --> [Profile Service]
                                       --> [Appointment Service]
                                       --> [Notification Service]
                                         |
                                         +--> [PostgreSQL Database]
```

### Deployment Topology (Local Development)
- Gateway on port 8080.
- Auth service on 8081.
- Appointment service on 8082.
- Profile service on 8083.
- Notification service on 8084.
- React development server on 5173.
- PostgreSQL exposed on 5432 with pgAdmin on 8088.

---

## Service-Level Design

### Auth Service
**Responsibilities:**
- Register new patients via `POST /api/auth/register` while rejecting non-patient self-registration attempts.
- Authenticate users via `POST /api/auth/login`, returning signed JWTs containing `sub` and `role` claims.
- Allow administrators to create doctor accounts via `POST /api/admin/users/doctors`.
- Bootstrap the first administrator on startup using `AdminBootstrap`.

**Key Design Decisions:**
- Passwords are hashed using BCrypt (`BCryptPasswordEncoder`) to prevent reversible storage.
- Tokens are signed with HMAC-SHA algorithms using a 256-bit secret string sourced from configuration.
- Validation annotations (`@Email`, `@NotBlank`) ensure input quality before persistence.

**Data Model:**
- Table `users` with columns (`id`, `email`, `password_hash`, `role`, `created_at`).
- Unique constraint on email to avoid duplicates.

**Error Handling:**
- Returns `409 Conflict` when attempting to register an existing email.
- Returns `403 Forbidden` when patients attempt to self-register as doctors.
- Returns `401 Unauthorized` on invalid login attempts.

**Extensibility Opportunities:**
- Add refresh tokens or multi-factor authentication.
- Integrate with external identity providers for enterprise scenarios.

### Profile Service
**Responsibilities:**
- Manage doctor and patient profile records including names, contact details, and specialization.
- Provide a public endpoint to locate doctor IDs by email, enabling appointment service to map JWT subject to doctor identity.
- Restrict doctor profile creation to administrators while allowing authenticated users to query records.

**Design Considerations:**
- Uses Spring Data repositories (`DoctorRepository`, `PatientRepository`) for straightforward CRUD operations.
- Applies role-based authorization within `SecurityConfig`, enforcing admin-only POST requests.

**Data Model:**
- `doctors` table storing `first_name`, `last_name`, `specialization`, `email`, `phone`.
- `patients` table storing `first_name`, `last_name`, `email`, `phone`.

**Business Rules:**
- The email used to create a doctor profile must match the doctor's auth account to enable appointment linkage.
- Doctor lookup by email is exposed without authentication to support cross-service data fetches.

### Appointment Service
**Responsibilities:**
- Allow patients to book appointments with doctors, ensuring no overlapping time slots.
- Provide filtered appointment views depending on the requester role.
- Publish notification payloads to the notification service after successful bookings.

**Booking Workflow:**
1. Patient submits booking request with `patientId`, `doctorId`, `scheduledAt`, and optional `reason`.
2. Service retrieves existing appointments for the doctor and checks for overlapping intervals.
3. On success, appointment is persisted and a notification payload is sent via HTTP POST to the notification service.

**Role-Based Views:**
- Patients retrieving `/api/appointments?mine=true` receive appointments created by their email.
- Doctors retrieving the same endpoint receive appointments for their doctor ID resolved via profile service.
- Administrators can list all appointments without `mine=true` filter.

**Error Handling:**
- `409 Conflict` on overlapping bookings.
- `403 Forbidden` if a non-patient attempts to book.

**Future Enhancements:**
- Add cancellation policies, status transitions (Pending, Confirmed, Completed).
- Introduce asynchronous notification delivery or calendar integrations.

### Notification Service
**Responsibilities:**
- Persist notification payloads for auditing and future delivery.
- Return acknowledgement responses to calling services.

**Design Notes:**
- Stores payloads as JSON strings in `payload_json` column for flexibility.
- Designed as a lightweight placeholder that can evolve into a full messaging subsystem.

### Gateway Service
**Role:**
- Serves as ingress, mapping clean URLs to underlying services.
- Applies global CORS rules to support the Vite development server.
- Deduplicates response headers to avoid browser warnings.

**Route Configuration Highlights:**
- `/api/auth/**` and `/api/admin/**` forwarded to auth service.
- `/api/appointments/**` forwarded to appointment service.
- `/api/profiles/**` forwarded to profile service.
- `/api/notify/**` forwarded to notification service.

### Frontend Application
**Architecture:**
- Built with React components organized by page.
- Uses `AuthContext` to store JWT tokens and decoded user payloads.
- React Router manages navigation, with protected routes requiring valid tokens.

**Role-Specific Views:**
- **Admin Dashboard:** Manage doctor profiles, review total counts, create new doctor profiles with form inputs.
- **Patient Portal:** Register, log in, view doctors, book appointments, review personal appointment history.
- **Doctor Portal:** Display upcoming appointments filtered by doctor identity.

**Error Handling:**
- Shows user-friendly error messages on failed login or booking attempts.
- Redirects unauthenticated users to login when accessing protected routes.

**Styling:**
- Uses lightweight CSS classes defined in `styles.css` for consistent appearance.
- Navigation bar dynamically updates based on context-provided role.

---

## Data Persistence and Schema Overview
All services use PostgreSQL schemas managed through JPA. While sharing a single database instance simplifies local setup, each service logically owns its tables.

### Table Summary
| Service | Table | Key Columns | Notes |
|---------|-------|-------------|-------|
| Auth | `users` | `id`, `email`, `password_hash`, `role`, `created_at` | Enforces unique email constraint. |
| Profile | `doctors` | `id`, `first_name`, `last_name`, `specialization`, `email`, `phone` | Doctor email should align with auth account. |
| Profile | `patients` | `id`, `first_name`, `last_name`, `email`, `phone` | Created via API, can be extended with demographics. |
| Appointment | `appointments` | `id`, `patient_id`, `doctor_id`, `scheduled_at`, `duration_minutes`, `reason`, `created_by_email` | Contains overlap detection logic. |
| Notification | `notifications` | `id`, `type`, `payload_json`, `created_at` | Stores arbitrary JSON payloads. |

### Entity Relationship Narrative
- Each `user` with the `DOCTOR` role is expected to have a corresponding `doctor` profile record.
- `appointments` reference doctors and patients by ID, enabling join queries if reporting is required.
- Notifications remain independent but reference `appointmentId`, `patientId`, and `doctorId` within payload JSON for traceability.

### Data Retention Considerations
- Appointment history is permanent for audit trails.
- Notifications can be pruned or archived in future iterations if storage costs become significant.

---

## Security Architecture
1. **Authentication:** JWT tokens generated by auth service contain user email in the `sub` claim and role in the `role` claim. Tokens expire after 120 minutes.
2. **Authorization:** Each service uses Spring Security to enforce route-level access control based on roles. For example, profile service allows only admins to create doctor profiles.
3. **Transport Security:** While local development uses HTTP, production deployment should terminate TLS at the gateway.
4. **Secrets Management:** JWT secret and admin credentials are stored in configuration. Production environments should use secret stores or environment variables injected at runtime.
5. **Password Storage:** All passwords hashed with BCrypt with a unique salt per user, mitigating rainbow table attacks.
6. **Input Validation:** Request DTOs leverage Jakarta Validation to prevent malformed data. Additional checks exist for domain-specific rules such as role enforcement on registration.
7. **Logging and Auditing:** Spring Boot logs requests; future enhancements can add structured logging and audit tables.

---

## Inter-Service Communication
- **Gateway Routing:** All client traffic enters through gateway, which forwards to respective services based on path prefixes.
- **Service-to-Service Calls:** Appointment service invokes profile service (doctor lookup) and notification service (event persistence) via `RestTemplate`.
- **Authentication Context Propagation:** Services rely on JWT claims extracted from Authorization headers; they do not need to query auth service during request processing, ensuring stateless interactions.
- **Error Propagation:** Downstream errors bubble up to gateway and then to clients. Frontend surfaces human-readable messages derived from response bodies.

---

## DevOps and Deployment Strategy
### Local Development Workflow
1. Start PostgreSQL and pgAdmin using `docker compose up -d` at repository root.
2. Launch auth service first to seed the administrator account.
3. Start profile, notification, appointment, and gateway services in parallel terminals using `mvn spring-boot:run`.
4. Run frontend with `npm install` followed by `npm run dev`.
5. Use pgAdmin to inspect database tables and verify seed data.

### Environment Matrix
| Environment | Purpose | Differences |
|-------------|---------|-------------|
| Local | Development, demonstrations | Uses Docker Compose, all services on localhost with fixed ports. |
| Staging (Future) | Integration testing | Deployed to cloud VMs or containers, uses managed PostgreSQL, integrated logging. |
| Production (Future) | Live usage | Requires TLS, auto-scaling groups, centralized observability, secrets management. |

### Deployment Considerations
- Each service can be containerized using Dockerfiles (future enhancement) and orchestrated via Kubernetes or ECS.
- Gateway scales horizontally; sticky sessions are unnecessary due to stateless design.
- Shared database should be replaced with service-specific schemas or instances to improve isolation in production.

### Monitoring and Observability
- Spring Actuator endpoints (`/actuator/health`, `/actuator/info`) provide quick health checks.
- Future enhancements may include Prometheus exporters, distributed tracing (OpenTelemetry), and centralized log aggregation (ELK stack).

---

## Testing and Quality Assurance
### Current Testing Approach
- Manual testing through the frontend and cURL scripts.
- Database verification using pgAdmin to confirm record creation.

### Recommended Automated Tests
- **Unit Tests:** Validate controller logic, service methods, and repository queries (JUnit, Mockito).
- **Integration Tests:** Use Spring's test slices to verify security configuration and repository operations against an in-memory or containerized database.
- **Contract Tests:** Ensure cross-service API contracts remain stable (e.g., using Pact or Spring Cloud Contract).
- **End-to-End Tests:** Automate user flows using Cypress or Playwright against a running stack.

### Test Data Management
- Seed admin credentials via environment variables.
- Use dedicated test database schema to avoid polluting development data.

### Quality Gates
- Enforce code formatting via IDE settings or Checkstyle/Spotless plugins.
- Integrate linting (ESLint) on frontend and static analysis (SonarLint) on backend to catch common issues.

---

## Demonstration Playbook
This section provides a step-by-step guide to demonstrate the platform in approximately 12-15 minutes.

### Preparation
1. Ensure PostgreSQL container is running and database schema is initialized.
2. Start all microservices and the frontend as described in the DevOps section.
3. Open the frontend in a browser (`http://localhost:5173`) and a terminal window for cURL demonstrations.

### Narrative Flow
1. **Introduction (1 minute):** Present the architecture slide or diagram (textual version included in this report).
2. **Admin Login (2 minutes):**
   - Navigate to login page.
   - Authenticate using admin credentials (`admin@example.com` / `Admin@123`).
   - Highlight role-based navigation now showing "Doctors (Admin)" link.
3. **Doctor Provisioning (2 minutes):**
   - Use admin UI to create a doctor profile with specialization and contact details.
   - In terminal, call `/api/admin/users/doctors` to create matching auth account and show JSON response.
4. **Patient Experience (3 minutes):**
   - Register a new patient account via UI.
   - Log in as patient and demonstrate available navigation (Book, My Appointments).
   - Display list of doctors retrieved from profile service.
5. **Appointment Booking (3 minutes):**
   - Book appointment selecting previously created doctor.
   - Show success message and newly created appointment in "My Appointments" page.
   - In terminal, query `/api/appointments` to display raw JSON data.
6. **Doctor View (2 minutes):**
   - Log out and log in as doctor.
   - Demonstrate "Doctor" page showing schedule with bookings filtered by doctor email.
7. **Notifications Review (2 minutes):**
   - Use pgAdmin or SQL command to show persisted notification payload.
   - Explain how this service can evolve to support email/SMS.

### Closing Remarks
- Summarize security measures (RBAC, JWT, BCrypt).
- Mention future roadmap items (async notifications, richer analytics).
- Invite questions and direct audience to this report for deeper detail.

---

## Operational Considerations
- **Backup Strategy:** Regular PostgreSQL dumps using `pg_dump`. Future enhancement could automate nightly backups.
- **Disaster Recovery:** In staging/production, maintain replica database and redeploy services via infrastructure-as-code templates.
- **Scaling:** Use container orchestration with horizontal pod autoscaling. Apply resource limits to prevent noisy neighbor issues.
- **Configuration Management:** Externalize service configuration via Spring Cloud Config or environment-specific property files.
- **Compliance:** Secure storage of patient data, ensure audit logs for access events, evaluate HIPAA considerations if extending to production.

---

## Risk Assessment and Mitigation
| Risk | Impact | Likelihood | Mitigation Strategy |
|------|--------|------------|---------------------|
| Shared database across services | Medium | Medium | Separate schemas or instances per service when moving beyond prototype. |
| Single JWT secret across services | Medium | Medium | Manage secrets via vault service; rotate keys periodically. |
| Lack of automated tests | High | Medium | Prioritize unit and integration tests, add to CI pipeline. |
| Manual notification delivery | Low | Medium | Implement message broker (Kafka/RabbitMQ) and worker services. |
| Role escalation due to misconfiguration | High | Low | Enforce strict RBAC rules, add admin-only dashboards with audit logs. |
| Missing TLS in dev | Medium | Low | Add HTTPS termination in gateway for production deployments. |
| User data privacy | High | Low | Apply encryption at rest, limit data retention, anonymize logs. |

---

## Maintenance and Support Plan
- **Documentation:** Maintain README, this comprehensive report, and inline code comments.
- **Issue Tracking:** Use GitHub Issues or Jira to manage feature requests and bug reports.
- **Release Cadence:** Adopt two-week sprints with demo and retrospective sessions.
- **Monitoring:** Configure alerts for service downtime or error spikes using monitoring platforms (e.g., Grafana, New Relic).
- **Support Escalation:** Define triage process where critical outages are addressed within 2 hours, major defects within one business day.

---

## Future Roadmap
1. **Notification Enhancements:** Integrate email and SMS gateways, configurable templates, and delivery status tracking.
2. **Analytics Dashboard:** Add reporting for appointment trends, doctor workload, and patient activity.
3. **Calendar Integrations:** Sync appointments with external calendars (Google, Outlook) via APIs.
4. **Telehealth Features:** Allow video session links and digital consent forms.
5. **Infrastructure Hardening:** Adopt Kubernetes deployments, implement autoscaling, configure service mesh.
6. **Security Hardening:** Add rate limiting, anomaly detection, and detailed audit logs.
7. **Mobile App Support:** Expose a documented GraphQL or REST API tailored for mobile clients.

---

## Conclusion
The Healthcare Microservices Platform demonstrates a cohesive microservices architecture that balances modularity with practical integration patterns. By separating authentication, profile management, appointment scheduling, and notification persistence into dedicated services, the system offers flexibility for future growth while maintaining clarity of responsibilities. The React frontend showcases how JWT-based role information can drive user experience, and the gateway simplifies cross-cutting concerns such as routing and CORS.

This report documents the full stack implementation, architectural rationale, and operational guidelines, equipping stakeholders with the knowledge required to present, maintain, and evolve the platform.

---

## Appendix A - Detailed API Reference
```
Service: Auth Service
Base URL (through gateway): http://localhost:8080

POST /api/auth/register
  Description: Register a new patient account.
  Request Body:
    {
      "email": "string",
      "password": "string",
      "role": "PATIENT"
    }
  Responses:
    201 Created -> { "id": number, "email": "string", "role": "PATIENT" }
    403 Forbidden -> role not PATIENT
    409 Conflict -> email already exists

POST /api/auth/login
  Description: Authenticate user and return JWT.
  Request Body:
    {
      "email": "string",
      "password": "string"
    }
  Responses:
    200 OK -> { "token": "jwt" }
    401 Unauthorized -> invalid credentials

POST /api/admin/users/doctors
  Description: Admin-only endpoint to create doctor user.
  Headers: Authorization: Bearer <ADMIN_TOKEN>
  Request Body:
    {
      "email": "string",
      "password": "string"
    }
  Responses:
    201 Created -> { "id": number, "email": "string", "role": "DOCTOR" }
    401 Unauthorized -> missing token
    403 Forbidden -> token role not ADMIN

Service: Profile Service
Base URL: http://localhost:8080

GET /api/profiles/doctors
  Description: List all doctors (authenticated).
  Headers: Authorization: Bearer <TOKEN>
  Response: 200 OK -> [ { "id": number, "firstName": "string", ... } ]

POST /api/profiles/doctors
  Description: Create doctor profile (ADMIN only).
  Headers: Authorization: Bearer <ADMIN_TOKEN>
  Request Body:
    {
      "firstName": "string",
      "lastName": "string",
      "specialization": "string",
      "email": "string",
      "phone": "string"
    }
  Responses:
    201 Created -> doctor profile JSON
    403 Forbidden -> non-admin access

GET /api/profiles/doctors/by-email/{email}
  Description: Retrieve doctor metadata by email.
  Response: 200 OK -> { "id": number, "firstName": "string", ... }

Service: Appointment Service
Base URL: http://localhost:8080

GET /api/appointments
  Description: List appointments. If `mine=true`, returns user-specific data.
  Headers: Authorization: Bearer <TOKEN>
  Query Params: mine=true|false
  Response: 200 OK -> [ appointment JSON ]

POST /api/appointments
  Description: Patients create appointment.
  Headers: Authorization: Bearer <PATIENT_TOKEN>
  Request Body:
    {
      "patientId": number,
      "doctorId": number,
      "scheduledAt": "ISO-8601",
      "durationMinutes": number,
      "reason": "string"
    }
  Responses:
    201 Created -> appointment JSON
    403 Forbidden -> requester not patient
    409 Conflict -> overlapping appointment

DELETE /api/appointments/{id}
  Description: Cancel appointment.
  Headers: Authorization: Bearer <TOKEN>
  Response: 204 No Content

Service: Notification Service
Base URL: http://localhost:8080

POST /api/notify
  Description: Persist notification payload.
  Request Body: arbitrary JSON with at least `type` field.
  Response: 202 Accepted -> { "status": "queued", "id": number }
```

---

## Appendix B - Sample Request and Response Payloads
### Patient Registration Request
```
POST /api/auth/register
{
  "email": "patient1@example.com",
  "password": "Patient@123",
  "role": "PATIENT"
}
```

### Patient Registration Response
```
201 Created
{
  "id": 5,
  "email": "patient1@example.com",
  "role": "PATIENT"
}
```

### Appointment Booking Request
```
POST /api/appointments
Authorization: Bearer <PATIENT_TOKEN>
{
  "patientId": 5,
  "doctorId": 2,
  "scheduledAt": "2025-02-10T14:30:00Z",
  "durationMinutes": 30,
  "reason": "Annual physical"
}
```

### Appointment Booking Response
```
201 Created
{
  "id": 12,
  "patientId": 5,
  "doctorId": 2,
  "scheduledAt": "2025-02-10T14:30:00Z",
  "durationMinutes": 30,
  "reason": "Annual physical",
  "status": "BOOKED",
  "createdByEmail": "patient1@example.com"
}
```

### Notification Payload Stored
```
{
  "type": "APPOINTMENT_BOOKED",
  "appointmentId": 12,
  "patientId": 5,
  "doctorId": 2,
  "scheduledAt": "2025-02-10T14:30:00Z",
  "createdBy": "patient1@example.com"
}
```

---

## Appendix C - Sequence Flow Narratives
### Sequence 1: Patient Registration
1. Patient submits registration form from frontend.
2. Frontend calls `/api/auth/register` through gateway.
3. Auth service validates payload, hashes password, stores user in `users` table.
4. Auth service returns success response; frontend confirms registration.

### Sequence 2: Admin Creates Doctor
1. Admin logs in and receives JWT token.
2. Admin calls `/api/admin/users/doctors` to create doctor account.
3. Auth service saves new user with role DOCTOR.
4. Admin uses frontend form to create doctor profile via `/api/profiles/doctors`.
5. Profile service stores record in `doctors` table.

### Sequence 3: Patient Books Appointment
1. Patient logs in and obtains token.
2. Frontend fetches doctors from `/api/profiles/doctors` to populate dropdown.
3. Patient submits booking request.
4. Appointment service validates role, checks overlapping slots, and saves appointment.
5. Appointment service posts notification payload to notification service.
6. Notification service records payload and acknowledges.
7. Frontend shows success message and updates appointment list.

### Sequence 4: Doctor Views Schedule
1. Doctor logs in to obtain token.
2. Frontend calls `/api/appointments?mine=true` with doctor token.
3. Appointment service detects doctor role, queries doctor ID from profile service, and returns filtered appointments.
4. Doctor sees schedule in UI.

---

## Appendix D - Manual Test Scenarios
| Test ID | Scenario | Steps | Expected Result |
|---------|----------|-------|-----------------|
| T-001 | Patient registration success | Submit valid email/password | Response 201 with PATIENT role |
| T-002 | Patient registration wrong role | Submit role DOCTOR | Response 403 with error message |
| T-003 | Login success | Authenticate with valid credentials | Receive JWT token |
| T-004 | Login failure | Authenticate with invalid password | Receive 401 |
| T-005 | Admin creates doctor | Use admin token | Doctor user created and returned |
| T-006 | Patient creates appointment | Use patient token with valid slot | Appointment created, notification stored |
| T-007 | Appointment overlap | Book overlapping slot for same doctor | Response 409 |
| T-008 | Doctor views schedule | Doctor token requests `mine=true` | Only doctor-specific appointments returned |
| T-009 | Unauthorized access | Access protected endpoint without token | Response 401 |
| T-010 | Admin-only route | Patient token calls `/api/admin/users/doctors` | Response 403 |

---

## Appendix E - Environment Configuration Reference
| Variable | Service | Description | Default |
|----------|---------|-------------|---------|
| `ADMIN_EMAIL` | Auth | Admin bootstrap email | `admin@example.com` |
| `ADMIN_PASSWORD` | Auth | Admin bootstrap password | `Admin@123` |
| `SPRING_DATASOURCE_URL` | All | JDBC connection string | `jdbc:postgresql://localhost:5432/healthcare` |
| `SPRING_DATASOURCE_USERNAME` | All | Database user | `app` |
| `SPRING_DATASOURCE_PASSWORD` | All | Database password | `app` |
| `APP_JWT_SECRET` | All | Shared JWT secret | `CHANGE_ME_SUPER_SECRET...` |
| `VITE_API_BASE` | Frontend | Gateway base URL | `http://localhost:8080` |

### Configuration Files
- Each service contains `src/main/resources/application.yml` defining port, datasource, JPA settings, and management endpoints.
- Frontend expects `.env` file with `VITE_API_BASE` to align gateway URL.

---

## Appendix F - Glossary
- **Actuator:** Spring Boot module exposing operational endpoints like health and metrics.
- **BCrypt:** Password hashing function incorporating a salt to protect against rainbow table attacks.
- **Gateway:** Entry point that routes external requests to internal services.
- **JWT (JSON Web Token):** Compact, URL-safe means of representing claims to be transferred between parties.
- **Microservice:** Autonomous, independently deployable service encapsulating a specific business capability.
- **RBAC:** Role-Based Access Control, authorization method that assigns permissions based on user roles.
- **RestTemplate:** Spring utility class for synchronous HTTP requests.
- **SPA (Single Page Application):** Web app that loads a single HTML page and updates content dynamically via JavaScript.

---

## Appendix G - References and Further Reading
1. Spring Boot Reference Documentation: https://docs.spring.io/spring-boot/docs/current/reference/html/
2. Spring Security Reference: https://docs.spring.io/spring-security/reference/index.html
3. JSON Web Tokens (JWT): https://jwt.io/introduction
4. PostgreSQL Documentation: https://www.postgresql.org/docs/
5. React Official Documentation: https://react.dev/
6. Vite Documentation: https://vitejs.dev/guide/
7. Twelve-Factor App Methodology: https://12factor.net/
8. Microservices Patterns by Chris Richardson (Book)
9. OWASP ASVS for Web Application Security: https://owasp.org/www-project-application-security-verification-standard/
