# Privacy Policy — SouqCraft

**Last Updated:** October 24, 2026  
**Effective Date:** October 24, 2026

Welcome to **SouqCraft** ("we", "our", "us", or the "Platform"). SouqCraft is a multi-user artisanal and craft e-commerce marketplace developed in compliance with the **42 Network ft_transcendence** project specifications and international data protection standards, including the European Union General Data Protection Regulation (**GDPR**).

This Privacy Policy explains how we collect, use, process, disclose, and safeguard your personal information when you access or use SouqCraft via our web application, public APIs, and associated real-time services.

---

## 1. Data Controller and Contact Information

For the purposes of applicable data protection legislation (including the GDPR):
- **Data Controller:** SouqCraft Core Team (`ft_transcendence`)
- **Contact & Data Privacy Inquiries:** `privacy@souqcraft.local` or through our in-platform support/contact portal.
- **Data Protection Officer (DPO):** Contactable at `dpo@souqcraft.local`.

---

## 2. Information We Collect

We collect information directly from you, automatically through your platform usage, and through trusted third-party integrations:

### 2.1 Account and Profile Data
- **Identity Information:** Username, full name, email address.
- **Authentication Data:** Hashed and salted passwords (processed securely via ASP.NET Core Identity), two-factor authentication (2FA) status/secrets.
- **Third-Party OAuth Data:** If you authenticate using OAuth 2.0 (e.g., 42 School Intranet, Google, GitHub), we receive your verified identifier, public username, avatar URL, and verified email address. We do not store your third-party credentials.
- **Profile Customization:** Profile bio, avatar image uploads, preferred display language (English, French, or Arabic), and UI preferences (e.g., theme, layout direction/RTL).

### 2.2 Marketplace and Transactional Data
- **Buyer Information:** Order history, cart state, shipping and billing address information, order tracking IDs, and coupon redemption history.
- **Seller Information:** Merchant store name, product listings (titles, descriptions, categories, pricing, stock count, and uploaded product images), order fulfillment records, and sales reports.
- **Payment Information:** All credit and debit card payments are processed directly by our payment processor, **Stripe**. SouqCraft servers never store, process, or transmit raw credit card numbers or CVV codes, in strict compliance with **PCI-DSS Level 1** standards. We only retain payment reference identifiers (e.g., Stripe PaymentIntent IDs, payment status, and idempotency keys) to confirm order fulfilment.

### 2.3 Real-Time Communications and Social Data
- **Chat Messages:** Direct peer-to-peer messages exchanged between buyers and sellers via SignalR real-time hubs.
- **Social Features:** User relationship lists (friends, followed artisans), live online presence, and real-time interaction states.
- **Notifications:** In-app notification delivery records (e.g., order status updates, price changes, system alerts).

### 2.4 Technical, Log, and Security Data
- **Device & Network Data:** IP address, browser type and version, operating system, and HTTP request headers.
- **Security & Audit Logs:** Access timestamps, failed login attempts, rate-limiting counters, and security filter triggers managed by our reverse proxy (Nginx) and backend security middleware.

---

## 3. Legal Bases for Processing (GDPR Compliance)

Under GDPR Article 6, we process your personal data based on the following legal grounds:

1. **Performance of a Contract (Art. 6(1)(b)):** Processing necessary to register your account, operate the multi-user marketplace, process orders, deliver purchases, and facilitate buyer-seller communication.
2. **Legitimate Interests (Art. 6(1)(f)):** Protecting platform security, preventing fraudulent transactions, managing rate limits, auditing system performance, and maintaining service reliability.
3. **Consent (Art. 6(1)(a)):** Processing optional profile data, user-uploaded avatars, cookie preferences, and promotional interactions (e.g., coupon programs).
4. **Legal Obligation (Art. 6(1)(c)):** Retaining commercial records and financial transaction receipts as mandated by accounting and legal obligations.

---

## 4. How We Use Your Information

We utilize the collected information strictly for the following purposes:
- To create, manage, and verify user accounts across different platform roles (Buyer, Seller, Administrator).
- To execute marketplace orders, coordinate per-seller split orders, and track fulfillment lifecycles.
- To facilitate instant real-time messaging, status updates, and notification routing through WebSocket/SignalR connections.
- To provide multilingual internationalization (English, French, Arabic) and responsive layout presentation.
- To detect, investigate, and prevent malicious actions, brute-force attacks, and abusive behavior via automated rate limiters and security guards.
- To generate exportable user archives upon legitimate user request.

