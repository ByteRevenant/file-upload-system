# PROJECT_STRUCTURE

Developer-oriented map of the `file-upload-system` codebase. Everything here is derived from the source at the time of writing; class/method names are exact.

---

## 1. High-Level Overview

A backend-only REST service (no UI) that provides:

- User signup with email verification (token link sent via SMTP)
- Session-based login/logout, plus forgot/reset password via emailed token
- Per-user file upload to the local filesystem, with metadata in MySQL
- Owner-only file listing and download
- CORS set up for a separate browser frontend (React dev servers)

| Concern | Choice | Where |
|---|---|---|
| Framework | Spring Boot **3.3.2**, Java **17** | `pom.xml` (parent `spring-boot-starter-parent`) |
| Persistence | Raw SQL via `JdbcTemplate` (no JPA/Hibernate) | `repository/*` |
| Database | MySQL (`mysql-connector-j`, runtime scope) | `schema.sql`, `application.properties.example` |
| Auth | `HttpSession` + BCrypt (`spring-security-crypto` only) | `AuthController`, `UserService` |
| Email | `JavaMailSender` / `SimpleMailMessage` over Gmail SMTP | `EmailService` |
| Validation | Jakarta Bean Validation (`@Valid` on DTOs) | `dto/*` |
| Build | Maven + `spring-boot-maven-plugin` | `pom.xml` |

Base package: `com.fileupload`.

---

## 2. Directory & File Tree

```text
file-upload-system/
├── pom.xml                                  Maven build: Boot 3.3.2 parent, Java 17, dependencies
├── .gitignore                               Ignores target/, uploads/, IDE files, and src/main/resources/application.properties (secrets)
├── README.md                                Project pitch, feature list, tech stack, rationale for no JPA / no Spring Security
├── SETUP.md                                 Local setup (MySQL, Gmail App Password), run command, curl walkthrough
├── API_REFERENCE.md                         Endpoint contracts for frontend integration
├── PROJECT_STRUCTURE.md                     This file
└── src/
    └── main/
        ├── java/com/fileupload/
        │   ├── FileUploadApplication.java   @SpringBootApplication entry point; CommandLineRunner creating the upload root dir
        │   ├── config/
        │   │   └── WebConfig.java           CORS rules for /api/** (WebMvcConfigurer)
        │   ├── controller/
        │   │   ├── AuthController.java      /api/auth/* — signup, verify, login, forgot/reset password, logout
        │   │   └── FileController.java      /api/files/* — upload, list, download; owns the requireLogin() session check
        │   ├── dto/                         Request/response payloads (plain POJOs, no Lombok)
        │   │   ├── ApiResponse.java         Standard {success, message} envelope
        │   │   ├── SignupRequest.java       username (3–50), email, password (min 6)
        │   │   ├── LoginRequest.java        usernameOrEmail, password
        │   │   ├── ForgotPasswordRequest.java  email
        │   │   └── ResetPasswordRequest.java   token, newPassword (min 6)
        │   ├── exception/
        │   │   ├── ApiException.java        RuntimeException carrying an HttpStatus
        │   │   └── GlobalExceptionHandler.java  @RestControllerAdvice mapping exceptions to ApiResponse JSON
        │   ├── model/                       Row-shaped domain objects (not JPA entities)
        │   │   ├── User.java                Mirrors `users` table
        │   │   └── FileRecord.java          Mirrors `files` table
        │   ├── repository/                  JdbcTemplate DAOs holding all SQL
        │   │   ├── UserRepository.java      CRUD + token lookups on `users`
        │   │   └── FileRepository.java      Insert / find on `files`
        │   └── service/
        │       ├── UserService.java         Signup, verify, login, forgotPassword, resetPassword business logic
        │       ├── EmailService.java        Builds and sends verification and reset emails
        │       └── FileStorageService.java  Writes files to disk, persists metadata, enforces ownership
        └── resources/
            ├── application.properties.example  Template config (copy to application.properties)
            └── schema.sql                   `users` and `files` DDL, run on every startup
```

