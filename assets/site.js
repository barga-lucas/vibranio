const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.main-nav');
const closeMenu = () => { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); menu.classList.toggle('open', open); });
menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); toggle.focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.site-header')) closeMenu(); });
const bar = document.querySelector('.mobile-action');
const hero = document.querySelector('.hero');
const footer = document.querySelector('.closing');
let heroOut = false;
let footerNear = false;
const syncBar = () => { bar.hidden = !(heroOut && !footerNear); };
new IntersectionObserver(([entry]) => {
  heroOut = !entry.isIntersecting && entry.boundingClientRect.top < 0;
  syncBar();
}).observe(hero);
new IntersectionObserver(([entry]) => {
  footerNear = entry.isIntersecting || entry.boundingClientRect.top < 0;
  syncBar();
}).observe(footer);
