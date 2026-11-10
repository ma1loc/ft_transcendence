# Google OAuth sign-in (backend)

This change implements Google sign-in in ASP.NET Core Identity. It does not implement avatars, file uploads, Docker, Nginx, or frontend routing.

## API flow

1. Navigate the browser to `GET /api/account/google/login` (not via an AJAX request).
2. ASP.NET Core challenges Google and receives Google's response at `/signin-google` (handled by authentication middleware).
3. The middleware redirects to `GET /api/account/google/callback`, which signs in the Identity user and redirects to the configured Angular callback with `?status=success` or `?error=...`.
4. The frontend calls `GET /api/account/user-info` with credentials to retrieve the signed-in user.

Existing password accounts are **not automatically linked** by email. If an unlinked account already has that email, the callback returns `?error=account_exists`. Other errors include `google_failed`, `google_email_not_verified`, `account_creation_failed`, and `sign_in_not_allowed`.

## Required configuration (owned by deployment / DevOps)

- Create a Google OAuth **Web application** client in Google Cloud and configure the OAuth consent screen.
- Register the **public backend callback** URI `<backend-origin>/signin-google` under Google's authorized redirect URIs. For standalone local API testing on port 5215, use `http://localhost:5215/signin-google`. If the deployed reverse proxy uses `https://localhost:8443`, use `https://localhost:8443/signin-google` instead. The callback is **not** `/api/account/google/callback`.
- Provide `Authentication:Google:ClientId` and `Authentication:Google:ClientSecret` securely to the API process (environment variables `Authentication__Google__ClientId` and `Authentication__Google__ClientSecret`). Never commit credentials.
- Configure `Frontend:AuthCallbackUrl` (environment variable `Frontend__AuthCallbackUrl`) to the real Angular callback, such as `http://localhost:4200/auth/callback` when using the Angular dev server.
- The deployment owner must forward both `/api/` and `/signin-google` to ASP.NET Core, preserving the external scheme, host, and port for the Google redirect. Production requires HTTPS and persistent ASP.NET Core Data Protection keys.

**No infrastructure or container configuration is modified in this PR.** Until the deployment owner supplies credentials, `GET /api/account/google/login` returns HTTP 503 while password login remains available.

## Frontend integration (separate responsibility)

- Add an Angular `/auth/callback` route to handle the success/error query string.
- Use full-page browser navigation to start Google login; after redirect, call `/api/account/user-info` with credentials.
- Keep origin and cookie settings consistent with the deployment.

## Verification

- [ ] Backend build and existing Identity endpoints pass
- [ ] Deployment owner configures credentials and proxy callback
- [ ] Frontend owner implements callback route
- [ ] Test Google sign-in end-to-end in a real browser

For standalone local API testing after configuring the runtime credentials, open:
`http://localhost:5215/api/account/google/login`
