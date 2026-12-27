/**
 * Portfolio local dev server
 * Clean routing: /admin (not /admin.html), /contact (not /contact.html)
 * APIs: POST /save, POST /contact, GET /contact (JSON/HTML)
 *
 * Usage:  node server.js
 * Then open: http://localhost:3000
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB is far more than portfolio-data.json needs
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
};

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

// Collects a request body, rejecting anything larger than MAX_BODY_BYTES.
function readBody(req, res, onDone) {
  let body = '';
  let tooLarge = false;
  req.on('data', chunk => {
    if (tooLarge) return;
    body += chunk;
    if (body.length > MAX_BODY_BYTES) {
      tooLarge = true;
      sendJson(res, 413, { ok: false, error: 'Request body too large.' });
      req.destroy();
    }
  });
  req.on('end', () => { if (!tooLarge) onDone(body); });
}

const server = http.createServer((req, res) => {

  // CORS headers (localhost only)
  res.setHeader('Access-Control-Allow-Origin', `http://localhost:${PORT}`);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  let pathname;
  try {
    pathname = decodeURIComponent(parsedUrl.pathname);
  } catch (_) {
    // Malformed percent-encoding (e.g. /%E0%A4%A) would otherwise crash the server
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('400 Bad Request');
    return;
  }

  // ── 301 Redirects for dirty URLs with .html ───────────────
  if (pathname === '/index.html') {
    res.writeHead(301, { 'Location': '/' });
    res.end();
    return;
  }

  if (pathname === '/admin.html') {
    res.writeHead(301, { 'Location': '/admin' });
    res.end();
    return;
  }

  if (pathname === '/contact.html') {
    res.writeHead(301, { 'Location': '/contact' });
    res.end();
    return;
  }

  // ── POST /save (Admin Portfolio Save) ────────────────────
  if (req.method === 'POST' && (pathname === '/save' || pathname === '/api/save')) {
    readBody(req, res, body => {
      try {
        const parsed = JSON.parse(body);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          sendJson(res, 400, { ok: false, error: 'Expected a JSON object.' });
          return;
        }
        const filePath = path.join(ROOT, 'portfolio-data.json');
        fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2), 'utf-8');
        console.log('[save] portfolio-data.json updated');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, message: 'Portfolio updated successfully' }));
      } catch (err) {
        console.error('[save] error:', err.message);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
    return;
  }

  // ── POST /contact (Direct Contact Message Submission) ────
  if (req.method === 'POST' && (pathname === '/contact' || pathname === '/api/contact')) {
    readBody(req, res, body => {
      try {
        const payload = JSON.parse(body);
        if (!payload || !payload.email || !payload.message) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'Email and message are required.' }));
          return;
        }

        const msgLogPath = path.join(ROOT, 'contact-messages.json');
        let existing = [];
        if (fs.existsSync(msgLogPath)) {
          try {
            existing = JSON.parse(fs.readFileSync(msgLogPath, 'utf-8'));
          } catch (_) {
            existing = [];
          }
        }

        const record = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
          name: payload.name || 'Anonymous',
          email: payload.email,
          subject: payload.subject || 'Direct Engagement',
          message: payload.message,
          receivedAt: new Date().toISOString(),
          ip: req.socket.remoteAddress || '127.0.0.1'
        };

        existing.unshift(record);
        fs.writeFileSync(msgLogPath, JSON.stringify(existing, null, 2), 'utf-8');
        console.log(`[contact] New message received from ${record.email}`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: true,
          message: 'Message delivered directly to Roushan Khalid. Thank you!'
        }));
      } catch (err) {
        console.error('[contact] error:', err.message);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON request payload' }));
      }
    });
    return;
  }

  // ── GET /contact (API JSON when requested via Accept header)
  if (req.method === 'GET' && (pathname === '/contact' || pathname === '/api/contact')) {
    const acceptHeader = req.headers['accept'] || '';
    const wantsJson = acceptHeader.includes('application/json') || parsedUrl.searchParams.get('format') === 'json';

    if (wantsJson) {
      try {
        const raw = fs.readFileSync(path.join(ROOT, 'portfolio-data.json'), 'utf-8');
        const data = JSON.parse(raw);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: true,
          contact: data.contact || {},
          location: "Dhaka, Bangladesh",
          timezone: "Asia/Dhaka (UTC+6)"
        }));
        return;
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
        return;
      }
    }
  }

  // ── Clean URL routing for static files ────────────────────
  let candidateFile = null;

  if (pathname === '/' || pathname === '') {
    candidateFile = path.join(ROOT, 'index.html');
  } else if (pathname === '/admin' || pathname === '/admin/') {
    // Serve admin/index.html or admin.html
    const dirIndex = path.join(ROOT, 'admin', 'index.html');
    candidateFile = fs.existsSync(dirIndex) ? dirIndex : path.join(ROOT, 'admin.html');
  } else if (pathname === '/contact' || pathname === '/contact/') {
    // Serve contact/index.html
    const dirIndex = path.join(ROOT, 'contact', 'index.html');
    candidateFile = fs.existsSync(dirIndex) ? dirIndex : path.join(ROOT, 'index.html');
  } else {
    // Normal static file resolution
    const directPath = path.join(ROOT, pathname);
    if (fs.existsSync(directPath)) {
      const stat = fs.statSync(directPath);
      if (stat.isDirectory()) {
        const subIndex = path.join(directPath, 'index.html');
        if (fs.existsSync(subIndex)) candidateFile = subIndex;
      } else {
        candidateFile = directPath;
      }
    } else {
      // Check if pathname + .html exists
      const htmlCandidate = path.join(ROOT, pathname + '.html');
      if (fs.existsSync(htmlCandidate)) {
        candidateFile = htmlCandidate;
      }
    }
  }

  if (!candidateFile) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found: ' + pathname);
    return;
  }

  // Security: prevent path traversal
  const relative = path.relative(ROOT, candidateFile);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  // Don't serve sensitive files: anything inside a dot-folder or dot-file
  // (.env, .git/config, .claude/…), config generators, and local message logs
  const base = path.basename(candidateFile);
  const inDotPath = relative.split(path.sep).some(seg => seg.startsWith('.'));
  if (inDotPath || base === 'generate-admin-config.js' || base === 'info.txt' || base === 'contact-messages.json') {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.readFile(candidateFile, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found: ' + pathname);
      return;
    }
    const ext = path.extname(candidateFile).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  Port ${PORT} is already in use. Stop the other server or run with PORT=3001 node server.js\n`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n  ======================================================`);
  console.log(`  Portfolio Local Server Running with Clean URLs`);
  console.log(`  ======================================================`);
  console.log(`  • Home:     http://localhost:${PORT}/`);
  console.log(`  • Contact:  http://localhost:${PORT}/contact`);
  console.log(`  • Admin:    http://localhost:${PORT}/admin`);
  console.log(`  • APIs:     POST /save, POST /contact, GET /contact`);
  console.log(`  ======================================================\n`);
});
