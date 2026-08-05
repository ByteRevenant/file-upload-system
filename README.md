# File Upload System

A backend service for user signup with email verification, session-based login, and file uploads — built with **Spring Boot**, **raw JDBC (no ORM)**, and the **Java Mail API**.

---

## Features

- User signup with email and username validation
- Duplicate email/username checks
- Email verification using Gmail SMTP
- Session-based login with `HttpSession`
- Password hashing using BCrypt
- File upload to the local filesystem
- User-specific file storage
- File metadata stored in MySQL
- Secure file download (owner only)
- CORS configured for a separate React frontend

---

## Tech Stack

| Layer | Technology |
|--------|------------|
| Framework | Spring Boot 3 |
| Database Access | JDBC (`JdbcTemplate`) |
| Database | MySQL |
| Authentication | `HttpSession` + BCrypt (`spring-security-crypto`) |
| Email | JavaMailSender (Gmail SMTP) |
| Build Tool | Maven |

---

## Why These Choices

This project was intentionally built **without Hibernate/JPA** and **without the full Spring Security filter chain**.

The goal was to:
- Write SQL directly using JDBC.
- Understand session-based authentication from first principles.
- Learn how authentication, authorization, and persistence work without relying on heavy abstractions.

---

## Getting Started

See **SETUP.md** for complete local setup instructions, including:

- MySQL configuration
- Gmail App Password setup
- Environment configuration
- Running the application
- Example `curl` commands

---

## API Reference

See **API_REFERENCE.md** for:

- Available endpoints
- Request/response formats
- Status codes
- Error responses
- Frontend integration details

---

## Project Structure

```text
src/
├── main/
│   ├── java/
│   └── resources/
├── test/
pom.xml
README.md
SETUP.md
API_REFERENCE.md
```

---

## License

This project is intended for personal learning and educational purposes.
