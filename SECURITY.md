# Security policy

FoodShare handles account and food-pickup information. Treat local and demo deployments as development environments, not hardened production systems.

## Reporting vulnerabilities

Please use the repository's [Security tab](https://github.com/kljkarthik/foodshare/security) private vulnerability reporting option if enabled. If it is unavailable, ask the maintainer for a private reporting channel via their GitHub profile without revealing vulnerability details. Do not publish credentials, exploit examples, personal data or sensitive reports in issues or pull requests.

Provide affected revision, impact, reproduction steps using synthetic local data, and suggested mitigation. Do not test the live demo without explicit permission. There is no guaranteed response SLA or bug bounty.

## Deployment precautions

- Use separate development and production databases with least-privilege credentials.
- Keep JWT signing secrets and database credentials outside version control; rotate any exposed credentials.
- Review account provisioning, privacy and input validation before accepting real user data. Public signup cannot grant administrator roles; seed data is development-only and opt-in. Review existing administrators and legacy demo accounts, rotate credentials and require fresh sessions before deploying authentication changes. Add durable login rate limiting at the hosting or gateway layer.
- Restrict and review database network access, monitor logs without collecting secrets, and review dependency advisories.
- Use HTTPS and keep Node.js and dependencies supported.

Only the current main branch is intended for maintenance; no supported-version or security-response guarantee has been established.
