(() => {
  const d = document;
  d.documentElement.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header shadow + back to top */
  const header = d.querySelector('.site-header');
  const toTop = d.querySelector('.to-top');
  const onScroll = () => {
    const y = scrollY;
    header && header.classList.toggle('is-scrolled', y > 8);
    toTop && toTop.classList.toggle('show', y > 900);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* desktop mega menu: hover with intent + click + keyboard */
  const items = [...d.querySelectorAll('.nav-item.has-mega')];
  const closeAll = (except) => items.forEach(i => { if (i !== except) { i.classList.remove('is-open'); i.querySelector('.nav-link').setAttribute('aria-expanded', 'false'); } });
  items.forEach(item => {
    const btn = item.querySelector('.nav-link');
    let t;
    const open = () => { clearTimeout(t); closeAll(item); item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { t = setTimeout(() => { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }, 160); };
    item.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) open(); });
    item.addEventListener('mouseleave', () => { if (matchMedia('(hover:hover)').matches) close(); });
    btn.addEventListener('click', (e) => { e.preventDefault(); item.classList.contains('is-open') ? (item.classList.remove('is-open'), btn.setAttribute('aria-expanded', 'false')) : open(); });
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
  });
  d.addEventListener('click', (e) => { if (!e.target.closest('.nav-item')) closeAll(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeAll(); closeMenu(); } });

  /* mobile drawer */
  const burger = d.querySelector('.burger');
  const closeMenu = () => { d.body.classList.remove('menu-open'); burger && burger.setAttribute('aria-expanded', 'false'); };
  burger && burger.addEventListener('click', () => {
    const open = !d.body.classList.contains('menu-open');
    d.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  d.querySelectorAll('.drawer a').forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('resize', () => { if (innerWidth > 1260) closeMenu(); });

  /* reveal on scroll */
  const rv = d.querySelectorAll('.rv, .hero');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((ents) => ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  /* count-up stats */
  const nums = d.querySelectorAll('[data-count]');
  if (nums.length && 'IntersectionObserver' in window && !reduce) {
    const io2 = new IntersectionObserver((ents) => ents.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, start = +(el.dataset.from || 0), t0 = performance.now(), dur = 1400;
      const step = (t) => { const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(start + (end - start) * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); io2.unobserve(el);
    }), { threshold: .6 });
    nums.forEach(n => io2.observe(n));
  }

  /* lightbox */
  const lb = d.getElementById('lb');
  if (lb) {
    const img = lb.querySelector('img'), cnt = lb.querySelector('.lb__count'), openLink = lb.querySelector('.lb__open');
    let list = [], idx = 0, lastFocus;
    const show = (i) => {
      idx = (i + list.length) % list.length;
      const a = list[idx];
      img.src = a.getAttribute('href');
      img.alt = a.querySelector('img')?.alt || '';
      cnt.textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : '';
      openLink.href = a.getAttribute('href');
      lb.querySelectorAll('.lb__nav').forEach(b => b.hidden = list.length < 2);
      const n = list[(idx + 1) % list.length]; if (n) { const pre = new Image(); pre.src = n.getAttribute('href'); }
    };
    const open = (a) => {
      const grp = a.dataset.group;
      list = [...d.querySelectorAll(`a.g[data-group="${grp}"]`)];
      lastFocus = a; lb.classList.add('open'); d.body.style.overflow = 'hidden';
      show(list.indexOf(a)); lb.querySelector('.lb__close').focus();
    };
    const close = () => { lb.classList.remove('open'); d.body.style.overflow = ''; img.src = ''; lastFocus && lastFocus.focus(); };
    d.addEventListener('click', (e) => { const a = e.target.closest('a.g'); if (a) { e.preventDefault(); open(a); } });
    lb.querySelector('.lb__close').addEventListener('click', close);
    lb.querySelector('.lb__bg').addEventListener('click', close);
    lb.querySelector('.lb__prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb__next').addEventListener('click', () => show(idx + 1));
    lb.querySelector('.lb__stage').addEventListener('click', (e) => { if (e.target === e.currentTarget) close(); });
    d.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let sx = null;
    lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* document viewer modal */
  const dm = d.getElementById('dm');
  if (dm) {
    const fr = dm.querySelector('iframe'), ttl = dm.querySelector('.dm__bar b'), ext = dm.querySelector('.dm__ext');
    let last;
    const close = () => { dm.classList.remove('open'); d.body.style.overflow = ''; fr.src = 'about:blank'; last && last.focus(); };
    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-preview]');
      if (!b) return;
      e.preventDefault(); last = b;
      fr.src = b.dataset.preview; ttl.textContent = b.dataset.title || 'Документ'; ext.href = b.dataset.open;
      dm.classList.add('open'); d.body.style.overflow = 'hidden'; dm.querySelector('.dm__close').focus();
    });
    dm.querySelector('.dm__close').addEventListener('click', close);
    dm.querySelector('.dm__bg').addEventListener('click', close);
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dm.classList.contains('open')) close(); });
  }

  /* lazy inline previews (feature doc) */
  const lazyFrames = d.querySelectorAll('iframe[data-src]');
  if ('IntersectionObserver' in window) {
    const io3 = new IntersectionObserver((ents) => ents.forEach(en => { if (en.isIntersecting) { en.target.src = en.target.dataset.src; io3.unobserve(en.target); } }), { rootMargin: '200px' });
    lazyFrames.forEach(f => io3.observe(f));
  } else lazyFrames.forEach(f => f.src = f.dataset.src);

  /* slides carousel */
  d.querySelectorAll('.slides').forEach(s => {
    const tr = s.querySelector('.slides__track'), prev = s.querySelector('[data-prev]'), next = s.querySelector('[data-next]');
    const cur = s.querySelector('.slides__count b'), bar = s.querySelector('.progress i');
    const kids = [...tr.children];
    const upd = () => {
      const max = tr.scrollWidth - tr.clientWidth;
      const p = max > 0 ? tr.scrollLeft / max : 1;
      bar.style.width = (Math.max(p, 1 / kids.length) * 100) + '%';
      let i = 0, best = Infinity;
      kids.forEach((k, j) => { const dd = Math.abs(k.offsetLeft - tr.offsetLeft - tr.scrollLeft); if (dd < best) { best = dd; i = j; } });
      if (p > .995) i = kids.length - 1;
      cur.textContent = i + 1;
      prev.disabled = tr.scrollLeft < 4; next.disabled = tr.scrollLeft > max - 4;
    };
    const go = (dir) => tr.scrollBy({ left: dir * (kids[0].getBoundingClientRect().width + 16), behavior: reduce ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    tr.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    addEventListener('resize', upd); upd();
  });

  /* copy buttons */
  d.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const t = d.createElement('textarea'); t.value = b.dataset.copy; d.body.appendChild(t); t.select(); d.execCommand('copy'); t.remove(); }
    const o = b.innerHTML; b.classList.add('ok'); b.textContent = 'Скопійовано'; setTimeout(() => { b.classList.remove('ok'); b.innerHTML = o; }, 1600);
  }));
})();