---

## 5. Data Sharing and Third Parties

We do not sell, rent, or trade your personal data. Your data is disclosed only in the following necessary contexts:

- **Between Marketplace Counterparts:** When a transaction occurs, the relevant seller receives the buyer's shipping name and address solely for fulfillment. User contact is facilitated via internal chat without exposing private email addresses.
- **Payment Processors:** Transaction amounts, currency, and payment identifiers are securely transmitted to **Stripe Inc.** via encrypted TLS connections.
- **OAuth Authentication Providers:** Verification tokens are exchanged with authorized OAuth 2.0 identity providers (42 Network, Google, GitHub) during single sign-on.
- **Legal Requirements:** We may disclose data if legally required by subpoena, court order, or applicable law enforcement directives.

---

## 6. Data Storage, Security, and Encryption

SouqCraft adopts security-by-design architecture:
- **Transport Layer Security:** All web and API traffic is strictly encrypted using TLS/HTTPS via our containerized Nginx reverse proxy.
- **Cryptographic Protection:** Passwords are encrypted using robust PBKDF2 / Argon2 cryptographic hash algorithms with unique per-user salts.
- **Secrets Management:** Database credentials, encryption keys, and third-party secrets are isolated using Docker secrets and environment-isolated configurations.
- **Container Isolation:** Database (SQL Server), caching layer (Redis), backend API (.NET), and frontend client (Angular) execute within isolated internal networks.

---

## 7. Data Retention and Deletion

- **Active Accounts:** Your personal profile data is retained as long as your account remains active.
- **Inactive Accounts & Deletion Requests:** When an account is deleted, personal profile data, authentication credentials, and chat records are scrubbed within thirty (30) days.
- **Transactional Records:** In compliance with commercial accounting standards, anonymized or legally required purchase receipts are archived for the statutorily required retention period.

---

## 8. Your GDPR Rights (Data Subject Rights)

In adherence to the GDPR and the **ft_transcendence** cybersecurity and data compliance requirements, you possess the following rights:

1. **Right to Access (Art. 15):** You have the right to request a complete copy of the personal data held about you.
2. **Right to Rectification (Art. 16):** You can update inaccurate or incomplete profile data directly through your Account Settings.
3. **Right to Erasure ("Right to be Forgotten" - Art. 17):** You can request the permanent deletion of your account and personal details through the profile interface or by emailing our privacy team. Data deletion involves confirmation safeguards.
4. **Right to Data Portability (Art. 20):** You can export your account data, purchase history, and platform activity in machine-readable structured formats (**JSON, CSV, or XML**) using our built-in Data Export tool.
5. **Right to Restriction of Processing (Art. 18):** You may ask us to restrict the processing of your data under specific contested circumstances.
6. **Right to Withdraw Consent (Art. 7(3)):** Where processing relies on consent, you may withdraw it at any time without affecting prior lawful processing.

To exercise any of these rights, visit your Account Management dashboard or submit a verified request to `privacy@souqcraft.local`.

---

## 9. Cookies and Local Storage

SouqCraft uses minimal, privacy-respecting client-side storage:
- **Essential Storage:** HTTP-only authentication cookies / JWT tokens strictly required for session management and authorization.
- **Preferences:** Browser `localStorage` to preserve UI settings, including language selection (`en`, `fr`, `ar`), cart items prior to checkout, and theme configuration.
- **No Third-Party Ad Trackers:** We do not employ third-party advertising cookies, cross-site trackers, or behavioral profiling analytics.

---

## 10. Children’s Privacy

SouqCraft is not directed to individuals under 16 years of age. We do not knowingly collect personal identifiable information from children. If we discover that a user under 16 has registered without verified parental consent, we will promptly delete their data.

---

## 11. Amendments to this Policy

We reserve the right to revise this Privacy Policy to reflect technical enhancements, architectural updates, or regulatory modifications. Any changes will be announced on the platform with an updated effective date. Continued use of SouqCraft following notifications constitutes acceptance of the revised terms.
