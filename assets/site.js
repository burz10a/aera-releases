/* AERA site: navigation, reveal on scroll, small helpers. Shared by every page. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const nav = $('#nav');
  if (!nav) return;

  /* Border under the bar once the page scrolls */
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 8);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* Desktop dropdowns: hover with a small grace period, click and keyboard */
  const items = $$('.menu-item.has-drop');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const close = (except) => items.forEach(it => {
    if (it === except) return;
    it.classList.remove('is-open');
    $('.menu-link', it).setAttribute('aria-expanded', 'false');
  });
  items.forEach(it => {
    const btn = $('.menu-link', it);
    let t = 0;
    const open = () => { clearTimeout(t); close(it); it.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); };
    const shut = () => { t = setTimeout(() => { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }, 140); };
    btn.addEventListener('click', e => { e.preventDefault(); it.classList.contains('is-open') ? (it.classList.remove('is-open'), btn.setAttribute('aria-expanded', 'false')) : open(); });
    it.addEventListener('pointerenter', e => { if (hover.matches && e.pointerType === 'mouse') open(); });
    it.addEventListener('pointerleave', e => { if (hover.matches && e.pointerType === 'mouse') shut(); });
    it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget)) { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(); const f = $('.drop a', it); f && f.focus(); } });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.menu-item')) close(); });

  /* Mobile menu */
  const toggle = $('#nav-toggle');
  const setMenu = (on) => {
    nav.classList.toggle('is-open', on);
    document.body.classList.toggle('menu-open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  };
  toggle && toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('.m-menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); setMenu(false); } });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  window.AERA_closeMenu = () => { close(); setMenu(false); };

  /* Reveal on scroll */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }) : null;
  $$('[data-reveal]').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
