'use strict';

const fa = document.documentElement.lang === 'fa';


function initContact() {
  const button = document.querySelector('.copy');
  const feedback = document.querySelector('.copied');
  const reveal = document.querySelector('.reveal-email');
  const address = () => ['amirhossein693', ['gmail', 'com'].join('.')].join('@');
  function showAddress() {
    if (!reveal.isConnected) return;
    const link = document.createElement('a');
    link.href = 'mailto:' + address();
    link.textContent = address();
    reveal.replaceWith(link);
    link.focus();
  }
  reveal.hidden = false;
  reveal.addEventListener('click', showAddress);
  if (!navigator.clipboard?.writeText) return;
  button.hidden = false;
  let clear;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address());
      feedback.textContent = fa ? 'کپی شد.' : 'Copied.';
    } catch {
      showAddress();
      feedback.textContent = fa ? 'نشانی را انتخاب و کپی کنید.' : 'Select the address and copy it manually.';
    }
    clearTimeout(clear);
    clear = setTimeout(() => { feedback.textContent = ''; }, 3200);
  });
}

function initCases() {
  if (!window.HTMLDialogElement) return;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby','project-title');
  dialog.innerHTML = '<header><h2 id="project-title"></h2><button autofocus type="button">×</button></header><div class="reader"></div>';
  document.body.append(dialog);
  const reader = dialog.querySelector('.reader');
  const close = dialog.querySelector('button');
  close.setAttribute('aria-label',fa ? 'بستن' : 'Close');
  close.onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  };
  function show(card) {
    if (!card?.classList.contains('case')) return;
    dialog.querySelector('h2').textContent = card.querySelector('.case-name span').textContent;
    reader.replaceChildren(...Array.from(card.querySelectorAll('.visual,.role,.lead,.story'), n => n.cloneNode(true)));
    reader.querySelector(".visual")?.style.removeProperty("--depth");
    dialog.dataset.project = card.id;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.dispatchEvent(new CustomEvent('projectopen',{bubbles:true}));
  }
  for (const card of document.querySelectorAll('.case')) {
    const trigger = card.querySelector('summary');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.onclick = event => {event.preventDefault(); show(card)};
  }
  for (const link of document.querySelectorAll('.mini-project')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const title = link.querySelector('strong').textContent;
      const description = link.querySelector('span').textContent;
      const image = new Image();
      image.className = 'full-project';
      image.alt = title + ' — ' + description;
      image.src = link.href;
      dialog.querySelector('h2').textContent = title;
      dialog.dataset.project = 'more';
      const content = link.nextElementSibling.content.cloneNode(true);
      reader.replaceChildren(content, image);
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.dispatchEvent(new CustomEvent('projectopen', {bubbles:true}));
    });
  }
  const reveal = () => show(document.getElementById(location.hash.slice(1)));
  window.addEventListener('hashchange',reveal);
  dialog.onclose = () => {
    if(location.hash.slice(1) === dialog.dataset.project) history.replaceState(null,'',location.pathname+location.search);
  };
  reveal();
}
initContact();
initCases();

function initBrandRail() {
  const rail = document.getElementById('brand-rail');
  const list = rail.querySelector('ul');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Keep the original in the middle so either direction is available immediately.
  for (const side of ['before', 'after']) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    list[side](copy);
  }
  let width = list.offsetWidth;
  let position = 0, pointer = null, lastX, lastTime, frame, resume;
  let visible = false, hovering = false, resting = false;

  function move(delta) {
    if (!width) return;
    position = ((position + delta) % width + width) % width;
    rail.scrollLeft = width + position;
  }

  function tick(now) {
    move(Math.min(64, now - lastTime) * .036);
    lastTime = now;
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || reduced.matches || document.hidden || resting || hovering ||
        pointer !== null || rail.matches(':focus-visible')) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function rest() {
    resting = true;
    sync();
    clearTimeout(resume);
    resume = setTimeout(() => { resting = false; sync(); }, 1800);
  }

  rail.onpointerenter = e => { hovering = e.pointerType === 'mouse'; sync(); };
  rail.onpointerleave = () => { hovering = false; sync(); };
  rail.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || pointer !== null) return;
    rail.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    lastX = e.clientX;
    rail.classList.add('dragging');
    sync();
  };
  rail.onpointermove = e => {
    if (pointer !== e.pointerId) return;
    move(lastX - e.clientX);
    lastX = e.clientX;
  };
  function release(e) {
    if (pointer !== e.pointerId) return;
    pointer = null;
    rail.classList.remove('dragging');
    rest();
  }
  rail.onpointerup = rail.onpointercancel = rail.onlostpointercapture = release;
  rail.addEventListener('wheel', e => {
    const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
    if (!dx || e.ctrlKey || (!e.shiftKey && Math.abs(dx) < Math.abs(e.deltaY))) return;
    e.preventDefault();
    move(dx * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rail.clientWidth : 1));
    rest();
  }, {passive:false});
  rail.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    move(list.firstElementChild.offsetWidth * (e.key === 'ArrowLeft' ? -1 : 1));
  };
  rail.onfocus = rail.onblur = sync;
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new ResizeObserver(() => {
    const next = list.offsetWidth;
    position *= next / (width || 1);
    width = next;
    move(0);
  }).observe(list);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(rail);
  move(0);
}
initBrandRail();

// The current role began in Aban 1403. Count elapsed Persian calendar months.
function updateTenure() {
  const format = new Intl.DateTimeFormat('en-u-ca-persian', {
    year:'numeric', month:'numeric', timeZone:'Asia/Tehran'
  });
  if (format.resolvedOptions().calendar !== 'persian') return;
  const parts = Object.fromEntries(format.formatToParts().map(p => [p.type,p.value]));
  const elapsed = (Number(parts.year) - 1403) * 12 + Number(parts.month) - 8;
  if (!(elapsed > 0)) return;
  const unit = (value, label, persian) => fa
    ? value.toLocaleString('fa-IR') + ' ' + persian
    : value + ' ' + label + (value === 1 ? '' : 's');
  const years = Math.floor(elapsed / 12);
  const months = elapsed % 12;
  document.getElementById('current-tenure').textContent = [
    years && unit(years, 'year', 'سال'),
    months && unit(months, 'month', 'ماه')
  ].filter(Boolean).join(fa ? ' و ' : ' ');
}
updateTenure();
