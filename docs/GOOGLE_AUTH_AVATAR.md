# Google OAuth + avatar API

## Frontend endpoints
- `GET /api/account/google/login` — start Google sign-in with a full browser navigation (not an Angular HTTP request).
- Google redirects to `/signin-google` (handled by ASP.NET Core authentication middleware).
- Backend then handles `GET /api/account/google/callback`, signs in with its own Identity cookie, and redirects to the Angular callback `/auth/callback?status=success` or `?error=...`.
- Angular calls `GET /api/account/user-info` using `withCredentials: true` after sign-in.
- Existing password accounts are **not auto-linked** when their email matches Google; the callback returns `?error=account_exists`. Other possible errors: `google_failed`, `google_email_not_verified`, `account_creation_failed`, `sign_in_not_allowed`.

## Google Cloud configuration
1. Set up a Google Cloud OAuth consent screen and **Web application** OAuth client.
2. Add `https://localhost:8443/signin-google` as an authorized redirect URI when using the standard Docker Compose stack behind Nginx (`HTTPS_PORT=8443`). For the standalone API example below, also authorize `http://localhost:5215/signin-google`. In production use the actual public HTTPS origin and `/signin-google` path. This is **not** `/api/account/google/callback`.
3. In your local, untracked `.env`, set:
```dotenv
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
FRONTEND_AUTH_CALLBACK_URL=https://localhost:8443/auth/callback
```
4. Rebuild/run the API. The Compose file passes these as `Authentication__Google__ClientId`, `Authentication__Google__ClientSecret` and `Frontend__AuthCallbackUrl`. The standard stack serves Angular on `https://localhost:8443`; if using the separate Angular dev server, override `FRONTEND_AUTH_CALLBACK_URL=http://localhost:4200/auth/callback` in your untracked `.env`. Without Google credentials, the login route returns 503 and existing email/password login still works.
5. In the standard stack, begin sign-in at `https://localhost:8443/api/account/google/login`. Nginx proxies `/api/` and `/signin-google` to ASP.NET Core, preserving the external host and port. Angular still needs an `/auth/callback` route to handle the success/error query string.

Keep hostnames consistent: `localhost` across the browser, callback, and Angular. Configure HTTPS, persistent ASP.NET Core Data Protection keys, and secure secrets handling for production. Do not commit Google credentials.

## Avatar
- `POST /api/avatar` — **authenticated**, multipart form data using field name `file`. Limit **2 MiB**, accept JPEG/PNG/WebP by file signature.
- `GET /api/avatar/{userId}` — public image retrieval; HTTP 404 if the user has no upload. `userId` is the `id` returned by `GET /api/account/user-info`.
- Response on upload: `{"avatarUrl":"/api/avatar/<user-guid>?v=<timestamp>"}`.
- Stored at `/app/data/avatars` in the Docker `avatar-data` named volume, preserved across container recreation; no EF migration needed.
- Production note: signature validation is only a lightweight MIME check. Image decoding/re-encoding, content scanning, and more restrictive upload throttling should be evaluated before deployment.

## Local verification
```bash
dotnet build backend/Ecommerce.slnx
docker compose build api
docker compose run --rm --no-deps -e DB_NAME=EcommerceCartDev -p 5215:8080 api
# Test Google in a browser:
# http://localhost:5215/api/account/google/login
# Test upload with a fresh cookie:
curl -i -b /tmp/avatar-cookies.txt -F "file=@/path/to/avatar.png" http://localhost:5215/api/avatar
```
