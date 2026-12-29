'use strict';

const fa = document.documentElement.lang === 'fa';
const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en');

function initContact() {
  const button = document.querySelector('.copy');
  const feedback = document.querySelector('.copied');
  const address = document.querySelector('.address a').textContent;
  if (!navigator.clipboard?.writeText) return;
  button.hidden = false;
  let clear;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      feedback.textContent = fa ? 'کپی شد.' : 'Copied.';
    } catch {
      feedback.textContent = fa ? 'نشانی را انتخاب و کپی کنید.' : 'Select the address and copy it manually.';
    }
    clearTimeout(clear);
    clear = setTimeout(() => { feedback.textContent = ''; }, 3200);
  });
}

function initCases() {
  const language = document.querySelector('.language');
  const destination = language.getAttribute('href');
  function reveal(hash) {
    const item = document.getElementById(hash.slice(1));
    const panel = item?.classList.contains('case') && item.querySelector('details');
    if (panel) panel.open = true;
    language.setAttribute('href', destination + (panel ? hash : ''));
  }
  // A repeated link should reopen a collapsed project even without a hashchange.
  for (const link of document.querySelectorAll('.statement a[href^="#"]')) {
    link.addEventListener('click', () => reveal(link.hash));
  }
  window.addEventListener('hashchange', () => reveal(location.hash));
  reveal(location.hash);
}

// A small, independent interpretation of the 2015 puzzle. No jQuery required.
function initPortrait() {
  const frame = document.querySelector('.portrait');
  const photo = frame.querySelector('.photo');
  const image = photo.querySelector('img');
  const play = frame.querySelector('.play');
  const controls = frame.querySelector('.controls');
  const board = frame.querySelector('.board');
  const count = frame.querySelector('.count');
  const restart = frame.querySelector('.restart');
  const exit = frame.querySelector('.exit');
  const goal = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const empty = 8;
  const row = n => Math.floor(n / 3);
  const col = n => n % 3;
  const distance = (a, b) => Math.abs(row(a) - row(b)) + Math.abs(col(a) - col(b));
  const neighbors = hole => goal.filter(i => distance(hole, i) === 1);
  let order, moves;

  // Shuffle via legal moves, avoiding immediate reversals and trivial boards.
  function shuffle() {
    order = goal.slice();
    let hole = empty;
    let previous = -1;
    for (let step = 0; step < 12; step++) {
      const next = neighbors(hole).filter(i => i !== previous);
      const from = next[Math.floor(Math.random() * next.length)];
      [order[hole], order[from]] = [order[from], order[hole]];
      previous = hole;
      hole = from;
    }
    if (order.filter((id, index) => id !== index).length < 4) {
      order = [1, 2, 5, 0, 4, 8, 3, 6, 7];
    }
  }

  const pieces = goal.slice(0, empty).map(id => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.style.backgroundImage = 'url("' + image.src + '")';
    tile.style.backgroundPosition = col(id) * 50 + '% ' + row(id) * 50 + '%';
    tile.addEventListener('click', () => move(order.indexOf(id)));
    board.appendChild(tile);
    return tile;
  });

  function draw() {
    const hole = order.indexOf(empty);
    const offset = n => 'calc(' + (n * 100) + '% + ' + n + ' * var(--g))';
    pieces.forEach((tile, id) => {
      const pos = order.indexOf(id);
      tile.style.transform = 'translate(' + offset(col(pos)) + ', ' + offset(row(pos)) + ')';
      const legal = distance(pos, hole) === 1;
      tile.setAttribute('aria-disabled', String(!legal));
      tile.tabIndex = legal ? 0 : -1;
      tile.setAttribute('aria-label', fa
        ? 'تکهٔ ' + number.format(id + 1) + '، در خانهٔ ' + number.format(pos + 1)
        : 'Tile ' + (id + 1) + ', position ' + (pos + 1));
    });
    count.textContent = number.format(moves) + (fa ? ' حرکت' : moves === 1 ? ' move' : ' moves');
  }

  function move(from) {
    const hole = order.indexOf(empty);
    if (distance(hole, from) !== 1 || board.hidden) return;
    [order[hole], order[from]] = [order[from], order[hole]];
    moves++;
    draw();
    if (order.every((id, position) => id === position)) {
      board.hidden = true;
      frame.className = 'portrait solved';
      count.textContent = fa ? 'حل شد! ' + number.format(moves) + ' حرکت' : 'Solved in ' + moves + ' moves!';
      restart.focus({ preventScroll: true });
    }
  }

  function start() {
    shuffle();
    moves = 0;
    frame.className = 'portrait playing';
    play.hidden = true;
    photo.classList.remove('ready');
    controls.hidden = board.hidden = false;
    draw();
    board.querySelector('[tabindex="0"]').focus({ preventScroll: true });
    if (controls.getBoundingClientRect().bottom > innerHeight) {
      frame.scrollIntoView({block: 'center'});
    }
  }

  function close() {
    frame.className = 'portrait';
    photo.classList.add('ready');
    controls.hidden = board.hidden = true;
    play.hidden = false;
    play.focus({ preventScroll: true });
  }

  frame.addEventListener('keydown', event => {
    if (controls.hidden) return;
    if (event.key === 'Escape') return close();
    if (board.hidden) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 3, ArrowUp: -3 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = order.indexOf(empty) + step;
    if (next >= 0 && next < 9) move(next);
  });
  play.addEventListener('click', start);
  restart.addEventListener('click', start);
  exit.addEventListener('click', close);

  const update = () => photo.style.setProperty('--size', photo.clientWidth + 'px');
  function enable() {
    if (!image.naturalWidth) return;
    update();
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(photo);
    else window.addEventListener('resize', update);
    play.hidden = false;
    photo.classList.add('ready');
  }
  if (image.complete) enable();
  else image.addEventListener('load', enable, {once: true});
}

initContact();
initCases();
initPortrait();
