const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The bar marks the part of the home page you are in
const parts = $$('#nav a[href*="/#"]').map(a => [a, $(a.hash)]).filter(x => x[1]);
if (parts.length) {
  const mark = () => parts.forEach(([a, el]) => { const r = el.getBoundingClientRect(); r.top < innerHeight * .5 && r.bottom > innerHeight * .5 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  addEventListener('scroll', mark, { passive: true }); mark();
}

// The line at the top fills up on the way down the page
const line = $('[data-progress] i');
if (line) {
  let due = 0;
  const fill = () => { due = 0; const way = document.documentElement.scrollHeight - innerHeight; line.style.transform = `scaleX(${way > 0 ? Math.min(1, Math.max(0, scrollY / way)) : 0})`; };
  const soon = () => { due ||= requestAnimationFrame(fill); };
  addEventListener('scroll', soon, { passive: true }); new ResizeObserver(soon).observe(document.body);
}

// Project pages: once the main buttons scroll away, their links stay on screen in a bar
const pbar = $('[data-pbar]');
if (pbar) {
  const go = $('.project-head .head-go'), root = document.documentElement;
  const move = () => { const on = go.getBoundingClientRect().bottom < 70; if (on === pbar.inert) { pbar.inert = !on; root.classList.toggle('has-pbar', on); } };
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
}

// Reveal: only things that start below the fold wait, so nothing is hidden on load
$$('.card-text, .feature-text, .flight > li, .about-text, .cert, .media figure').forEach(el => {
  if (!calm && el.getBoundingClientRect().top > innerHeight) el.dataset.wait = '';
});
// Section headings rise word by word
if (!calm) $$('main h2').forEach(h => {
  if (h.closest('.film, .cv, .viewer, .pcards, .related, .won') || h.getBoundingClientRect().top < innerHeight) return;
  h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="rise"><span style="--i:${i}">${w}</span></span>`).join(' ');
  h.classList.add('lift');
});
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' });
$$('[data-see], [data-wait], .lift').forEach(el => seen.observe(el));

// Pages load ahead when a link is about to be used. Chrome and Edge do it from the rules in the page head
if (!HTMLScriptElement.supports?.('speculationrules')) {
  const got = new Set([location.pathname]);
  for (const type of ['pointerover', 'touchstart']) addEventListener(type, e => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.origin !== location.origin || got.has(a.pathname) || a.pathname.startsWith('/assets/')) return;
    got.add(a.pathname); fetch(a.pathname, { priority: 'low' }).catch(() => {});
  }, { passive: true });
}

// Opening film. Loads after the page is readable; without WebGL the painted sky stays
const film = $('[data-film]');
if (film) {
  const top = $('.top'), clear = () => top.classList.toggle('clear', film.getBoundingClientRect().bottom > innerHeight * 1.02);
  addEventListener('scroll', clear, { passive: true }); clear();
  // a slow or metered connection gets the still picture
  const net = navigator.connection, light = net && (net.saveData || /2g/.test(net.effectiveType));
  if (!light && document.createElement('canvas').getContext('webgl2')) {
    const load = () => {
      ['film', 'models', 'three.min'].forEach(f => { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = new URL(`./film/${f}.js`, import.meta.url); document.head.append(l); });
      import('./film/film.js').then(m => m.start(film)).catch(() => film.classList.add('still'));
    };
    document.readyState === 'complete' ? load() : addEventListener('load', load);
  } else film.classList.add('still');
}

// The arrow in the film goes one scene further, then on to the page
const next = $('[data-film-next]');
if (next) next.onclick = e => {
  e.preventDefault();
  const from = film.offsetTop, way = film.offsetHeight - innerHeight, stop = Math.floor((scrollY - from) / way * 3 + .15) + 1;
  scrollTo({ top: stop > 3 ? from + film.offsetHeight - $('.top').offsetHeight : from + way * stop / 3, behavior: calm ? 'auto' : 'smooth' });
};

// About: the detector tries a few labels, then settles on the name
const label = $('[data-labels]');
if (label && !calm) {
  const words = label.dataset.labels.split('|');
  let i = 0;
  label.textContent = words[0];
  const t = setInterval(() => {
    label.textContent = words[++i];
    label.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    if (i === words.length - 1) clearInterval(t);
  }, 1900);
}

// Demos load when they come near the screen
const near = new IntersectionObserver(list => list.forEach(async e => {
  if (!e.isIntersecting) return;
  near.unobserve(e.target);
  const { mount } = await import(`./demos/${e.target.dataset.demo}.js`);
  mount(e.target);
}), { rootMargin: '400px' });
$$('[data-demo]').forEach(el => near.observe(el));

// Experience: a flight path that follows the scroll
const flight = $('[data-flight]');
if (flight) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'route');
  svg.setAttribute('aria-hidden', 'true');
  flight.append(svg);
  let path, done, plane, len, stops = [], ys = [];
  const build = () => {
    const w = svg.clientWidth, x0 = w * .3, x1 = w * .52;
    ys = $$(':scope > li', flight).map(li => li.offsetTop + 14);
    const pts = ys.map((y, i) => [i % 2 ? x1 : x0, y]);
    const d = pts.map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = pts[i - 1], h = (y - py) * .5;
      return `C${px} ${py + h} ${x} ${y - h} ${x} ${y}`;
    }).join('');
    svg.innerHTML = `<path class="way" d="${d}"/><path class="done" d="${d}"/>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join('')}
      <g class="plane"><path d="M0-17c2.200 0 3 3 3 6v5l15 5v4.500L3 3v8l5 3.500V17l-8-1.800L-8 17v-2.500L-3 11V3l-15 .500V-1L-3-6v-5c0-3 .800-6 3-6z"/></g>`;
    [path, done] = $$('path', svg); plane = $('.plane', svg);
    len = path.getTotalLength();
    done.style.strokeDasharray = len;
    stops = $$('circle', svg);
    move();
  };
  const move = () => {
    const r = flight.getBoundingClientRect(), last = ys[ys.length - 1];
    const y = calm ? last : Math.max(0, Math.min(last, innerHeight * .58 - r.top));
    // find the point on the path at this height
    let a = 0, b = len;
    for (let k = 0; k < 14; k++) { const m = (a + b) / 2; path.getPointAtLength(m).y < y ? a = m : b = m; }
    const p = path.getPointAtLength(a), q = path.getPointAtLength(Math.min(len, a + 2));
    const ang = a >= len - 2 ? 180 : Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90;
    done.style.strokeDashoffset = len - a;
    plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${ang})`);
    stops.forEach((c, i) => c.classList.toggle('on', ys[i] <= y + 1));
  };
  new ResizeObserver(build).observe(flight);
  let queued = false;
  addEventListener('scroll', () => {
    if (queued || calm) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; move(); });
  }, { passive: true });
}

