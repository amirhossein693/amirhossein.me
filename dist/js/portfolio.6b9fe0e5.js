'use strict';

const fa = document.documentElement.lang === 'fa';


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
  const button = document.querySelector('.brand-toggle');
  const list = rail.querySelector('ul');
  const clone = list.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  rail.append(clone);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = false, hovering = false, touching = false;
  let frame, last, position = 0, width = list.offsetWidth;

  function tick(now) {
    const dt = Math.min(64, now - last);
    last = now;
    position = (position + dt * .036) % width;
    rail.scrollLeft = Math.round(position);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    button.dataset.paused = String(paused);
    const label = paused
      ? (fa ? 'ادامهٔ حرکت برندها' : 'Play brand carousel')
      : (fa ? 'توقف حرکت برندها' : 'Pause brand carousel');
    button.setAttribute('aria-label', label);
    button.title = label;
    if (!visible || paused || hovering || touching || document.hidden ||
        rail.matches(':focus-visible') || !width) return;
    position = rail.scrollLeft % width;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  button.hidden = false;
  button.onclick = () => { paused = !paused; sync(); };
  rail.onpointerenter = e => { hovering = e.pointerType === 'mouse'; sync(); };
  rail.onpointerleave = () => { hovering = false; sync(); };
  rail.addEventListener('touchstart', () => { touching = true; sync(); }, {passive:true});
  let resume;
  function afterTouch() {
    clearTimeout(resume);
    resume = setTimeout(() => { touching = false; sync(); }, 1600);
  }
  rail.addEventListener('touchend', afterTouch);
  rail.addEventListener('touchcancel', afterTouch);
  rail.onfocus = rail.onblur = sync;
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  new ResizeObserver(() => { width = list.offsetWidth; sync(); }).observe(list);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(rail);
  sync();
}
initBrandRail();
