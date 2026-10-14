# TODO — Role D (Only You)

Everything on this list is **100% your responsibility**. No other roles, no team fluff.

---

## 1. What You Need to Watch (54 Lectures)

Skip everything else. These are the only sections you care about:

- [x] **Section 7:** Angular setup
- [ ] **Section 9:** Building the Shop UI (13 lectures)
- [ ] **Section 11:** Errors & Loading states (12 lectures)
- [ ] **Section 15:** Identity UI & Reactive Forms (18 lectures)
- [ ] **Section 20:** Coupon Challenge (1 lecture)
- [ ] **Section 21:** Directives & Admin UI (Lectures 232–241: 10 lectures)

---

## 2. What You Must Build (Your Modules: 5 Points)

### Module 1: User Interaction (Major — 2 Points)
- [ ] **Chat UI**:
  - [ ] Active conversations list (buyers & sellers)
  - [ ] Message history thread with chat bubbles and timestamps
  - [ ] Message input box with auto-resize and send button
- [ ] **Profiles**:
  - [ ] User profile page (user info, join date, listings)
  - [ ] Edit profile form (display name, bio)
  - [ ] Avatar upload and preview UI
- [ ] **Friends System**:
  - [ ] Add / remove friend buttons
  - [ ] Friends list view with online/offline badge

### Module 2: 3 Languages / i18n (Minor — 1 Point)
- [x] Setup **Transloco** runtime translation
- [x] Create translation files:
  - [x] `en.json` (English)
  - [x] `fr.json` (French)
  - [x] `ar.json` (Arabic)
- [ ] Language switcher dropdown (in navbar or footer)
- [ ] **Rule:** Zero hardcoded strings in your HTML. Use translation keys for every label and button.

### Module 3: Coupons & Promotions (Choice Minor — 1 Point)
- [ ] Coupon rules definition (percentage vs fixed discount, expiration date, max usage)
- [ ] Coupon input field in the cart/checkout stepper
- [ ] Discount summary display
- [ ] Coupon CRUD page (create, list, disable coupons)

### Module 4: OAuth 2.0 (Minor — 1 Point)
- [ ] Social login button (Google or 42 Intra) on the login page
- [ ] OAuth redirect callback page that captures the token and logs the user in

---

## 3. UI Screens & Forms You Own

- [ ] **Login Form** (Reactive form with email format & required checks)
- [ ] **Register Form** (Password strength & matching password checks)
- [ ] **Reusable Input Component** (Input field with automatic validation error messages)
- [ ] **Seller Listing Form** (Form to create and edit a product listing)
- [ ] **Checkout Stepper UI** (Cart review -> Address -> Payment steps)
- [ ] **Admin Tables**:
  - [ ] Orders management table
  - [ ] Users management table
- [ ] **Role-Based Directive** (`*appHasRole` to hide/show UI elements based on user role)
- [ ] **Route Guards**:
  - [ ] `AuthGuard` (Blocks access to private pages if logged out)
  - [ ] `RoleGuard` (Blocks access to admin/seller pages if unauthorized)
  - [ ] `EmptyCartGuard` (Prevents entering checkout with an empty cart)

---

## 4. Mandatory Legal Pages (Strict 42 Requirement)

- [ ] **Privacy Policy Page** (Real text, accessible in the footer — not empty or Lorem Ipsum)
- [ ] **Terms of Service Page** (Real text, accessible in the footer)

---

## 5. What You Must Demo at the 42 Evaluation

- [ ] **Demo your Chat & Friends UI**: Open two browser tabs and send messages between users.
- [ ] **Demo Language Switcher**: Switch between English, French, and Arabic live.
- [ ] **Demo the Coupon Attack**: Show that tampering with the coupon discount in DevTools gets rejected.
- [ ] **Demo Route Guards**: Try to type `/admin` in the URL bar while logged out to show you get blocked.
- [ ] **Show Privacy Policy & Terms of Service** in the footer.
