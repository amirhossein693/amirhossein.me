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

initContact();
initCases();
