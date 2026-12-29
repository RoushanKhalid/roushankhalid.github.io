// Static checks for the published pages. Run: node --test tests/
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf-8');

// Local src/href values (skip external URLs, anchors, mailto/tel and data: URIs)
function localRefs(html) {
  const refs = [];
  const re = /\s(?:src|href)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const ref = m[1];
    if (/^(https?:|mailto:|tel:|data:|#)/.test(ref)) continue;
    refs.push(ref.split(/[?#]/)[0]);
  }
  return refs;
}

for (const page of ['index.html', 'resume.html', 'admin/index.html', 'admin.html']) {
  test(`${page}: every local asset reference exists`, () => {
    const dir = path.dirname(path.join(ROOT, page));
    const missing = localRefs(read(page)).filter(ref => {
      const target = ref.startsWith('/') ? path.join(ROOT, ref) : path.join(dir, ref);
      return !fs.existsSync(target);
    });
    assert.deepStrictEqual(missing, []);
  });
}

test('index.html: in-page nav links point at existing section ids', () => {
  const html = read('index.html');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
  assert.ok(anchors.length > 0);
  assert.deepStrictEqual(anchors.filter(a => !ids.has(a)), []);
});

test('index.html: ids are unique', () => {
  const ids = [...read('index.html').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepStrictEqual(dupes, []);
});

test('index.html: every <img> has an alt attribute', () => {
  const imgs = read('index.html').match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length > 0);
  assert.deepStrictEqual(imgs.filter(tag => !/\salt="/.test(tag)), []);
});

test('index.html: external target=_blank links use rel="noopener"', () => {
  const links = read('index.html').match(/<a\b[^>]*target="_blank"[^>]*>/g) || [];
  assert.deepStrictEqual(links.filter(tag => !/rel="[^"]*noopener/.test(tag)), []);
});

test('index.html: form controls have labels', () => {
  const html = read('index.html');
  const controlIds = [...html.matchAll(/<(?:input|select|textarea)\b[^>]*\sid="([^"]+)"/g)].map(m => m[1]);
  const labelled = new Set([...html.matchAll(/<label[^>]*for="([^"]+)"/g)].map(m => m[1]));
  assert.deepStrictEqual(controlIds.filter(id => !labelled.has(id)), []);
});

test('JSON-LD structured data parses', () => {
  const blocks = [...read('index.html').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length > 0);
  for (const [, json] of blocks) assert.doesNotThrow(() => JSON.parse(json));
});

test('portfolio-data.json and site.webmanifest parse', () => {
  const data = JSON.parse(read('portfolio-data.json'));
  for (const key of ['hero', 'about', 'skills', 'timeline', 'exploringBars', 'recognition', 'approach', 'contact']) {
    assert.ok(key in data, `portfolio-data.json is missing "${key}" (the admin editor expects it)`);
  }
  const manifest = JSON.parse(read('site.webmanifest'));
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(path.join(ROOT, icon.src)), `manifest icon missing: ${icon.src}`);
  }
});
