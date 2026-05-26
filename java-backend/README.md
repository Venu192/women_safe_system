# SafeGuard — Java Spring Boot Backend

Women Safety & Emergency Response REST API built with Spring Boot 3, Spring Security, JWT, and PostgreSQL.

## Tech Stack

- Java 17
- Spring Boot 3.2
- Spring Security + JWT
- Spring Data JPA + Hibernate
- PostgreSQL
- Lombok
- Twilio (WhatsApp SOS alerts)
- Maven

## Prerequisites

- Java 17+
- Maven 3.8+
- PostgreSQL 14+

## Setup

### 1. Create Database

```sql
CREATE DATABASE safeguard;
```

### 2. Configure application.properties

Edit `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/safeguard
spring.datasource.username=postgres
spring.datasource.password=yourpassword
jwt.secret=your-256-bit-secret-key-here-must-be-long-enough!!
```

### 3. Run the application

```bash
./mvnw spring-boot:run
```

API starts at: `http://localhost:8080/api`

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/healthz` | No | Health check |
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| PATCH | `/api/users/profile` | Yes | Update profile |
| GET | `/api/users` | Admin | List all users |
| DELETE | `/api/users/{id}` | Admin | Delete user |
| GET | `/api/contacts` | Yes | List contacts |
| POST | `/api/contacts` | Yes | Add contact |
| PATCH | `/api/contacts/{id}` | Yes | Update contact |
| DELETE | `/api/contacts/{id}` | Yes | Delete contact |
| GET | `/api/alerts` | Yes | List alerts |
| POST | `/api/alerts` | Yes | Trigger SOS |
| PATCH | `/api/alerts/{id}/resolve` | Yes | Resolve alert |
| GET | `/api/reports` | Yes | List reports |
| POST | `/api/reports` | Yes | Create report |
| PATCH | `/api/reports/{id}/verify` | Admin | Verify/reject report |
| POST | `/api/locations` | Yes | Update location |
| GET | `/api/locations/current` | Yes | Get location |
| GET | `/api/dashboard/summary` | Yes | Dashboard stats |
| GET | `/api/dashboard/admin-stats` | Admin | Admin stats |

## WhatsApp SOS Alerts (Twilio)

Set these environment variables to enable automatic WhatsApp alerts:

```bash
export TWILIO_ACCOUNT_SID=your_account_sid
export TWILIO_AUTH_TOKEN=your_auth_token
export TWILIO_WHATSAPP_FROM=+14155238886
```

## Demo Accounts (seed manually)

```sql
-- Password: admin123 (bcrypt hashed)
INSERT INTO users (name, email, password_hash, phone, role)
VALUES ('Admin', 'admin@safeguard.app', '$2a$10$...', '+1800000000', 'admin');
```