// Short clips play while they are on screen
const clips = new IntersectionObserver(list => list.forEach(({ isIntersecting, target: v }) => { if (isIntersecting && !calm) v.play().catch(() => {}); else v.pause(); }), { threshold: .5 });
$$('video[data-clip]').forEach(v => clips.observe(v));

// Resume page: PDF or text version
const cvSwitch = $('[data-switch]');
if (cvSwitch) {
  const tabs = $$('button', cvSwitch);
  const show = b => tabs.forEach(t => { t.setAttribute('aria-pressed', t === b); document.getElementById(t.getAttribute('aria-controls')).hidden = t !== b; });
  tabs.forEach(t => { t.onclick = () => show(t); });
  show(tabs[0]);
}

// Filters on the projects and certificates pages
const filters = $('[data-filters]');
if (filters) {
  const list = $('[data-list]'), all = $('[data-show-all]');
  const showAll = () => { list.removeAttribute('data-first'); if (all) all.parentElement.hidden = true; };
  if (all) all.onclick = () => { const next = $('.later', list); showAll(); $('a:not([tabindex])', next).focus({ preventScroll: true }); };
  const items = $$('[data-list] > *'), out = $('p', filters), noun = filters.dataset.noun;
  const buttons = $$('button', filters), find = $('[data-find-box]', filters), none = $('[data-none]');
  const show = (test, text, plain) => {
    const run = () => {
      let n = 0; showAll();
      items.forEach(el => { const ok = test(el); el.hidden = !ok; el.style.display = ok ? '' : 'none'; if (ok) { n++; el.classList.add('seen'); } }); if (none) none.hidden = n > 0;
      out.textContent = `${n} ${n === 1 ? noun.replace(/s$/, '') : noun}${text || ''}`;
    };
    document.startViewTransition && !calm && !plain ? document.startViewTransition(run) : run();
  };
  const pick = v => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.value === v));
    if (find) find.value = '';
    show(el => !v || (v === 'demo' ? 'demoReady' in el.dataset : v === 'win' ? 'win' in el.dataset : el.dataset.group === v));
  };
  buttons.forEach(b => b.onclick = () => { history.replaceState(null, '', location.pathname); pick(b.dataset.value); });
  // words can match a title, a technology or anything in the summary
  if (find) find.addEventListener('input', () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean); buttons.forEach(b => b.setAttribute('aria-pressed', !words.length && !b.dataset.value));
    show(el => { const hay = el.dataset.find + ' ' + el.dataset.stack.toLowerCase(); return words.every(w => hay.includes(w)); }, '', true);
  });
  const skill = new URLSearchParams(location.search).get('skill');
  if (skill) {
    buttons.forEach(b => b.setAttribute('aria-pressed', false));
    show(el => (el.dataset.stack || '').split('|').includes(skill), ` using ${skill}`);
  }
}

