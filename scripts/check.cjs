const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../dist');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
function checkAsset(file) {
  assert(fs.statSync(path.join(root, file)).isFile(), file);
}

function checkPage(page, lang, dir, other) {
  const html = read(page);
  assert(html.includes('<html lang="' + lang + '" dir="' + dir + '">'), page);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert(html.includes('class="language" href="' + other + '"'));
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), m => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate ID in ' + page);

  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('#')) {
      assert(ids.includes(url.slice(1)), 'Unknown section ' + url);
    } else if (!/^(https?:|mailto:)/.test(url)) {
      checkAsset(url);
    }
  }
  for (const [, id] of html.matchAll(/aria-labelledby="([^"]+)"/g)) {
    assert(ids.includes(id), 'Missing label ' + id);
  }

  const profile = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(profile['@type'], 'Person');
  checkAsset(new URL(profile.image).pathname);
  const css = html.match(/href="(css\/portfolio\.[a-f0-9]{8}\.css)"/)[1];
  for (const [, asset] of read(css).matchAll(/url\("([^"]+)"\)/g)) {
    checkAsset(path.join(path.dirname(css), asset));
  }
  return ids;
}

assert.deepEqual(
  checkPage('index.html', 'fa', 'rtl', 'en.html'),
  checkPage('en.html', 'en', 'ltr', 'index.html'),
  'The two locales should expose the same sections'
);
for (const icon of JSON.parse(read('manifest.json')).icons) checkAsset(icon.src);
console.log('Both locales, navigation, metadata and local assets are valid.');
