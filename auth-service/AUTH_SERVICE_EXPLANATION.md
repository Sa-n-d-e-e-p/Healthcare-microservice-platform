# Auth Service - Explanation & Demonstration Guide

## Overview
The **Auth Service** is a Spring Boot microservice responsible for **authentication and authorization** in the healthcare microservices system. It handles user registration, login, JWT token generation, and role-based access control.

## Key Responsibilities

### 1. **User Management**
- Stores user accounts (email, password hash, role) in PostgreSQL database
- Supports three user roles: **ADMIN**, **DOCTOR**, and **PATIENT**
- Automatically creates an admin user on startup (if it doesn't exist)

### 2. **Authentication**
- User registration (patients can self-register)
- User login with email/password
- Password encryption using BCrypt
- JWT (JSON Web Token) generation for authenticated users

### 3. **Authorization**
- Role-based access control (RBAC)
- JWT token validation
- Protects admin endpoints (only ADMIN role can access)

## Architecture Components

### **1. User Entity (`User.java`)**
- Database model representing a user
- Fields: `id`, `email`, `passwordHash`, `role`, `createdAt`
- Stored in `users` table in PostgreSQL

### **2. AuthController (`AuthController.java`)**
Provides three REST API endpoints:

#### **POST `/api/auth/register`**
- Allows patients to self-register
- **Request Body**: `{ email, password, role }`
- **Validation**: Only "PATIENT" role allowed for self-registration
- **Response**: Returns user ID, email, and role
- **Status**: 201 Created (or 409 Conflict if email exists)

#### **POST `/api/auth/login`**
- Authenticates users with email and password
- **Request Body**: `{ email, password }`
- **Response**: `{ token: "JWT_TOKEN" }`
- **Status**: 200 OK (or 401 Unauthorized if invalid credentials)

#### **POST `/api/admin/users/doctors`** (Admin Only)
- Allows admin to create doctor accounts
- **Request Body**: `{ email, password }`
- **Response**: Returns created doctor's ID, email, and role
- **Status**: 201 Created (or 403 Forbidden if not admin, 409 if email exists)

### **3. JWT Service (`JwtService.java`)**
- Generates JWT tokens containing:
  - User email (as subject)
  - User role (as claim)
  - Issued at timestamp
  - Expiration time (120 minutes by default)
- Uses HMAC-SHA256 for signing tokens

### **4. Security Configuration (`SecurityConfig.java`)**
- Configures Spring Security:
  - Disables CSRF (stateless API)
  - Sets session management to STATELESS
  - Public endpoints: `/api/auth/**`, `/actuator/**`
  - Protected endpoints: `/api/admin/**` (requires ADMIN role)
  - Configures BCrypt password encoder

### **5. JWT Authentication Filter (`JwtAuthFilter.java`)**
- Intercepts all HTTP requests
- Extracts JWT token from `Authorization: Bearer <token>` header
- Validates token signature and expiration
- Extracts user email and role from token
- Sets Spring Security context for authorization checks

### **6. Admin Bootstrap (`AdminBootstrap.java`)**
- Runs on application startup
- Creates default admin user if it doesn't exist
- Admin credentials from `application.yml`:
  - Email: `admin@example.com` (or `ADMIN_EMAIL` env variable)
  - Password: `Admin@123` (or `ADMIN_PASSWORD` env variable)

## Configuration

### **application.yml**
- **Port**: 8081
- **Database**: PostgreSQL at `localhost:5432/healthcare`
- **JWT Secret**: Configurable secret key (minimum 256 bits)
- **JWT Expiration**: 120 minutes
- **Admin Credentials**: Configurable via environment variables

## Security Features

1. **Password Hashing**: BCrypt encryption (one-way hashing)
2. **JWT Tokens**: Stateless authentication with expiration
3. **Role-Based Access**: Different permissions for ADMIN, DOCTOR, PATIENT
4. **Input Validation**: Email format and required field validation
5. **Token Validation**: Signature verification and expiration checking

## How to Demonstrate

### **Prerequisites**
1. Ensure PostgreSQL is running (via docker-compose)
2. Start the auth-service (port 8081)
3. Have a REST client (Postman, curl, or use the frontend)

### **Demonstration Steps**

#### **1. Register a Patient**
```bash
POST http://localhost:8081/api/auth/register
Content-Type: application/json

{
  "email": "patient@example.com",
  "password": "Patient@123",
  "role": "PATIENT"
}
```
**Expected Response**: `{ "id": 1, "email": "patient@example.com", "role": "PATIENT" }`

**Try to register as DOCTOR** (should fail):
```bash
POST http://localhost:8081/api/auth/register
{
  "email": "doctor@example.com",
  "password": "Doctor@123",
  "role": "DOCTOR"
}
```
**Expected**: 403 Forbidden - "Self-register allowed only for PATIENT"

#### **2. Login as Patient**
```bash
POST http://localhost:8081/api/auth/login
Content-Type: application/json

{
  "email": "patient@example.com",
  "password": "Patient@123"
}
```
**Expected Response**: `{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }`

**Save the token** for next steps!

#### **3. Login as Admin**
```bash
POST http://localhost:8081/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "Admin@123"
}
```
**Expected Response**: `{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }`

**Save the admin token**!

#### **4. Create Doctor Account (Admin Only)**
```bash
POST http://localhost:8081/api/admin/users/doctors
Content-Type: application/json
Authorization: Bearer <ADMIN_TOKEN>

{
  "email": "doctor@example.com",
  "password": "Doctor@123"
}
```
**Expected Response**: `{ "id": 2, "email": "doctor@example.com", "role": "DOCTOR" }`

**Try without token** (should fail):
```bash
POST http://localhost:8081/api/admin/users/doctors
{
  "email": "doctor2@example.com",
  "password": "Doctor@123"
}
```
**Expected**: 401 Unauthorized

**Try with patient token** (should fail):
```bash
POST http://localhost:8081/api/admin/users/doctors
Authorization: Bearer <PATIENT_TOKEN>
{
  "email": "doctor3@example.com",
  "password": "Doctor@123"
}
```
**Expected**: 403 Forbidden (patient doesn't have ADMIN role)

#### **5. Verify JWT Token**
You can decode the JWT token at https://jwt.io to show:
- **Subject**: User's email
- **Role**: User's role (ADMIN, DOCTOR, or PATIENT)
- **Expiration**: Token expiry time

#### **6. Test Invalid Login**
```bash
POST http://localhost:8081/api/auth/login
{
  "email": "wrong@example.com",
  "password": "WrongPassword"
}
```
**Expected**: 401 Unauthorized - "Invalid"

### **Using the Frontend**
1. Start the frontend application
2. Navigate to Register page → Register as a patient
3. Navigate to Login page → Login with credentials
4. The frontend will store the JWT token and use it for authenticated requests
5. If logged in as admin, you can create doctor accounts

### **Key Points to Highlight**

1. **Security**: 
   - Passwords are never stored in plain text (BCrypt hashing)
   - JWT tokens expire after 120 minutes
   - Role-based access control prevents unauthorized actions

2. **Microservice Architecture**:
   - Auth service is independent (port 8081)
   - Other services validate JWT tokens from this service
   - Stateless authentication (no server-side sessions)

3. **User Roles**:
   - **ADMIN**: Can create doctor accounts
   - **DOCTOR**: Created by admin (cannot self-register)
   - **PATIENT**: Can self-register

4. **Database**:
   - All users stored in PostgreSQL
   - Admin user auto-created on startup
   - Email uniqueness enforced

## Technical Stack
- **Framework**: Spring Boot 3.3.2
- **Security**: Spring Security + JWT (jjwt library)
- **Database**: PostgreSQL with JPA/Hibernate
- **Password Encoding**: BCrypt
- **Java Version**: 17

## Integration with Other Services
- The auth-service generates JWT tokens
- Other microservices (appointment-service, profile-service) validate these tokens
- Gateway service routes requests and may validate tokens
- Frontend stores tokens and sends them in Authorization headers