// Certificate viewer
const viewer = $('#viewer');
if (viewer) {
  const [title, meta, img] = [$('h2', viewer), $('p', viewer), $('img', viewer)];
  let all = [], at = 0;
  const open = i => {
    at = (i + all.length) % all.length;
    const c = all[at];
    title.textContent = c.dataset.title || $('.cert-title', c).textContent;
    meta.textContent = c.dataset.meta || $('.cert-meta', c).innerText.replace(/\n+/g, '. ');
    img.src = c.dataset.img;
    img.alt = `Certificate: ${title.textContent}`;
    $$('[data-view]', viewer).forEach(a => { const url = c.dataset[a.dataset.view]; a.style.display = url ? '' : 'none'; a.href = url || '#'; });
  };
  document.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    // a whole competition card opens its certificate
    const c = e.target.closest('[data-cert]') || (e.target.closest('[data-open-cert]') && $('[data-cert]', e.target.closest('.pcard, .board > li')));
    if (!c) return;
    e.preventDefault();
    all = $$('[data-cert]').filter(x => !x.hidden && x.offsetParent);
    open(all.indexOf(c));
    viewer.showModal();
  });
  viewer.addEventListener('click', e => {
    if (e.target === viewer || e.target.closest('[data-close]')) viewer.close();
    const s = e.target.closest('[data-step]');
    if (s) open(at + +s.dataset.step);
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') open(at + 1);
    if (e.key === 'ArrowLeft') open(at - 1);
  });
}

// Contact dialog: opens over the current page and keeps what was typed
const contact = $('#contact-dialog'), form = $('[data-contact]');
$$('[data-contact-open]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault();
  contact.showModal();
  if (matchMedia('(hover: hover)').matches) $('#f-name').focus();
}));
let pressed = null;
contact.addEventListener('pointerdown', e => { pressed = e.target; });
contact.addEventListener('click', e => { if ((e.target === contact && pressed === contact) || e.target.closest('[data-contact-close]')) contact.close(); });
form.addEventListener('submit', async e => {
  e.preventDefault();
  const note = $('.form-note', form), send = $('button', form);
  send.disabled = true;
  note.textContent = 'Sending…';
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!r.ok) throw r;
    form.reset();
    note.textContent = 'Your message was sent. Thank you.';
  } catch {
    note.textContent = 'Your message was not sent. Please try again, or email me directly.';
  }
  send.disabled = false;
});
