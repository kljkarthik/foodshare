# Development setup

Follow the [current setup instructions](README.md#run-locally). FoodShare uses MongoDB with Mongoose, not a local SQLite file. Install dependencies from the backend package, create `backend/.env` from the example, and run the server locally.

## Configuration

- `MONGODB_URI`: connection string to an isolated development MongoDB database.
- `JWT_SECRET`: randomly generated secret; never commit or share it.
- `PORT`: optional HTTP port, default 3000.
- `NODE_ENV`: development or production; do not assume this alone disables demo seeding.

For deployment configuration see [README.md](README.md). For troubleshooting, check local Node.js version, the MongoDB service, database permissions and server logs. Remove any personal information or secrets before sharing logs.

## Validation

See [tests](README.md#tests) for offline checks and the disposable database API integration suite.
