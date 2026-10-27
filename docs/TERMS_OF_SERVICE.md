# Terms of Service — SouqCraft

**Last Updated:** October 24, 2026  
**Effective Date:** October 24, 2026

Welcome to **SouqCraft**! These Terms of Service ("Terms") constitute a legally binding agreement between you ("User", "you", or "your") and SouqCraft ("we", "us", or "our") governing your access to and use of the SouqCraft marketplace platform, website, public API, and related interactive services developed under the **42 Network ft_transcendence** project.

By creating an account, browsing products, interacting with other users, using our public API, or conducting a transaction, you agree to be bound by these Terms. If you do not agree, do not access or use the platform.

---

## 1. Description of the Service

SouqCraft is a multi-user artisanal and craft e-commerce marketplace that enables registered users to:
- Browse, search, filter, and buy artisanal goods and crafts.
- Register as merchants/sellers to create, manage, and sell product listings.
- Communicate in real-time through chat and user-interaction modules (SignalR).
- Manage user profiles, friend connections, avatars, and order lifecycles.
- Access platform features across multiple languages (English, French, Arabic) with native RTL support.
- Interact with developer features via our authenticated Public API.

---

## 2. Eligibility and Account Registration

### 2.1 Account Creation
To access marketplace buying, selling, or messaging features, you must register for an account. You agree to:
- Provide accurate, current, and complete registration information.
- Maintain and promptly update your profile details.
- Be at least 16 years of age (or the age of majority in your jurisdiction).

### 2.2 Account Security & Credentials
You are responsible for maintaining the confidentiality of your account credentials, including passwords, two-factor authentication (2FA) recovery codes, and OAuth authorization tokens. You must immediately notify SouqCraft of any unauthorized access or security breach of your account.

### 2.3 Account Types and Roles
- **Buyer Role:** Authorized to browse catalogs, manage a shopping cart, redeem promotional coupons, place orders, make payments, and message sellers.
- **Seller Role:** Authorized to create and manage product listings, manage inventory, define pricing, and fulfill buyer orders. Sellers are subject to merchant guidelines.
- **Administrator Role:** Authorized to manage users, moderate listings, review dispute inquiries, inspect system metrics, and audit administrative actions.

---

## 3. Marketplace Transactions and Payments

### 3.1 Ordering and Purchasing
When placing an order on SouqCraft, you make a binding offer to purchase the specified craft item(s) from the respective seller(s). In orders containing items from multiple artisans, your order is split per-seller, each managed by its respective merchant.

### 3.2 Pricing and Currency
Prices are displayed on product detail pages and include applicable platform fees unless stated otherwise. We reserve the right to correct typographical or calculation errors.

### 3.3 Payment Processing (Stripe Integration)
All payments are handled securely through third-party payment infrastructure (**Stripe**). 
- SouqCraft does not collect, process, or store credit card numbers directly.
- Payments must be authorized through Stripe's secure checkout.
- Orders are validated and confirmed only upon verification of Stripe webhook events or authoritative payment completion receipts.

### 3.4 Refunds and Disputes
- If a purchased item is defective, misrepresented, or not delivered, buyers may submit a dispute or refund request.
- Refund requests are evaluated according to the seller's stated return policy and administered via our backend refund processing system.
- Abusive chargebacks or fraudulent disputes may result in permanent suspension of platform access.

---

## 4. Seller Obligations and Product Listings

Sellers on SouqCraft agree to adhere to the following standards:
1. **Accurate Representation:** All craft descriptions, images, dimensions, materials, and pricing must accurately reflect the offered product.
2. **Prohibited Listings:** Sellers shall not offer counterfeit items, stolen goods, hazardous substances, offensive materials, or items infringing on any third party’s intellectual property rights.
3. **Fulfillment:** Sellers must fulfill and ship orders in a timely manner according to confirmed specifications.
4. **Content Ownership:** Sellers retain ownership of their uploaded product images and descriptions, granting SouqCraft a non-exclusive license to display, host, and index this content for marketplace operations.

