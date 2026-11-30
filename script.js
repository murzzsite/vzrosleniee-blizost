const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/Q5LUG6GPMP';
const TG_LINK = 'https://t.me/vzrosleniee';
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header
  const header = $('#header');
  const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const burger = $('#burger'), nav = $('#nav');
  const setMenu = open => { burger.classList.toggle('is-open', open); nav.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню'); };
  burger && burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));

  // сова: зрачки следят за курсором
  const owl = $('#owl');
  if (owl && !reduce && matchMedia('(pointer:fine)').matches) {
    const pupils = $$('.pupil', owl);
    let raf = 0, mx = 0, my = 0;
    const apply = () => {
      raf = 0;
      const r = owl.getBoundingClientRect(), k = r.width / 420;
      const cx = r.left + 190 * k, cy = r.top + 182 * k;
      let dx = mx - cx, dy = my - cy; const d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 260) * 11;
      pupils.forEach(p => { p.style.transform = 'translate(' + (dx / d * m).toFixed(1) + 'px,' + (dy / d * m).toFixed(1) + 'px)'; });
    };
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
  }

  // цены: фильтр по вкладкам
  const tabs = $('#tabs'), plist = $('#plist');
  if (tabs && plist) {
    $$('[data-f]', tabs).forEach(b => b.addEventListener('click', () => {
      const f = b.dataset.f;
      $$('li', plist).forEach(li => { li.hidden = !(f === 'all' || li.dataset.cat.split(' ').includes(f)); });
    }));
  }

  // сцена «узел распутывается»
  const scene = $('#scene');
  if (scene) {
    const thread = $('#thread'), cone = $('#cone'), glow = $('#sglow');
    const steps = $$('.step', scene), dots = $$('.scene__dots i', scene);
    const N = 56, A = { x: 162, y: 300 }, B = { x: 638, y: 300 };
    const sm = t => t * t * (3 - 2 * t);
    const knot = [], line = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, th = u * Math.PI * 2 * 3.1;
      const s = Math.pow(Math.sin(Math.PI * u), .6);
      const kx = 400 + (170 + 46 * Math.sin(2.7 * th)) * Math.cos(th) * 0.78;
      const ky = 262 + (112 + 34 * Math.cos(2.1 * th)) * Math.sin(1.7 * th) * 0.8;
      knot.push({ x: A.x + (B.x - A.x) * u * (1 - s) + kx * s, y: A.y * (1 - s) + ky * s });
      line.push({ x: A.x + (B.x - A.x) * u, y: 300 - 22 * Math.sin(Math.PI * u) });
    }
    const draw = e => {
      const pts = knot.map((k, i) => ({ x: k.x + (line[i].x - k.x) * e, y: k.y + (line[i].y - k.y) * e }));
      let d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += 'C' + (p1.x + (p2.x - p0.x) / 6).toFixed(1) + ' ' + (p1.y + (p2.y - p0.y) / 6).toFixed(1) + ' ' +
          (p2.x - (p3.x - p1.x) / 6).toFixed(1) + ' ' + (p2.y - (p3.y - p1.y) / 6).toFixed(1) + ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
      }
      thread.setAttribute('d', d);
    };
    let cur = -1;
    const render = p => {
      const e = sm(clamp((p - .18) / .62));
      draw(e);
      const lit = sm(clamp((p - .06) / .4));
      cone.setAttribute('opacity', lit.toFixed(2));
      glow.setAttribute('opacity', (.25 + .6 * lit).toFixed(2));
      glow.setAttribute('r', (150 + 60 * lit).toFixed(0));
      thread.setAttribute('stroke', e > .02 ? 'rgb(' + Math.round(28 + e * 115) + ',' + Math.round(33 + e * 53) + ',' + Math.round(66 - e * 56) + ')' : '#1C2142');
      const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
      if (idx !== cur) { cur = idx; steps.forEach((s, i) => s.classList.toggle('is-on', i === idx)); dots.forEach((d2, i) => d2.classList.toggle('on', i <= idx)); }
    };
    if (reduce) {
      scene.classList.add('is-static'); scene.classList.remove('is-live'); render(.99);
      steps.forEach(s => s.classList.add('is-on'));
    } else {
      let active = false, ticking = false;
      const update = () => {
        ticking = false;
        const r = scene.getBoundingClientRect(), total = r.height - innerHeight;
        render(clamp(-r.top / total));
      };
      const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      new IntersectionObserver(es => { active = es[0].isIntersecting; if (active) req(); }, { rootMargin: '10% 0px' }).observe(scene);
      addEventListener('scroll', () => { if (active) req(); }, { passive: true });
      addEventListener('resize', req);
      render(0);
    }
  }


  // форма
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Интерес: ' + payload.service + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    const tgText = 'Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment;
    const tgLink = TG_LINK + '?text=' + encodeURIComponent(tgText);
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Ольга свяжется с вами.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не ушла автоматически. Отправьте её одним касанием в Telegram: ';
      const a = document.createElement('a'); a.href = tgLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'отправить в Telegram';
      msg.append(a, '. Текст уже готов, останется нажать «Отправить».');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
