# Development setup

Follow the [current setup instructions](README.md#run-locally). FoodShare uses MongoDB with Mongoose, not a local SQLite file. Install dependencies from the backend package, create `backend/.env` from the example, and run the server locally.

## Configuration

- `MONGODB_URI`: connection string to an isolated development MongoDB database.
- `JWT_SECRET`: randomly generated secret of at least 32 bytes; never commit or share it.
- `PORT`: optional HTTP port, default 3000.
- `NODE_ENV`: development or production. Demo seeding requires explicit opt-in in development only.

For deployment configuration see [README.md](README.md). For troubleshooting, check local Node.js version, the MongoDB service, database permissions and server logs. Remove any personal information or secrets before sharing logs.

## Validation

See [tests](README.md#tests) for offline checks and the disposable database API integration suite.

## Administrator provisioning

For a verified maintainer on a trusted terminal connected to the intended database, set `FOODSHARE_ADMIN_USERNAME`, `FOODSHARE_ADMIN_EMAIL` and `FOODSHARE_ADMIN_PASSWORD` (at least 12 characters, at most 72 UTF-8 bytes) using your local secret-management mechanism. Then, from the repository root, run:

```sh
node backend/provision-admin.cjs
```

The script creates only a new explicit administrator; it refuses existing identities and does not promote or reset accounts. Unset those variables after use. Never share them in issues or logs.

## Optional demo data

On a disposable development database only, set `NODE_ENV=development`, `FOODSHARE_SEED_DEMO=true` and `FOODSHARE_DEMO_PASSWORD` to a unique password of at least 12 characters. This seeds donor/receiver sample accounts and listings only, never an administrator.

## Upgrade checklist

Before deploying, back up the database, review all existing admin and demo accounts, remove or demote unauthorized accounts through trusted administration, reset affected credentials, and rotate the JWT signing secret. Old sessions will require a fresh login. No account is automatically removed or promoted by this update.
