# Orders and Stripe validation against merged order schema

Stack: PR #81 -> #83 -> #84 -> #85 -> #86 -> #87 -> #89.
Checks in backend/API/PaymentsValidation.http are manual test cases, not automated CI.

This branch hardens checkout against malformed Redis cart payloads; rejects new
payment-client-secret requests for already-paid orders; and validates positive
order IDs at the HTTP boundary.

Known unresolved integration tests:
- concurrent duplicate checkouts, stock reservation and eventual release;
- Stripe test-mode payments, refunds, signatures, races, and migration checks;
- scheduled release for abandoned pending-payment orders.
