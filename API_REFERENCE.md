# API Reference (for frontend integration)

Base URL: `http://localhost:8080`

All requests/responses are JSON except upload (multipart/form-data).
Login uses a session cookie — your frontend `fetch`/`axios` calls MUST include credentials, e.g.:

```js
fetch(url, { ...options, credentials: 'include' })
```
or with axios: `axios.defaults.withCredentials = true;`

Without this, the browser won't send/receive the session cookie and every request after login will look "logged out."

---

## POST /api/auth/signup
Body:
```json
{ "username": "string", "email": "string", "password": "string (min 6 chars)" }
```
Response 201:
```json
{ "success": true, "message": "Signup successful. Check your email to verify your account." }
```
Errors: 409 if email/username taken, 400 if validation fails.

## GET /api/auth/verify?token=xxxx
Called when the user clicks the link in their email. Response 200:
```json
{ "success": true, "message": "Email verified. You can now log in." }
```

## POST /api/auth/login
Body:
```json
{ "usernameOrEmail": "string", "password": "string" }
```
Response 200:
```json
{ "success": true, "message": "Login successful" }
```
Sets a session cookie automatically. Errors: 401 wrong credentials, 403 not verified yet.

## POST /api/auth/logout
No body. Response 200: `{ "success": true, "message": "Logged out" }`

## POST /api/files/upload
Requires an active session (must be logged in).
Body: `multipart/form-data` with a field named `file`.
Response 201:
```json
{
  "id": 1,
  "userId": 1,
  "originalFilename": "resume.pdf",
  "storedFilename": "uuid_resume.pdf",
  "filePath": "uploads/1/uuid_resume.pdf",
  "fileSize": 114122
}
```

## POST /api/auth/forgot-password
Body:
```json
{ "email": "string" }
```
Response 200 (always the same, whether or not the email exists — this is intentional so the endpoint can't be used to check which emails are registered):
```json
{ "success": true, "message": "If that email is registered, a reset link has been sent." }
```
If the email exists, a reset token (valid 30 minutes) is emailed to it.

## POST /api/auth/reset-password
Body:
```json
{ "token": "string (from the email)", "newPassword": "string (min 6 chars)" }
```
Response 200:
```json
{ "success": true, "message": "Password reset successful. You can now log in." }
```
Errors: 400 if the token is invalid, already used, or expired (>30 min old).

## GET /api/files
Requires an active session. Returns a list of the logged-in user's uploaded files (same shape as above).

## GET /api/files/download/{id}
Requires an active session and ownership of the file. Streams the file back with a `Content-Disposition: attachment` header.

---

## Common error shape
```json
{ "success": false, "message": "human readable reason" }
```
401 = not logged in, 403 = forbidden/not verified, 404 = not found, 409 = conflict (duplicate), 400 = validation.
