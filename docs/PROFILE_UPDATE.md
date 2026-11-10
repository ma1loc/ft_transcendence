# User profile update — implementation checklist

**Status:** implementation pending. This document seeds the draft pull request; it does not implement the endpoint.

## Scope (Role B — Backend Features)

- [ ] Add an authenticated profile update endpoint to the existing `AccountController` (suggested: `PUT /api/account/profile`).
- [ ] Define a request DTO for explicitly permitted profile fields (initially `FirstName` and `LastName`), with length and input validation.
- [ ] Resolve the current user from the authenticated principal using `UserManager<AppUser>.GetUserAsync(User)`; reject anonymous or missing users.
- [ ] Update only the permitted profile properties and persist them via `UserManager<AppUser>.UpdateAsync`.
- [ ] Return an appropriate success response (such as `200` with a safe profile DTO or `204`) and surface Identity validation errors safely.
- [ ] Confirm existing `GET /api/account/user-info` reflects the updated values and handles a missing user.
- [ ] Test: unauthenticated request, valid update, empty/invalid fields, another user's data cannot be modified, and no unexpected regressions.

## Existing functionality to reuse

- ASP.NET Core Identity provides email/password account management through `/api/manage/info`; do not duplicate that functionality.
- `backend/API/Controllers/AccountController.cs` already exposes the authenticated `user-info` GET and address update.
- `backend/Core/Entities/AppUser.cs` already contains nullable `FirstName` and `LastName`. A migration is not needed if those fields remain unchanged.

## Out of scope

- Avatar storage/uploads (coordinate with DevOps)
- SignalR hub
- Google OAuth
- Redis cart

**Merge gate:** do not merge until the endpoint, tests, and backend build are complete.
