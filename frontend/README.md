# FileFlow — frontend

React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui client for the Spring Boot File Upload System in the parent folder.

## Run

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173  (backend must be on http://localhost:8080)
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ on http://localhost:5173
```

`.env` holds `VITE_API_BASE_URL=http://localhost:8080` (see `.env.example`). Open the app at **localhost**, not 127.0.0.1:
the backend's CORS list only allows `http://localhost:5173` / `:3000`, and the JSESSIONID cookie must stay same-site.

## Routes

| Route | Access | Backend call |
|---|---|---|
| `/login` | signed-out only | `POST /api/auth/login` |
| `/signup` | signed-out only | `POST /api/auth/signup` |
| `/verify-email?token=` | anyone | `GET /api/auth/verify?token=` |
| `/forgot-password` | anyone | `POST /api/auth/forgot-password` |
| `/reset-password?token=` | anyone | `POST /api/auth/reset-password` |
| `/dashboard`, `/files`, `/upload` | session required | `GET /api/files`, `POST /api/files/upload`, `GET /api/files/download/{id}` |

## How auth works

The backend uses `HttpSession`, not JWT. Every request goes through one Axios instance (`src/services/api.ts`)
with `withCredentials: true`. On load, `GET /api/files` doubles as the session check: 200 = signed in, 401 = signed out.
Any later 401 from a protected endpoint clears the UI session and sends the user to `/login`.
No passwords, tokens or session ids are stored in web storage. Only a display name is stored, because the backend
has no profile endpoint. "Remember me" also stores the username/email you typed so it can pre-fill the form.

## Structure

```
src/
  components/{auth,common,dashboard,files,layout,ui}   ui/ = shadcn/ui primitives
  context/      AuthContext (session state), FilesContext (shared file list)
  hooks/        useAuth, useFiles, useFileStats, useFileFilters, useDownload, usePageTitle
  pages/        one file per route
  services/     api.ts, authService.ts, fileService.ts (only place that calls the backend)
  types/ utils/
```
