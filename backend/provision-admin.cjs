const bcrypt = require('bcryptjs');
const { connectDatabase, User } = require('./database');

async function main() {
  const username = process.env.FOODSHARE_ADMIN_USERNAME?.trim();
  const email = process.env.FOODSHARE_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.FOODSHARE_ADMIN_PASSWORD;
  if (!username || username.length > 100 || !email || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Set valid administrator username, email and password using your secret manager.');
  }
  // Provisioning must not trigger optional demo seeding.
  process.env.FOODSHARE_SEED_DEMO = 'false';
  let connection;
  try {
    connection = await connectDatabase();
    await User.init();
    if (await User.exists({ $or: [{ email }, { username }] })) {
      throw new Error('Account already exists; refusing to modify it.');
    }
    await User.create({ username, email, password_hash: await bcrypt.hash(password, 10), role: 'admin' });
    console.log('Administrator created successfully.');
  } finally {
    if (connection) await connection.disconnect();
  }
}
main().catch(() => {
  console.error('Administrator provisioning failed. Check configuration, account uniqueness and database access.');
  process.exitCode = 1;
});