**`src/test/` does not exist.** `spring-boot-starter-test` is declared in `pom.xml`, but there are no tests in the repo (README's structure diagram lists `test/`, but nothing is committed there). There is also no committed `application.properties` (it is gitignored).

---

## 3. Architecture & Request Flow

```text
Browser / curl
   │  HTTP + JSESSIONID cookie
   ▼
Embedded Tomcat → DispatcherServlet
   │  (CORS check from WebConfig for /api/**)
   ▼
Controller      @Valid DTO binding; reads/writes HttpSession; builds ResponseEntity
   ▼
Service         Business rules, BCrypt, token generation, ownership checks, email, disk I/O
   ▼
Repository      JdbcTemplate + hand-written SQL + RowMapper
   ▼
MySQL (users, files)          Local filesystem (uploads/<userId>/...)
```

Error path: any layer throws `ApiException(HttpStatus, message)` → `GlobalExceptionHandler.handleApiException` → `ResponseEntity<ApiResponse>` with `{success:false, message}`. Bean-validation failures go to `handleValidation` (400, `field: message` joined by `, `); oversize uploads to `handleMaxSize` (413); anything else to `handleGeneric` (500).

**Layer rules as implemented**

- Controllers hold no business logic except session handling: `AuthController.login` writes `userId` and `username` to the session; `FileController.requireLogin` reads `userId`.
- Only repositories touch SQL; only `FileStorageService` touches the upload directory (plus `FileController.download`, which opens the stored path to stream it).
- Constructor injection throughout; `UserService` instantiates its own `BCryptPasswordEncoder` (no bean).

**Why no JPA/Hibernate and no Spring Security filter chain** (from `README.md` and the `pom.xml` comment): the project is a learning exercise — write SQL directly and implement session auth from first principles. Concretely this means:

- Mapping is hand-written (`USER_ROW_MAPPER`, `FILE_ROW_MAPPER`); schema is plain `schema.sql`, not generated.
- Only `spring-security-crypto` is on the classpath (for `BCryptPasswordEncoder`). Because the full `spring-boot-starter-security` is absent, there is no filter chain, no CSRF protection, and no automatic route protection. **Every protected endpoint must call `requireLogin` itself** — see Gotchas.

---

## 4. Core Module Breakdown

### 4.1 Signup, validation, email verification

| Step | Code |
|---|---|
| Endpoint | `AuthController.signup` — `POST /api/auth/signup` |
| Input validation | `SignupRequest`: `@NotBlank`, `@Size(3–50)` username, `@Email`, `@Size(min=6)` password; triggered by `@Valid` |
| Duplicate checks | `UserService.signup` → `UserRepository.existsByEmail` / `existsByUsername` → `409 CONFLICT` |
| Hashing + token | `passwordEncoder.encode(...)`; `enabled=false`; `verificationToken = UUID.randomUUID()` |
| Persist | `UserRepository.save` (`INSERT ... RETURN_GENERATED_KEYS`) |
| Email | `EmailService.sendVerificationEmail` → link `{app.base-url}/api/auth/verify?token=...` via `JavaMailSender` |
| Verify | `AuthController.verify` (`GET /api/auth/verify`) → `UserService.verify` → `findByVerificationToken` → `UserRepository.enableUser` (sets `enabled=TRUE`, nulls the token) |

Mail sending happens synchronously after the insert and is not wrapped in a try/catch (the in-code comment accepts this for a mini project): if SMTP fails, the user row already exists, and the request fails with the generic 500 handler.

### 4.2 Login, BCrypt, forgot/reset password

**Login** — `AuthController.login` → `UserService.login`:
1. `UserRepository.findByUsernameOrEmail` (single `username = ? OR email = ?` query); not found → `401 Invalid credentials`.
2. `passwordEncoder.matches` fails → same `401` (no user enumeration).
3. `!user.isEnabled()` → `403 Please verify your email...` (checked *after* the password, so only the correct password reveals verification status).
4. Controller stores `userId` (`Long`) and `username` in `HttpSession`. Logout is `session.invalidate()`.

**Forgot password** — `AuthController.forgotPassword` → `UserService.forgotPassword`:
- Looks up by email; if absent, does nothing and the controller still returns the identical 200 message (anti-enumeration; also documented in `API_REFERENCE.md`).
- If present: `UUID` token, expiry `LocalDateTime.now().plusMinutes(30)`, `UserRepository.setResetToken`, then `EmailService.sendPasswordResetEmail`.

**Reset password** — `AuthController.resetPassword` → `UserService.resetPassword`:
- Trims the token, `UserRepository.findByResetToken`, rejects if missing/`null` expiry/expired (all `400`), else `passwordEncoder.encode` and `UserRepository.updatePasswordAndClearResetToken` (also nulls token + expiry, making it single-use).

### 4.3 File upload, storage layout, metadata, owner-only download

**Storage layout** (root = `app.upload.dir`, default `uploads`, relative to the process working directory):

```text
uploads/
└── <userId>/
    └── <random-UUID>_<cleaned original filename>
```

**Upload** — `FileController.upload` (`POST /api/files/upload`, multipart field `file`):
1. `requireLogin(session)` → userId or `401`.
2. `FileStorageService.store`: rejects null/empty (`400`); `Files.createDirectories(uploads/<userId>)`; `StringUtils.cleanPath` on the client filename; prefixes `UUID.randomUUID() + "_"`; `Files.copy(..., REPLACE_EXISTING)`.
3. Builds a `FileRecord` (`filePath = targetPath.toString()`), persisted by `FileRepository.save`; the entity (with generated `id`) is returned as the 201 body.

**List** — `FileController.listFiles` → `FileStorageService.listFiles` → `FileRepository.findByUserId` (`ORDER BY uploaded_at DESC`).

**Owner-only download** — `FileController.download` (`GET /api/files/download/{id}`):
1. `requireLogin`.
2. `FileStorageService.getFileForOwner(id, userId)`: `findById` → `404 File not found`; `record.getUserId() != userId` → `403`. This is the authorization check.
3. Controller opens `Paths.get(record.getFilePath())` as a `UrlResource`; missing on disk → `404 File is missing from disk`; else streams with `Content-Disposition: attachment; filename="<originalFilename>"`.

The client never supplies a path — only a numeric id — so path traversal is avoided at download time; the DB-stored path is trusted.

### 4.4 CORS and sessions for a separate frontend

- `WebConfig.addCorsMappings`: mapping `/api/**`, origins `http://localhost:3000` and `http://localhost:5173`, methods `GET, POST, PUT, DELETE, OPTIONS`, headers `*`, **`allowCredentials(true)`** (required so the `JSESSIONID` cookie crosses origins).
- Session is the container's standard `HttpSession` (Tomcat default `JSESSIONID`, in-memory, default timeout). No `server.servlet.session.*` or cookie settings are configured.
- The frontend must send credentials on every call (`fetch(..., {credentials:'include'})` / axios `withCredentials`), as stated at the top of `API_REFERENCE.md`.

---

## 5. Database & Configuration

### 5.1 Schema (`src/main/resources/schema.sql`, all `CREATE TABLE IF NOT EXISTS`)

**`users`**

| Column | Type | Notes |
|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | PK |
| `username` | `VARCHAR(50) NOT NULL` | `UNIQUE` |
| `email` | `VARCHAR(100) NOT NULL` | `UNIQUE` |
| `password` | `VARCHAR(255) NOT NULL` | BCrypt hash |
| `enabled` | `BOOLEAN NOT NULL DEFAULT FALSE` | set TRUE on verify |
| `verification_token` | `VARCHAR(255)` | cleared on verify |
| `reset_token` | `VARCHAR(255)` | cleared on successful reset |
| `reset_token_expiry` | `TIMESTAMP NULL` | now + 30 min |
| `created_at` | `TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | |

**`files`**

| Column | Type | Notes |
|---|---|---|
| `id` | `BIGINT AUTO_INCREMENT` | PK |
| `user_id` | `BIGINT NOT NULL` | FK `fk_files_user` → `users(id)` |
| `original_filename` | `VARCHAR(255) NOT NULL` | |
| `stored_filename` | `VARCHAR(255) NOT NULL` | `<uuid>_<original>` |
| `file_path` | `VARCHAR(500) NOT NULL` | full path as written to disk |
| `file_size` | `BIGINT` | |
| `uploaded_at` | `TIMESTAMP DEFAULT CURRENT_TIMESTAMP` | |

SQL used by the repositories matches this schema: inserts in `UserRepository.save` / `FileRepository.save`, lookups by `email`, `id`, `username`, `username OR email`, `verification_token`, `reset_token`, and `COUNT(*)` existence checks.

### 5.2 `application.properties.example`

| Property | Purpose |
|---|---|
| `server.port=8080` | HTTP port |
| `spring.datasource.url/username/password/driver-class-name` | MySQL `fileupload_db` on localhost:3306, `useSSL=false&serverTimezone=Asia/Kolkata` |
| `spring.sql.init.mode=always` + `spring.sql.init.schema-locations=classpath:schema.sql` | Runs `schema.sql` on every startup |
| `spring.mail.host/port/username/password` + `smtp.auth`, `starttls.enable` | Gmail SMTP (587/STARTTLS); needs an App Password |
| `app.upload.dir=uploads` | Upload root (read by `FileUploadApplication` and `FileStorageService`) |
| `app.base-url=http://localhost:8080` | Prefix for emailed links (read by `EmailService`) |
| `spring.servlet.multipart.max-file-size` / `max-request-size` = `50MB` | Upload limits (violations → `handleMaxSize`) |

`EmailService` also reads `spring.mail.username` as the `From` address.

### 5.3 `pom.xml` dependencies

| Dependency | Used for |
|---|---|
| `spring-boot-starter-web` | MVC, REST controllers, embedded Tomcat, Jackson, sessions |
| `spring-boot-starter-jdbc` | `JdbcTemplate`, HikariCP, `spring.sql.init` |
| `spring-boot-starter-mail` | `JavaMailSender` |
| `spring-boot-starter-validation` | `jakarta.validation` annotations on DTOs |
| `mysql-connector-j` (runtime) | MySQL driver |
| `spring-security-crypto` | `BCryptPasswordEncoder` only (version managed by the Boot parent) |
| `spring-boot-starter-test` (test) | Declared; unused (no tests) |

---

## 6. API Endpoints Summary

Auth column reflects what the code enforces, not what is conventional.

| Method | Endpoint | Auth | Handler | Success |
|---|---|---|---|---|
| POST | `/api/auth/signup` | None | `AuthController.signup` | 201 |
| GET | `/api/auth/verify?token=` | None (token) | `AuthController.verify` | 200 |
| POST | `/api/auth/login` | None | `AuthController.login` | 200 + session cookie |
| POST | `/api/auth/forgot-password` | None | `AuthController.forgotPassword` | 200 (always) |
| POST | `/api/auth/reset-password` | None (token) | `AuthController.resetPassword` | 200 |
| POST | `/api/auth/logout` | None (invalidates session if any) | `AuthController.logout` | 200 |
| POST | `/api/files/upload` | Session (`requireLogin`) | `FileController.upload` | 201 (`FileRecord`) |
| GET | `/api/files` | Session | `FileController.listFiles` | 200 (`List<FileRecord>`) |
| GET | `/api/files/download/{id}` | Session + file owner | `FileController.download` | 200 (stream) |

**Cross-check against `API_REFERENCE.md`:** all 9 endpoints in code are documented and vice versa. Differences worth knowing:

- `API_REFERENCE.md` says reset errors are "invalid, already used, or expired"; the code returns distinguishable messages (`TOKEN_NOT_FOUND: ...`, `TOKEN_EXPIRY_NULL: ...`, `TOKEN_EXPIRED: expiry=... now=...`) — all `400`.
- `API_REFERENCE.md` documents no error for an invalid verify token; code returns `400 Invalid or expired verification token` (there is no actual expiry on verification tokens).
- The documented upload response shows no `uploadedAt`; the JSON does include the field, but it is `null` (see Gotchas).
- Documented 401/403/404/409/400 codes match `ApiException` usage; additionally 413 (oversize) and 500 (generic) exist.

---

## 7. Onboarding Tips / Gotchas

**Setup (see `SETUP.md`)**
- `application.properties` is gitignored and **not in the repo**. `SETUP.md` says "Edit `src/main/resources/application.properties`" but never says to create it: copy `application.properties.example` to that name first.
- You must create the database yourself (`CREATE DATABASE fileupload_db;`); only tables are auto-created.
- Gmail requires a 16-char App Password (2-Step Verification on). Signup will 500 on SMTP failure, *after* the user row is inserted — re-signing up with the same email then returns `409`.
- Run with `mvn spring-boot:run`; Java 17 required.

**Paths and environment**
- `app.upload.dir=uploads` is relative to the **working directory**, so the storage location changes depending on where you launch. `files.file_path` stores whatever path was built at upload time (relative if the dir is relative); moving the app or changing the dir breaks existing downloads with "File is missing from disk".
- Timezone: JDBC URL says `serverTimezone=Asia/Kolkata`, while expiry is computed with `LocalDateTime.now()` (JVM default zone). If the JVM zone differs, reset-token expiry comparisons can be skewed. This is the likely reason the debug logging below exists.
- CORS origins are hardcoded in `WebConfig` (`localhost:3000`, `localhost:5173`); other origins need a code change.
- Cross-site cookie behavior depends on browser SameSite defaults; no cookie attributes are configured. `localhost` ports on different origins are same-site, so the dev setup works; a differently-hosted frontend would need extra cookie config.

**Bugs / inconsistencies visible in the code**
- **Reset link is broken:** `EmailService.sendPasswordResetEmail` builds `/api/auth/reset-pasword?token=...` (typo, "pasword") and the only reset endpoint is `POST /api/auth/reset-password`. Clicking the emailed link does nothing useful; a frontend must read the token from the email and POST it.
- **Debug logging leaks secrets:** `UserService.forgotPassword` / `resetPassword` `System.out.println` the reset token, expiry, and email, including a "read back" DB query. Remove before any real deployment.
- `GlobalExceptionHandler.handleGeneric` returns `ex.getMessage()` to the client.
- `FILE_ROW_MAPPER` does not map `uploaded_at` and `USER_ROW_MAPPER` does not map `created_at`, so `FileRecord.uploadedAt` / `User.createdAt` are always `null` after a read.
- `FileController.download` puts `originalFilename` into `Content-Disposition` unescaped/unencoded (non-ASCII or quote characters can misbehave).
- Tokens (verification, reset) are stored in plaintext; verification tokens never expire.
- If `FileRepository.save` fails after `Files.copy`, the file stays on disk as an orphan (no cleanup).
- No file delete endpoint; no per-user quota.

**Security model caveats**
- No Spring Security filter chain: new endpoints are **public by default**. Copy the `requireLogin` pattern (currently a private method inside `FileController`, not shared with other controllers) or extract it into a shared helper/interceptor.
- No CSRF protection; state-changing `GET /api/auth/verify` is by design (email link).
- Session `userId` is cast with `(Long) userId`; keep storing a `Long` there.
- Login does not call `session.changeSessionId()`, so session fixation protection relies on container defaults.

**Testing**
- No tests exist. To add integration tests you will need a MySQL instance (or a swapped datasource) and a mocked `JavaMailSender`.
