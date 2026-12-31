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

  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(schema['@type'], 'ProfilePage');
  assert.equal(schema.inLanguage, lang);
  const profile = schema.mainEntity;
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

const origin = 'https://amirhossein693.ir/';
const sitemap = read('sitemap.xml');
assert(read('robots.txt').includes('Sitemap: ' + origin + 'sitemap.xml'));
assert(read('llms.txt').includes(origin + 'en.html'));
for (const [file, route] of [['index.html', ''], ['en.html', 'en.html']]) {
  const html = read(file);
  const url = origin + route;
  assert(sitemap.includes('<loc>' + url + '</loc>'));
  assert(html.includes('rel="canonical" href="' + url + '"'));
  assert(html.includes('property="og:url" content="' + url + '"'));
  for (const key of ['og:image', 'twitter:image']) {
    const image = html.match(new RegExp('(?:name|property)="' + key + '" content="([^"]+)"'))[1];
    assert(image.startsWith(origin));
    checkAsset(new URL(image).pathname);
  }
  const previews = [...html.matchAll(/src="(images\/thumb\/[^"]+)"/g)];
  assert.equal(previews.length, 10);
  const total = previews.reduce((sum, [, name]) => sum + fs.statSync(path.join(root, name)).size, 0);
  assert(total < 512 * 1024, 'Project thumbnails exceed 512 KiB');
  console.log(file, total, 'bytes of project thumbnails');
}
for (const page of ['index.html', 'en.html']) {
  const html = read(page);
  const items = [...html.matchAll(/class="mini-project" href="(images\/more\/[^"]+)"/g)];
  assert.equal((html.match(/<\/a><template><p class="lead">/g) || []).length, 14);
  assert.equal((html.match(/class="toolkit"/g) || []).length, 26);
  assert.equal(new Set(items.map(match => match[1])).size, 14);
  assert(!html.includes('mailto:') && !html.includes('@gmail.com'));
  assert.deepEqual([...html.matchAll(/class="case" id="([^"]+)"/g)].slice(1,3).map(m => m[1]), ['gharar','ketab-express']);
  assert(html.indexOf('id="other-work"') > html.indexOf('id="gharar"'));
  assert(html.indexOf('id="other-work"') < html.indexOf('id="brands-title"'));
}