---

## 5. Acceptable Use and Prohibited Conduct

You agree not to engage in any of the following prohibited behaviors:
- **Security Violations:** Attempting to probe, scan, or breach system security vulnerabilities, bypass authentication guards, or inject malicious payloads (SQL injection, XSS, CSRF, etc.).
- **System Disruption:** Launching Denial-of-Service (DoS) attacks, automated bot scraping, or flooding WebSocket/SignalR messaging channels.
- **Harassment and Abuse:** Using the in-app chat, product reviews, or user profiles to send abusive, defamatory, threatening, vulgar, or spam messages.
- **Impersonation:** Impersonating another person, user, seller, or platform administrator.
- **Circumventing Rate Limits:** Bypassing API rate limiters or manipulating network requests to bypass transactional rules or coupon redemption constraints.

Violations of this section will lead to immediate account termination and potential notification of appropriate authorities.

---

## 6. Public API Terms of Service

For users utilizing the SouqCraft developer Public API:
- **API Keys:** API keys must be kept confidential and must not be shared or checked into public version control repositories.
- **Rate Limiting:** You must strictly respect all HTTP rate limits and throttling headers (`429 Too Many Requests`). Attempting to circumvent rate limits via multiple keys or IP rotation is strictly prohibited.
- **Acceptable Use:** You may not use the Public API to scrape private data, disrupt platform availability, or replicate core platform functionality without prior consent.

---

## 7. Intellectual Property Rights

- **Platform IP:** The SouqCraft name, logos, UI designs, codebases, graphics, animations, and documentation are the property of the SouqCraft development team and protected under applicable copyright and intellectual property laws.
- **Educational Context:** Developed within the framework of the **42 Network ft_transcendence** educational curriculum. Code is governed by the project's designated open-source license (`LICENSE`).

---

## 8. Data Protection and Privacy

Your privacy is paramount. Our collection, use, and protection of your personal information, as well as your rights to data export (JSON/CSV/XML) and data deletion under GDPR, are detailed in our [Privacy Policy](PRIVACY_POLICY.md).

---

## 9. Termination and Suspension

- **By You:** You may terminate your account at any time via Account Settings or by requesting account deletion in accordance with our GDPR erasure protocols.
- **By Us:** SouqCraft reserves the right to suspend or terminate your account, remove product listings, or revoke API access immediately, with or without prior notice, if you breach these Terms or engage in conduct detrimental to the platform community.

---

## 10. Disclaimers and Limitation of Liability

1. **"As-Is" Service:** The SouqCraft platform is provided on an **"AS IS"** and **"AS AVAILABLE"** basis without warranties of any kind, whether express or implied.
2. **Educational Demonstration Project:** SouqCraft is constructed in part as an academic project for the **42 Network ft_transcendence** milestone. We do not guarantee uninterrupted, bug-free, or zero-downtime operation.
3. **Limitation of Liability:** To the maximum extent permitted by applicable law, neither SouqCraft nor its contributors, authors, or team members shall be liable for any direct, indirect, incidental, consequential, or punitive damages arising from the use of, or inability to use, this service.

---

## 11. Governing Law and Severability

These Terms shall be construed and governed in accordance with applicable laws, without regard to conflict of law principles. If any provision of these Terms is held to be invalid or unenforceable, that provision shall be enforced to the maximum extent permissible, and the remaining provisions shall continue in full force and effect.

---

## 12. Modifications to Terms

We may update these Terms from time to time. When changes occur, the "Last Updated" date will be revised accordingly. Continued access or use of SouqCraft after such modifications constitutes your acceptance of the revised Terms.

---

## 13. Contact Us

If you have questions, inquiries, or reports concerning these Terms of Service, please contact:
- **Email:** `legal@souqcraft.local` / `contact@souqcraft.local`
- **Platform:** Via the Contact page within the SouqCraft application.
