/* Static build for both locales. Keep the historic Grunt image URLs intact. */
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

function build() {
  const src = path.resolve(__dirname, '../src');
  const out = path.resolve(__dirname, '../dist');
  const assets = new Map();
  function copy(file, rev = false) {
    const data = fs.readFileSync(path.join(src, file));
    // Match the filenames used by grunt-filerev for shared image URLs.
    const suffix = rev ? '.' + createHash('md5').update(data).digest('hex').slice(0, 8) : '';
    const target = file.replace(/(\.[^.]+)$/, suffix + '$1');
    fs.mkdirSync(path.dirname(path.join(out, target)), { recursive: true });
    fs.writeFileSync(path.join(out, target), data);
    assets.set(file, target);
  }

  for (const file of fs.readdirSync(src)) {
    if (/\.(xml|json|ico|txt)$/.test(file) || /^google\w+\.html$/.test(file)) copy(file);
  }
  for (const dir of ['fonts/vazirmatn', 'images/icons', 'images/brands', 'images/more']) {
    fs.cpSync(path.join(src, dir), path.join(out, dir), { recursive: true });
  }

  copy('images/share.jpg');
  for (const name of fs.readdirSync(path.join(src, 'images/thumb'))) copy('images/thumb/' + name, true);
  for (const file of ['css/portfolio.css', 'js/portfolio.js', 'js/effects.js', 'images/portrait.webp',
    'images/portfolio/90tv.jpeg',
    'images/portfolio/audiya-home.jpg',
    'images/portfolio/bpikids.jpeg',
    'images/portfolio/gharar.png',
    'images/portfolio/mianbook.jpg',
    'images/portfolio/paynevesht.jpeg',
    'images/portfolio/phoenix.png',
    'images/portfolio/sarir-home.jpg', 'images/portfolio/newshacast-home.jpg', 'images/awards/ux95.jpg']) {
    copy(file, true);
  }
  for (const page of ['index.html', 'en.html']) {
    let html = fs.readFileSync(path.join(src, page), 'utf8');
    for (const [from, to] of assets) html = html.split(from).join(to);
    fs.writeFileSync(path.join(out, page), html);
  }
}
if (require.main === module) build();
module.exports = build;