/* site search */
(() => {
  const d = document, sr = d.getElementById('sr');
  if (!sr) return;
  const inp = sr.querySelector('input'), res = sr.querySelector('.sr__res');
  let last, act = -1;
  const norm = (s) => s.toLowerCase().replace(/[’']/g, '');
  const escH = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hl = (s, q) => { const i = norm(s).indexOf(q); return i < 0 ? escH(s) : escH(s.slice(0, i)) + '<mark>' + escH(s.slice(i, i + q.length)) + '</mark>' + escH(s.slice(i + q.length)); };
  const render = () => {
    const q = norm(inp.value.trim()); act = -1;
    const idx = window.SEARCH_INDEX || [];
    if (q.length < 2) { res.innerHTML = idx.slice(0, 8).map(r => `<li><a href="${r.u}"><small>${escH(r.s || '')}</small><b>${escH(r.t)}</b></a></li>`).join(''); return; }
    const hits = idx.map(r => { const t = norm(r.t).indexOf(q), x = norm(r.x).indexOf(q); return { r, t, x, sc: t >= 0 ? 2 : x >= 0 ? 1 : 0 }; }).filter(h => h.sc).sort((a, b) => b.sc - a.sc).slice(0, 20);
    if (!hits.length) { res.innerHTML = `<li class="sr__empty">Нічого не знайдено за запитом «${escH(inp.value)}».</li>`; return; }
    res.innerHTML = hits.map(({ r, x }) => { const snip = x >= 0 ? (x > 40 ? '…' : '') + r.x.slice(Math.max(0, x - 40), x + 110) + '…' : ''; return `<li><a href="${r.u}"><small>${escH(r.s || '')}</small><b>${hl(r.t, q)}</b>${snip ? `<span>${hl(snip, q)}</span>` : ''}</a></li>`; }).join('');
  };
  const open = (btn) => { last = btn; sr.classList.add('open'); d.body.style.overflow = 'hidden'; render(); setTimeout(() => inp.focus(), 30); };
  const close = () => { sr.classList.remove('open'); d.body.style.overflow = ''; last && last.focus(); };
  d.querySelectorAll('[data-search-open]').forEach(b => b.addEventListener('click', () => open(b)));
  sr.querySelector('[data-search-close]').addEventListener('click', close);
  sr.querySelector('.sr__bg').addEventListener('click', close);
  inp.addEventListener('input', render);
  inp.addEventListener('keydown', (e) => {
    const links = [...res.querySelectorAll('a')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length; links.forEach((l, i) => l.classList.toggle('act', i === act)); links[act] && links[act].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { const l = links[act >= 0 ? act : 0]; if (l) location.href = l.href; }
  });
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sr.classList.contains('open')) close();
    if (e.key === '/' && !sr.classList.contains('open') && !/INPUT|TEXTAREA/.test(d.activeElement.tagName)) { e.preventDefault(); open(); }
  });
})();
