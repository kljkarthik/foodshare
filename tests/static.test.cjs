const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const syntaxFiles = ['index.js', 'api/index.js', 'backend/createApp.js', 'backend/server.js',
  'backend/database.js', 'backend/routes.js', 'frontend/public/js/app.js'];

for (const file of syntaxFiles) {
  test('valid JavaScript: ' + file, () => {
    execFileSync(process.execPath, ['--check', path.join(root, file)]);
  });
}

test('frontend contains key entry-point files', () => {
  assert.match(read('frontend/public/index.html'), /Food Share/i);
  assert.match(read('frontend/public/index.html'), /js\/app\.js/);
  assert.ok(fs.statSync(path.join(root, 'frontend/public/css/styles.css')).size > 0);
});

test('Vercel API entry point exists', () => {
  const config = JSON.parse(read('vercel.json'));
  for (const entry of Object.keys(config.functions)) {
    assert.ok(fs.existsSync(path.join(root, entry)));
  }
});

test('environment template supplies required configuration keys', () => {
  const template = read('backend/.env.example');
  assert.match(template, /^MONGODB_URI=/m);
  assert.match(template, /^JWT_SECRET=/m);
});
