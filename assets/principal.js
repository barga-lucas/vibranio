const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.main-nav');
const mobile = matchMedia('(max-width: 760px)');

if (toggle && menu) {
  const closeMenu = () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    closeMenu();
    // El foco acompaña al destino; no queda dentro del menú que acaba de ocultarse.
    const section = document.getElementById(link.hash.slice(1));
    if (mobile.matches && section) {
      section.setAttribute('tabindex', '-1');
      section.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  mobile.addEventListener('change', closeMenu);
  // Sin JS (o si falla el módulo) los enlaces de navegación siguen visibles.
  document.documentElement.classList.add('nav-ready');
}

const bar = document.querySelector('.mobile-action');
const hero = document.querySelector('.hero');
const footer = document.querySelector('.closing');
const header = document.querySelector('.site-header');
const sections = [...document.querySelectorAll('#complejo, #gimnasio, #salud, #visitanos')];
const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
let scheduled = false;

function updateNavigation() {
  scheduled = false;
  const top = header.getBoundingClientRect().bottom + 100;
  const current = sections.findLast(section => section.getBoundingClientRect().top <= top);
  for (const link of links) {
    if (link.hash === `#${current?.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  if (!bar || !hero || !footer) return;
  const visible = mobile.matches && hero.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom && footer.getBoundingClientRect().top > innerHeight;
  bar.hidden = !visible;
  const area = current?.id;
  for (const action of bar.querySelectorAll('.btn')) {
    action.hidden = area === 'gimnasio' || area === 'salud'
      ? action.dataset.quick !== area
      : !action.hasAttribute('data-reservas-url');
  }
  bar.dataset.area = area ?? 'complejo';
}

function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateNavigation);
}
addEventListener('scroll', scheduleUpdate, { passive: true });
addEventListener('resize', scheduleUpdate);
addEventListener('pageshow', scheduleUpdate);
document.fonts.ready.then(scheduleUpdate);
updateNavigation();
