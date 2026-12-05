/* AERA — cinematic product tour.
   Opens from any element with [data-film]. Without JavaScript the link
   still scrolls to the on-page tour (#tour). */
(() => {
  'use strict';
  const openers = document.querySelectorAll('[data-film]');
  if (!openers.length) return;

  const S = 'assets/shots/';
  const img = (name, alt, small = true) => ({ src: S + name + '.webp', srcset: small ? `${S}${name}-800.webp 800w, ${S}${name}.webp 1440w` : '', alt });

  /* Every scene uses a real AERA screenshot and copy that the rest of the site
     already states. --ox/--oy: where the camera looks; s0 -> s1: the push-in. */
  const SCENES = [
    { kind: 'center intro', eye: 'A short tour', title: 'Meet AERA.',
      body: 'A calm browser for Windows. Tabs live on the side, the address bar steps back, and the page you came for gets the whole window.',
      cam: { ox: '50%', oy: '30%', s0: 1.0, s1: 1.06, ms: 12000 }, glow: 'rgb(110 120 220 / 0.30)', gy: '70%', gx: '50%',
      shot: img('newtab', 'AERA’s new tab with a large clock, shortcuts and widgets.') },
    { eye: 'New tab', title: 'A new tab you’ll want to look at.',
      body: 'A large clock, your shortcuts and a few quiet widgets for the weather, what’s playing and a quick note.',
      cam: { ox: '50%', oy: '26%', s0: 1.02, s1: 1.42 }, glow: 'rgb(110 125 210 / 0.26)',
      shot: img('newtab', 'The new tab: clock, search box, shortcut tiles, and weather, now playing and note widgets.') },
    { eye: 'Tabs', title: 'Tabs on the side. Nothing in the way.',
      body: 'There’s no tab strip and no long address bar. Tabs wait in a slim rail on the left. Point at it and they slide out, then get out of the way.',
      cam: { ox: '0%', oy: '40%', s0: 1.0, s1: 1.08 }, glow: 'rgb(130 140 160 / 0.22)',
      shot: img('mood-graphite', 'A quiet new tab with the tab rail closed.'),
      layer: { cls: 'layer-rail', src: S + 'tab-rail.webp', alt: 'The same tab rail opened, listing open tabs.' } },
    { eye: 'Command palette', keys: ['Ctrl', 'K'], title: 'One box for everything.',
      body: 'Tabs, actions, settings and history in one place. Type a few letters and press Enter.',
      cam: { ox: '50%', oy: '42%', s0: 1.0, s1: 1.5 }, glow: 'rgb(90 110 200 / 0.26)',
      shot: img('palette', 'The command palette listing an open tab, actions such as Split view and New tab, and Library shortcuts.') },
    { eye: 'Make it yours', title: 'Gradients, wallpapers, even snow.',
      body: 'Choose a soft gradient, a built-in wallpaper or your own photo. Add snowfall if it’s that time of year.',
      cam: { ox: '50%', oy: '35%', s0: 1.0, s1: 1.12, ms: 10000 }, glow: 'rgb(150 120 200 / 0.24)',
      cycle: [img('mood-snow', 'A winter night wallpaper with snowfall on the new tab.'), img('mood-dusk', 'A dusk gradient behind the new tab.'), img('gradients', 'Gradient settings with several soft presets.')] },
    { eye: 'Liquid Glass', title: 'Made of glass and light.',
      body: 'The window frame and the new tab are glass. Your Windows desktop shows through, softly blurred, while web pages stay sharp.',
      note: 'The translucent window needs Windows 11 version 22H2 or newer.',
      cam: { ox: '52%', oy: '46%', s0: 1.0, s1: 1.38 }, glow: 'rgb(120 150 230 / 0.28)',
      shot: img('glass', 'Liquid Glass settings with blur set to Strong and sliders for opacity and reflections.') },
    { eye: 'Privacy', title: 'Quiet by default.',
      body: 'Ads and trackers are blocked from the first launch with Ghostery’s open-source engine. Background tabs fall asleep, and your history stays on your computer.',
      note: 'Profile name blurred.',
      card: true, cam: { ox: '50%', oy: '40%', s0: 1.0, s1: 1.1 }, glow: 'rgb(100 170 150 / 0.2)',
      shot: { src: S + 'ob-quiet-crop.webp', srcset: '', alt: 'The setup step where ad and tracker blocking is switched on.' } },
    { eye: 'AI beside the page', keys: ['Ctrl', 'Shift', 'Space'], title: 'Ask about anything on the page.',
      body: 'Open Claude, ChatGPT, Gemini or Perplexity next to any page. Pick a part of the page and ask about it.',
      note: 'AERA has no AI model of its own. It opens the assistant you choose, signed in with your own account.',
      glow: 'rgb(140 120 220 / 0.24)',
      pair: [
        { src: S + 'ai-pick-crop.webp', alt: 'Picking a part of a page with the element inspector.', cap: 'Pick anything' },
        { src: S + 'ai-panel-crop.webp', alt: 'The picked element attached in the AI panel.', cap: 'Ask about it' }
      ] },
    { eye: 'Library', title: 'Everything in one place.',
      body: 'History, bookmarks, downloads and passwords live together in the Library, and you can bring them over from Chrome.',
      cam: { ox: '50%', oy: '40%', s0: 1.0, s1: 1.3 }, glow: 'rgb(150 150 160 / 0.2)',
      shot: img('library', 'The Library window showing today’s history, with sections for bookmarks, downloads and import.') },
    { kind: 'center finale', eye: 'Free for Windows 10 and 11', title: 'Your next browser.',
      body: 'No account, no ads, no paid tiers. AERA keeps itself up to date.', glow: 'rgb(110 130 240 / 0.3)', gx: '50%', gy: '45%' }
  ];
  const N = SCENES.length;
  const SCENE_MS = 7000;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = n => String(n).padStart(2, '0');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = d => `<svg viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
  const I = {
    x: icon('<path d="M5 5l10 10M15 5 5 15"/>'),
    l: icon('<path d="M16 10H4M8.5 5.5 4 10l4.5 4.5"/>'),
    r: icon('<path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5"/>'),
    play: '<svg class="i-play" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5.5v9l7-4.5z" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg class="i-pause" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5.5v9M12.5 5.5v9"/></svg>'
  };

  /* ---- Build ------------------------------------------------------------ */
  const imgTag = (o, extra = '') =>
    `<img data-src="${o.src}"${o.srcset ? ` data-srcset="${o.srcset}" sizes="(max-width: 760px) 100vw, 66vw"` : ''} alt="${esc(o.alt)}" decoding="async" draggable="false"${extra}>`;

  const words = t => t.split(' ').map((w, k) => `<span class="w"><span style="--k:${k}">${esc(w)}</span></span>`).join(' ');

  const sceneHTML = (s, i) => {
    const kind = s.kind || '';
    const st = [`--glow:${s.glow || 'transparent'}`];
    if (s.gx) st.push(`--gx:${s.gx}`);
    if (s.gy) st.push(`--gy:${s.gy}`);
    if (s.cam) {
      st.push(`--ox:${s.cam.ox}`, `--oy:${s.cam.oy}`, `--s0:${s.cam.s0}`, `--s1:${s.cam.s1}`);
      if (s.cam.ms) st.push(`--cam-ms:${s.cam.ms}ms`);
    }
    const keys = s.keys ? s.keys.map(k => `<kbd>${k}</kbd>`).join('') : '';
    const eye = kind.includes('finale') ? `<span>${esc(s.eye)}</span>`
      : `<span class="n">${pad(i)}</span><span class="bar"></span><span>${esc(s.eye)}</span>${keys}`;
    let vis = '';
    if (s.pair) {
      vis = `<div class="frame wide-m"><div class="pair">${s.pair.map((p, k) =>
        `<figure>${imgTag(p).replace('<img', '<img class="is-ready"')}<figcaption><b>${k + 1}</b>${esc(p.cap)}</figcaption></figure>`).join('')}</div></div>`;
    } else if (s.cycle) {
      vis = `<div class="frame"><div class="cam cycle">${s.cycle.map(c => imgTag(c)).join('')}</div></div>`;
    } else if (s.shot) {
      vis = `<div class="frame${s.card ? ' card' : ''}"><div class="cam">${imgTag(s.shot)}</div>${s.layer
        ? `<div class="layer ${s.layer.cls}">${imgTag({ src: s.layer.src, alt: s.layer.alt })}</div>` : ''}</div>`;
    }
    const finale = kind.includes('finale');
    const copy = `<div class="sc-copy">
        ${finale ? '<span class="brand-mark finale-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#mark"/></svg></span>' : ''}
        <p class="sc-eye">${eye}</p>
        <h2 class="sc-title" id="film-t${i}">${words(s.title)}</h2>
        <p class="sc-body">${esc(s.body)}</p>
        ${s.note ? `<p class="sc-note">${esc(s.note)}</p>` : ''}
        ${finale ? `<div class="sc-actions">
          <a class="f-cta primary" href="#download" data-download data-film-dl><svg viewBox="0 0 16 16" aria-hidden="true"><use href="#i-win"/></svg>Download for Windows</a>
          <button class="f-cta ghost" type="button" data-film-close>Back to the site</button>
        </div>
        <p class="sc-meta">Windows 10 and 11, 64-bit</p>` : ''}
      </div>`;
    return `<section class="scene ${kind}" style="${st.join(';')}" role="group" aria-roledescription="scene" aria-label="${i + 1} of ${N}" aria-labelledby="film-t${i}" data-i="${i}">
      ${copy}
      ${finale ? '' : `<div class="sc-vis">${vis}</div>`}
    </section>`;
  };

  const film = document.createElement('div');
  film.className = 'film';
  film.id = 'film';
  film.hidden = true;
  film.tabIndex = -1;
  film.setAttribute('role', 'dialog');
  film.setAttribute('aria-modal', 'true');
  film.setAttribute('aria-label', 'AERA product tour');
  film.innerHTML = `
    <header class="film-top film-ui">
      <div class="film-brand"><span class="brand-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#mark"/></svg></span>AERA <span>Tour</span></div>
      <ol class="film-prog" aria-label="Scenes">${SCENES.map((s, i) =>
        `<li><button type="button" data-go="${i}" aria-label="Scene ${i + 1}: ${esc(s.eye)}"></button><i></i></li>`).join('')}</ol>
      <span class="film-count" aria-hidden="true"><b data-film-n>01</b> / ${pad(N)}</span>
      <button class="film-btn film-x" type="button" data-film-close aria-label="Close tour">${I.x}</button>
    </header>
    <div class="film-stage">${SCENES.map(sceneHTML).join('')}</div>
    <footer class="film-ctrl film-ui">
      <p class="film-hint"><kbd>←</kbd><kbd>→</kbd> to move, <kbd>Esc</kbd> to close</p>
      <div class="film-nav">
        <button class="film-btn film-prev" type="button" aria-label="Previous scene">${I.l}</button>
        <button class="film-btn film-play" type="button" aria-label="Play automatically" aria-pressed="false">${I.play}${I.pause}</button>
        <button class="film-btn film-next" type="button"><span data-next-label>Next</span>${I.r}</button>
      </div>
    </footer>
    <p class="film-sr" aria-live="polite" data-film-live></p>`;
  document.body.appendChild(film);

  const $ = (s, r = film) => r.querySelector(s);
  const $$ = (s, r = film) => Array.from(r.querySelectorAll(s));
  const scenes = $$('.scene');
  const segs = $$('.film-prog li');
  const prevBtn = $('.film-prev'), nextBtn = $('.film-next'), playBtn = $('.film-play');
  const nextLabel = $('[data-next-label]'), countEl = $('[data-film-n]'), live = $('[data-film-live]');
  const stage = $('.film-stage');

  let cur = -1, isOpen = false, opener = null, scrollY = 0, playing = false, timer = 0, cycleTimer = 0, pushed = false, busy = false;

  /* ---- Images: load the current scene and its neighbours only ------------ */
  const load = i => {
    const sc = scenes[i];
    if (!sc) return;
    $$('img[data-src]', sc).forEach(im => {
      if (im.dataset.srcset) im.srcset = im.dataset.srcset;
      im.src = im.dataset.src;
      im.removeAttribute('data-src');
      const ready = () => im.classList.add('is-ready');
      if (im.complete && im.naturalWidth) ready(); else { im.addEventListener('load', ready, { once: true }); im.addEventListener('error', ready, { once: true }); }
    });
  };

  /* ---- Scene changes ----------------------------------------------------- */
  const runCycle = sc => {
    clearInterval(cycleTimer);
    const imgs = $$('.cycle img', sc);
    if (!imgs.length) return;
    let k = 0;
    imgs.forEach((im, j) => im.classList.toggle('is-cur', j === 0));
    if (reduced.matches) return;
    cycleTimer = setInterval(() => {
      k = (k + 1) % imgs.length;
      imgs.forEach((im, j) => im.classList.toggle('is-cur', j === k));
    }, 2300);
  };

  const go = (i, dir) => {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur) return;
    dir = dir || (i > cur ? 1 : -1);
    film.style.setProperty('--dir', dir);
    const old = scenes[cur];
    if (old) {
      old.style.setProperty('--dir', dir);
      old.classList.remove('is-on');
      old.classList.add('is-leaving');
      setTimeout(() => old.classList.remove('is-leaving'), 700);
    }
    cur = i;
    const sc = scenes[i];
    sc.style.setProperty('--dir', dir);
    sc.classList.remove('is-leaving');
    load(i); load(i + 1); load(i - 1);
    void sc.offsetWidth; // let the entering scene start from its "before" state
    sc.classList.add('is-on');
    runCycle(sc);
    segs.forEach((li, k) => { li.classList.toggle('is-done', k < i); li.classList.toggle('is-on', k === i); });
    $$('.film-prog button').forEach((b, k) => b.toggleAttribute('aria-current', k === i));
    countEl.textContent = pad(i + 1);
    prevBtn.disabled = i === 0;
    const last = i === N - 1;
    nextLabel.textContent = last ? 'Close' : (i === 0 ? 'Start' : 'Next');
    nextBtn.setAttribute('aria-label', last ? 'Close tour' : 'Next scene');
    live.textContent = `Scene ${i + 1} of ${N}: ${SCENES[i].title}`;
    if (last && playing) setPlaying(false);
    schedule();
  };
  const next = () => (cur === N - 1 ? close() : go(cur + 1, 1));
  const prev = () => go(cur - 1, -1);

  /* ---- Optional auto-play (off until the viewer presses Play) ------------- */
  const schedule = () => {
    clearTimeout(timer);
    if (!playing || !isOpen) return;
    // restart the progress fill
    const fill = segs[cur] && segs[cur].querySelector('i');
    if (fill) { fill.style.animation = 'none'; void fill.offsetWidth; fill.style.animation = ''; }
    timer = setTimeout(() => (cur < N - 1 ? go(cur + 1, 1) : setPlaying(false)), SCENE_MS);
  };
  const setPlaying = on => {
    playing = on;
    film.classList.toggle('is-playing', on);
    playBtn.setAttribute('aria-pressed', String(on));
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play automatically');
    if (on && cur === N - 1) go(0, 1); else schedule();
  };
  film.style.setProperty('--scene-ms', SCENE_MS + 'ms');

  /* ---- Open / close ------------------------------------------------------ */
  const others = () => Array.from(document.body.children).filter(el => el !== film && !el.classList.contains('toast') && el.tagName !== 'SCRIPT');

  const rectClip = r => {
    const w = innerWidth, h = innerHeight;
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, w - r.right)}px ${Math.max(0, h - r.bottom)}px ${Math.max(0, r.left)}px round 999px)`;
  };

  function open(from) {
    if (isOpen || busy) return;
    isOpen = true;
    opener = from || document.activeElement;
    scrollY = window.scrollY;
    if (window.AERA_closeMenu) window.AERA_closeMenu();

    // the last scene downloads whatever the page resolved (auto-detected release)
    const pageDl = document.querySelector('.hero [data-download]') || document.querySelector('[data-download]:not([data-film-dl])');
    const dl = $('[data-film-dl]');
    if (pageDl && dl) { dl.href = pageDl.href; if (pageDl.target) dl.target = pageDl.target; }

    document.documentElement.classList.add('film-open');
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    if (sbw > 0) document.body.style.paddingRight = sbw + 'px';
    others().forEach(el => { el.inert = true; el.setAttribute('data-film-inert', ''); });

    film.hidden = false;
    film.classList.add('is-opening');
    scenes.forEach(s => s.classList.remove('is-on', 'is-leaving'));
    cur = -1;
    load(0); load(1);

    try { history.pushState({ aeraFilm: 1 }, ''); pushed = true; } catch (_) { pushed = false; }

    const start = () => { film.classList.remove('is-opening'); go(0, 1); film.focus({ preventScroll: true }); };
    if (!reduced.matches && from && film.animate) {
      const r = from.getBoundingClientRect();
      const a = film.animate(
        [{ clipPath: rectClip(r), opacity: 0.6 }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }],
        { duration: 750, easing: 'cubic-bezier(0.7, 0, 0.2, 1)' });
      setTimeout(start, 380);
      a.onfinish = () => {};
    } else {
      film.animate && film.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
      start();
    }
  }

  function close(fromPop) {
    if (!isOpen || busy) return;
    busy = true;
    setPlaying(false);
    clearInterval(cycleTimer);
    const finish = () => {
      film.hidden = true;
      scenes.forEach(s => s.classList.remove('is-on', 'is-leaving'));
      cur = -1;
      document.documentElement.classList.remove('film-open');
      document.body.style.paddingRight = '';
      document.querySelectorAll('[data-film-inert]').forEach(el => { el.inert = false; el.removeAttribute('data-film-inert'); });
      window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' });
      isOpen = false; busy = false;
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    };
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (_) {} } else pushed = false;

    const r = opener && opener.getBoundingClientRect ? opener.getBoundingClientRect() : null;
    const onScreen = r && r.bottom > 0 && r.top < innerHeight && r.width;
    if (!reduced.matches && film.animate) {
      const frames = onScreen
        ? [{ clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }, { clipPath: rectClip(r), opacity: 0.4 }]
        : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.02)' }];
      const a = film.animate(frames, { duration: onScreen ? 600 : 350, easing: 'cubic-bezier(0.7, 0, 0.2, 1)' });
      a.onfinish = finish;
    } else finish();
  }

  window.addEventListener('popstate', () => { if (isOpen && pushed) { pushed = false; close(true); } });

  openers.forEach(a => a.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(a);
  }));

  /* ---- Controls ---------------------------------------------------------- */
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);
  playBtn.addEventListener('click', () => setPlaying(!playing));
  film.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { go(+g.dataset.go); return; }
    if (e.target.closest('[data-film-close]')) { close(); return; }
    if (e.target.closest('[data-film-dl]')) {
      // leave the download to the page's own handler (toast + SmartScreen hint)
      if (playing) setPlaying(false);
    }
  });

  film.addEventListener('keydown', e => {
    if (!isOpen) return;
    const k = e.key;
    if (k === 'Escape') { e.preventDefault(); close(); return; }
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); if (cur < N - 1) go(cur + 1, 1); return; }
    if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); prev(); return; }
    if (k === 'Home') { e.preventDefault(); go(0, -1); return; }
    if (k === 'End') { e.preventDefault(); go(N - 1, 1); return; }
    if (k === ' ' && !e.target.closest('button, a')) { e.preventDefault(); if (cur < N - 1) go(cur + 1, 1); return; }
    if (k === 'Tab') { // keep focus inside the tour
      const f = $$('button:not([disabled]), a[href]').filter(el => el.offsetParent !== null && !el.closest('.scene:not(.is-on)'));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === film)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // pause auto-play while the window is hidden or the pointer holds a scene
  document.addEventListener('visibilitychange', () => {
    if (!isOpen || !playing) return;
    if (document.hidden) { clearTimeout(timer); film.classList.add('is-held'); }
    else { film.classList.remove('is-held'); schedule(); }
  });

  /* ---- Swipe / drag ------------------------------------------------------ */
  let sx = 0, sy = 0, dx = 0, drag = false, axis = '';
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    drag = true; axis = ''; sx = e.clientX; sy = e.clientY; dx = 0;
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (!axis && Math.hypot(mx, my) > 8) {
      axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
      if (axis === 'x') { try { stage.setPointerCapture(e.pointerId); } catch (_) {} stage.classList.add('is-dragging'); scenes[cur] && scenes[cur].classList.add('is-dragged'); }
    }
    if (axis !== 'x') return;
    dx = mx;
    // resist at the ends
    const edge = (cur === 0 && dx > 0) || (cur === N - 1 && dx < 0);
    const shown = edge ? dx * 0.15 : dx * 0.45;
    scenes[cur] && scenes[cur].style.setProperty('--drag', (reduced.matches ? 0 : shown) + 'px');
  });
  const endDrag = () => {
    if (!drag) return;
    drag = false;
    stage.classList.remove('is-dragging');
    const sc = scenes[cur];
    if (sc) { sc.classList.remove('is-dragged'); sc.style.removeProperty('--drag'); }
    if (axis === 'x' && Math.abs(dx) > Math.min(70, innerWidth * 0.12)) {
      if (dx < 0 && cur < N - 1) go(cur + 1, 1);
      else if (dx > 0 && cur > 0) go(cur - 1, -1);
    }
    axis = ''; dx = 0;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);

  // trackpads and mouse wheels: one gesture = one scene
  let wheelLock = 0;
  film.addEventListener('wheel', e => {
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 24 || Date.now() < wheelLock) return;
    wheelLock = Date.now() + 900;
    if (d > 0 && cur < N - 1) go(cur + 1, 1); else if (d < 0) prev();
  }, { passive: false });

  // keep the tour sized after rotation; nothing is measured in JS, but iOS
  // sometimes leaves the old viewport, so nudge a reflow
  window.addEventListener('orientationchange', () => { if (isOpen) setTimeout(() => { void film.offsetHeight; }, 250); });

  // allow deep link: tryaera.app/#tour-film
  if (location.hash === '#tour-film') { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => open(null), 300); }
})();
