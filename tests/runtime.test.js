const test = require('node:test');
const assert = require('node:assert/strict');

const runtime = require('../app/config/runtime');

test('parseAllowedOrigins trims and filters values', () => {
  const origins = runtime.parseAllowedOrigins(' https://a.example.com, ,https://b.example.com ');

  assert.deepEqual(origins, ['https://a.example.com', 'https://b.example.com']);
});

test('resolvePort falls back for invalid values', () => {
  assert.equal(runtime.resolvePort('3005'), 3005);
  assert.equal(runtime.resolvePort('0'), 3005);
  assert.equal(runtime.resolvePort('not-a-port'), 3005);
});

test('validateRuntimeEnv reports missing variables without throwing when configured', () => {
  const originalEnv = { ...process.env };

  delete process.env.AUTH_SECRET_KEY;
  delete process.env.PASS_KEY;
  delete process.env.SECURITY_SCANNER_KEY;
  delete process.env.TOKEN_SECURITY_KEY;

  const missing = runtime.validateRuntimeEnv({ failOnMissing: false });

  assert.deepEqual(missing, [
    'AUTH_SECRET_KEY',
    'PASS_KEY',
    'SECURITY_SCANNER_KEY',
    'TOKEN_SECURITY_KEY',
  ]);

  process.env = originalEnv;
});
