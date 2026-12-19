const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');

// Always override inherited credentials before importing application modules.
// Only a dedicated, random loopback DB may be touched by this suite.
const dbName = 'foodshare_test_' + randomBytes(12).toString('hex');
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/' + dbName;
process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.NODE_ENV = 'test';
const { createApp } = require('../backend/createApp');
const { connectDatabase } = require('../backend/database');
let connection, server, base;

before(async () => {
  connection = await connectDatabase();
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
}, { timeout: 90000 });

after(async () => {
  try {
    if (server) await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
    if (connection && connection.connection.name === dbName && connection.connection.host === '127.0.0.1') {
      await connection.connection.dropDatabase();
    }
  } finally {
    if (connection) await connection.disconnect();
  }
}, { timeout: 30000 });

async function api(method, route, body, token) {
  const res = await fetch(base + '/api' + route, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000)
  });
  return { status: res.status, data: await res.json() };
}
async function account(role) {
  const suffix = randomBytes(8).toString('hex');
  const user = { username: role + '_' + suffix, email: suffix + '@example.test',
    password: randomBytes(16).toString('hex'), role };
  assert.equal((await api('POST', '/auth/register', user)).status, 201);
  const result = await api('POST', '/auth/login', { email: user.email, password: user.password });
  assert.equal(result.status, 200);
  assert.ok(result.data.token);
  return result.data;
}

test('frontend serves HTML', async () => {
  const res = await fetch(base + '/', { signal: AbortSignal.timeout(10000) });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  await res.text();
});

test('authentication rejects missing, invalid and incomplete requests', async () => {
  assert.equal((await api('GET', '/auth/me')).status, 401);
  assert.equal((await api('GET', '/auth/me', undefined, 'invalid')).status, 403);
  assert.equal((await api('POST', '/auth/register', {})).status, 400);
  assert.equal((await api('POST', '/auth/login', {})).status, 400);
});

test('donor and receiver complete donation lifecycle', { timeout: 60000 }, async () => {
  const donor = await account('donor');
  const receiver = await account('receiver');
  const profile = await api('GET', '/auth/me', undefined, donor.token);
  assert.equal(profile.status, 200);
  assert.equal(profile.data.id, donor.user.id);
  assert.equal(profile.data.role, 'donor');
  assert.ok(!('password_hash' in profile.data));
  const title = 'CI_food_' + randomBytes(6).toString('hex');
  const listing = { title, quantity: '2 portions', pickup_location: 'Synthetic pickup',
    pickup_start: new Date(Date.now() + 60000).toISOString(),
    pickup_end: new Date(Date.now() + 3600000).toISOString(),
    expiry_time: new Date(Date.now() + 7200000).toISOString(),
    dietary_tags: 'Vegetarian', food_category: 'Cooked Meals',
    latitude: 17.4, longitude: 78.4 };
  assert.equal((await api('POST', '/listings', listing, receiver.token)).status, 403);
  assert.equal((await api('POST', '/listings', {}, donor.token)).status, 400);
  const created = await api('POST', '/listings', listing, donor.token);
  assert.equal(created.status, 201);
  const id = created.data.listingId;
  assert.ok(id);
  const list = await api('GET', '/listings?search=' + encodeURIComponent(title));
  assert.equal(list.status, 200);
  assert.ok(list.data.some(item => item.id === id));
  const route = '/listings/' + id;
  assert.equal((await api('POST', route + '/reserve', {}, donor.token)).status, 403);
  const reserved = await api('POST', route + '/reserve', {}, receiver.token);
  assert.equal(reserved.status, 201);
  assert.ok(reserved.data.reservationCode);
  assert.equal((await api('GET', route)).data.status, 'reserved');
  assert.equal((await api('POST', route + '/reserve', {}, receiver.token)).status, 400);
  assert.equal((await api('POST', route + '/claim', { reservationCode: 'WRONG' }, donor.token)).status, 400);
  const claimed = await api('POST', route + '/claim', { reservationCode: reserved.data.reservationCode }, donor.token);
  assert.equal(claimed.status, 200);
  assert.equal((await api('GET', route)).data.status, 'claimed');
});
