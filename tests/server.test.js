// Integration checks for the local dev server. Run: node --test tests/
// Starts server.js on a spare port; never touches portfolio-data.json or contact-messages.json.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const PORT = 3917;
let child;

// Raw request so malformed paths reach the server unmodified
function request(method, rawPath, body) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: PORT, method, path: rawPath }, res => {
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
}

before(async () => {
  child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('server did not start')), 5000);
    child.stdout.on('data', d => {
      if (String(d).includes('Running')) { clearTimeout(timer); resolve(); }
    });
    child.on('exit', code => reject(new Error('server exited early with code ' + code)));
  });
});

after(() => { if (child) child.kill(); });

test('serves the home page', async () => {
  const res = await request('GET', '/');
  assert.strictEqual(res.status, 200);
  assert.match(res.headers['content-type'], /text\/html/);
});

test('clean /admin route serves the admin panel', async () => {
  const res = await request('GET', '/admin');
  assert.strictEqual(res.status, 200);
  assert.match(res.body, /Admin Panel/);
});

test('redirects .html URLs to clean routes', async () => {
  assert.strictEqual((await request('GET', '/index.html')).headers.location, '/');
  assert.strictEqual((await request('GET', '/admin.html')).headers.location, '/admin');
});

test('malformed percent-encoding returns 400 and does not crash the server', async () => {
  assert.strictEqual((await request('GET', '/%E0%A4%A')).status, 400);
  assert.strictEqual((await request('GET', '/')).status, 200);
});

test('refuses files inside dot-folders and dot-files', async () => {
  assert.strictEqual((await request('GET', '/.git/config')).status, 403);
  assert.strictEqual((await request('GET', '/.gitignore')).status, 403);
});

test('unknown paths return 404', async () => {
  assert.strictEqual((await request('GET', '/does-not-exist')).status, 404);
});

test('POST /save rejects invalid JSON and non-object payloads', async () => {
  assert.strictEqual((await request('POST', '/save', '{not json')).status, 400);
  assert.strictEqual((await request('POST', '/save', '[1,2,3]')).status, 400);
});

test('POST /contact requires email and message', async () => {
  const res = await request('POST', '/contact', JSON.stringify({ name: 'Test' }));
  assert.strictEqual(res.status, 400);
});

test('rejects oversized request bodies', async () => {
  const res = await request('POST', '/save', 'x'.repeat(1024 * 1024 + 10)).catch(err => ({ error: err }));
  // Either a 413 response or a reset socket is acceptable: the body must not be processed
  if (!res.error) assert.strictEqual(res.status, 413);
});
