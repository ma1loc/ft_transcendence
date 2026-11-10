# Google sign-in + avatars (backend contract)

## Google (ASP.NET Core Identity)
- `GET /api/account/google/login`: open with a **browser redirect** (not a JSON fetch).
- Google sends the browser to `/signin-google`, managed by ASP.NET Core middleware.
- Middleware finishes at `GET /api/account/google/callback`.
- The backend signs in with its **own Identity application cookie**, then redirects to `FRONTEND_AUTH_CALLBACK_URL` (default `http://localhost:4200/auth/callback`) with `?status=success` or `?error=<code>`.
- Angular should call `GET /api/account/user-info` with `withCredentials: true` after successful sign-in.
- Supported error codes: `google_failed`, `google_email_not_verified`, `account_exists`, `account_creation_failed`, `sign_in_not_allowed`.
- An existing password account is **not** automatically linked to Google on matching email, to avoid account takeover. Show a normal password sign-in message for `account_exists`. A separate, explicit account-link feature is needed if required.

Register a **Web application** OAuth client in Google Cloud. For local testing register this redirect URI:
`http://localhost:5215/signin-google`
(or the real **HTTPS** API origin `https://your-domain/signin-google` in production).
The `/api/account/google/callback` route is **not** a Google redirect URI; it is the application-side continuation.

Set these only in local, untracked `.env` or your secret manager:
```
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
FRONTEND_AUTH_CALLBACK_URL=http://localhost:4200/auth/callback
```
Docker Compose forwards them into `Authentication:Google:ClientId`, `Authentication:Google:ClientSecret`, and `Frontend:AuthCallbackUrl`. If credentials aren't configured, `/api/account/google/login` returns HTTP 503 while password sign-in remains available.

**Important:** keep the browser on the same hostname for login and follow-up requests (use `localhost` consistently; don't switch to `127.0.0.1`). Angular should send requests with credentials. In production use HTTPS, valid reverse proxy forwarding, and share/protect Data Protection keys across container restarts; otherwise authentication cookies can fail after restarts.

## Avatar
- `POST /api/avatar` — authenticated `multipart/form-data`, key `file`. JPEG, PNG or WebP only, maximum **2 MiB**. Responds with `{ "avatarUrl": "/api/avatar/{user-id}?v={timestamp}" }`.
- `GET /api/avatar/{user-id}` — public image download, returns 404 when no avatar exists. The user ID is available from `GET /api/account/user-info`.
- Invalid or unauthenticated POST returns HTTP 400 or 401.
- Images are saved outside the web root in `/app/data/avatars` and the `avatar-data` Docker volume keeps uploads across container recreation. No EF migration required. Never use user-supplied filenames for storage.
- This is a development MVP using a file signature check; production should add image decoding/re-encoding, malware scanning policy, and an upload rate limit.

Sample:
```bash
curl -b /tmp/cart-quest-cookies.txt -F "file=@/path/to/avatar.png" \
  http://localhost:5215/api/avatar
```

## Quick checks
```bash
dotnet build backend/Ecommerce.slnx
docker compose build api
# For this project's isolated learning DB:
docker compose run --rm --no-deps -e DB_NAME=EcommerceCartDev -p 5215:8080 api
```
Use a browser (not curl) to test the Google redirect and cookie flow.
