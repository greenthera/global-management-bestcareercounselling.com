document.querySelector('#print').addEventListener('click', () => window.print());

const links = [...document.querySelectorAll('nav a')];
function updateSection() {
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? links.at(-1) : links.filter(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= 125
  ).pop() || links[0];
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('resize', updateSection);
updateSection();

const toggle = document.querySelector('#menu-toggle');
const menu = document.querySelector('#site-menu');
const mobile = window.matchMedia('(max-width: 740px)');
toggle.hidden = false;

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => {
  setMenu(toggle.getAttribute('aria-expanded') !== 'true');
});

function dismissMenu(event) {
  if (!toggle.contains(event.target) && !menu.contains(event.target)) setMenu(false);
}
document.addEventListener('click', dismissMenu);
document.addEventListener('focusin', dismissMenu);
menu.addEventListener('click', event => {
  if (event.target.closest('a, button')) setMenu(false);
}, true);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
mobile.addEventListener('change', () => setMenu(false));
