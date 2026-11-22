# Validation audit on current main

This PR builds on address-full-name PR #80 and preserves current avatar,
notification, image and role functionality.
- Registration/profile and address whitespace validation with trimmed input.
- Bounded search/page and ID validation in AdminController.
- Cart checks for invalid quantity, price, malformed items and delivery method.
- Seller-ID validation and own zero-product seller page behavior (also in PR #113).
- DTO constraints for register, address, cart and role changes.

Still required: .NET build on the PR head, API integration tests, and convergence
after PR #113/#114 merge. No schema or migration changes in this PR.
