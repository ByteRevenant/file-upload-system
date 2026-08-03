# File Upload System (Spring Boot + JDBC/MySQL + Java Mail)

## 1. Setup

**MySQL**
```sql
CREATE DATABASE fileupload_db;
```
Tables are auto-created on startup from `schema.sql` — you don't need to run any SQL yourself beyond creating the database.

**Gmail (or any SMTP)**
Gmail no longer accepts your normal password for SMTP. You need an **App Password**:
1. Enable 2-Step Verification on the Google account.
2. Go to Google Account → Security → App Passwords → generate one for "Mail".
3. Use that 16-character password in `application.properties`, not your login password.

**Edit `src/main/resources/application.properties`**
Set `spring.datasource.username/password` and `spring.mail.username/password`.

## 2. Run
```bash
mvn spring-boot:run
```
App starts on `http://localhost:8080`. An `uploads/` folder is created next to where you run the app.

## 3. Test with curl

**Signup**
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"tanmaya","email":"you@example.com","password":"secret123"}'
```
Check your inbox, click the verification link (or copy the `token` param and hit
`GET /api/auth/verify?token=...` directly).

**Login** (session cookie is saved to `cookies.txt`)
```bash
curl -c cookies.txt -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"tanmaya","password":"secret123"}'
```

**Upload a file** (reuses the session cookie)
```bash
curl -b cookies.txt -X POST http://localhost:8080/api/files/upload \
  -F "file=@/path/to/some/file.pdf"
```

**List your files**
```bash
curl -b cookies.txt http://localhost:8080/api/files
```

**Download a file**
```bash
curl -b cookies.txt http://localhost:8080/api/files/download/1 -o downloaded.pdf
```
