const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/Q5LUG6GPMP';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Психология без сладкой глазури"],
    ["max_2/channel", "MAX · ЦЕННАЯ ПРОСТО ТАК · Психология самоценности"],
    ["max_3/channel", "MAX · Будет лучше. Психология и саморазвитие"],
    ["max_4/channel", "MAX · ПСИХОЛОГИЯ · СЕМЬЯ · ЛЮБОВЬ"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
const TG_LINK = 'https://t.me/vzrosleniee';
// Окна для бесплатной беседы, время МОСКОВСКОЕ. Для каждого дня недели список времён "ЧЧ:ММ".
// Пустой список [] значит, что в этот день окон нет. Подробности в README.md.
const SLOTS = {
  'понедельник': ['11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45'],
  'вторник': ['11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45'],
  'среда': ['10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45'],
  'четверг': ['10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45'],
  'пятница': ['08:00', '08:15', '08:30', '08:45', '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45'],
  'суббота': [],
  'воскресенье': ['15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45']
};
// Закрытые даты (ДД.ММ): в эти дни окон нет, например ['22.12'].
const CLOSED = ['07.12', '08.12', '22.12', '28.12', '29.12', '30.12', '31.12'];
// Записаться можно не позднее чем за столько часов до начала беседы.
const MIN_LEAD_HOURS = 24;
// day: полночь даты по календарю МСК (Date.UTC), time: "ЧЧ:ММ" МСК, now: Date.now().
// Секунды отбрасываются: окно 16:00 доступно до 9:00 включительно.
const slotOpen = (day, time, now = Date.now()) => {
  const [h, m] = time.split(':');
  const start = day + ((+h - 3) * 60 + +m) * 60000; // МСК = UTC+3
  return start - Math.floor(now / 60000) * 60000 >= MIN_LEAD_HOURS * 3600000;
};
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


  // окна для записи (время МСК)
  let chosenSlot = '', chosenDay = 0, chosenTime = '';
  let resetSlots = () => {};
  const slotBox = $('#slots');
  if (slotBox) {
    const WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
    const SH = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
    const pad = n => String(n).padStart(2, '0');
    const msk = new Date(Date.now() + 3 * 3600 * 1000); // «сейчас» по Москве в UTC-геттерах
    const days = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.UTC(msk.getUTCFullYear(), msk.getUTCMonth(), msk.getUTCDate() + i));
      const wd = d.getUTCDay();
      let times = (SLOTS[WD[wd]] || []).filter(t => /^\d{1,2}:\d{2}$/.test(t));
      times = times.filter(t => slotOpen(d.getTime(), t));
      const dm = pad(d.getUTCDate()) + '.' + pad(d.getUTCMonth() + 1);
      if (times.length && !CLOSED.includes(dm)) days.push({ date: d.getTime(), label: SH[wd] + ' ' + dm, full: WD[wd] + ' ' + dm, times });
    }
    if (days.length) {
      const dBox = $('#slotDays'), tBox = $('#slotTimes'), out = $('#slotChosen');
      let curDay = -1;
      const showChosen = () => { out.textContent = chosenSlot ? 'Окно: ' + chosenSlot : ''; };
      const renderTimes = () => {
        tBox.textContent = '';
        days[curDay].times.filter(t => slotOpen(days[curDay].date, t)).forEach(t => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
          const val = days[curDay].full + ', ' + t + ' МСК';
          b.setAttribute('aria-pressed', String(val === chosenSlot));
          b.addEventListener('click', () => {
            chosenSlot = chosenSlot === val ? '' : val;
            chosenDay = days[curDay].date; chosenTime = t;
            $$('button', tBox).forEach(x => x.setAttribute('aria-pressed', String(x === b && !!chosenSlot)));
            showChosen();
          });
          tBox.append(b);
        });
      };
      days.forEach((d, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = d.label; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          curDay = i; chosenSlot = '';
          $$('button', dBox).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          renderTimes(); showChosen();
        });
        dBox.append(b);
      });
      slotBox.hidden = false;
      resetSlots = () => { chosenSlot = ''; curDay = -1; $$('button', dBox).forEach(x => x.setAttribute('aria-pressed', 'false')); tBox.textContent = ''; showChosen(); };
    }
  }

  // видео: плеер RUTUBE грузится только по нажатию
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://rutube.ru/play/embed/' + b.dataset.video;
    f.title = b.dataset.title;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.addEventListener('load', () => f.contentWindow.postMessage(JSON.stringify({ type: 'player:play', data: {} }), 'https://rutube.ru'));
    b.replaceWith(f);
  }));

  // форма
  const form = $('#leadForm');
  // Keep the draft in the page. Only the visitor can copy it into a chat.
  function clearContactDraft() {
    const draft = form.querySelector('[data-contact-draft]');
    if (draft) {
      draft.remove();
      form.querySelector('[role="status"]').textContent = '';
    }
  }

  function showContactDraft(feedback, text, destination) {
    clearContactDraft();
    feedback.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Можно написать в Telegram.';
    const add = (tag, content, parent) => {
      const node = document.createElement(tag);
      node.textContent = content;
      parent.append(node);
      return node;
    };
    const panel = document.createElement('div');
    panel.dataset.contactDraft = '';
    panel.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr);gap:10px;min-width:0;max-width:100%;font-size:16px;line-height:1.45;overflow-wrap:anywhere';
    const caption = add('label', 'Сообщение для Ольги', panel);
    caption.htmlFor = 'contactDraftText';
    const editor = add('textarea', '', panel);
    editor.id = caption.htmlFor;
    editor.rows = 5;
    editor.autocomplete = 'off';
    editor.style.cssText = 'display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;resize:vertical;font:inherit;line-height:1.45;min-height:8em;text-transform:none';
    editor.value = text;
    const actions = add('div', '', panel);
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center';
    const copy = add('button', 'Скопировать текст', actions);
    copy.type = 'button';
    copy.style.cssText = 'font:inherit;font-weight:600;background:transparent;color:inherit;border:1px solid currentColor;border-radius:8px;min-height:44px;min-width:0;max-width:100%;padding:8px 14px;cursor:pointer;white-space:normal';
    const chat = (address, title) => {
      const link = add('a', title, actions);
      link.href = address;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;max-width:100%;color:inherit;text-decoration:underline;text-underline-offset:3px;white-space:normal';
    };
    chat(destination, 'Открыть Telegram');
    const hint = add('span', '', panel);
    hint.setAttribute('role', 'status');
    const beforeCopy = 'Проверьте текст, скопируйте его и вставьте в чат. Сообщение отправляете вы.';
    hint.textContent = beforeCopy;
    editor.addEventListener('input', () => { hint.textContent = beforeCopy; });
    copy.addEventListener('click', async () => {
      const current = editor.value.trim();
      if (!current) {
        hint.textContent = 'Введите сообщение для копирования.';
        editor.focus();
        return;
      }
      try {
        await navigator.clipboard.writeText(current);
        if (editor.value.trim() === current) hint.textContent = 'Текст скопирован. Откройте Telegram и вставьте его в чат.';
      } catch {
        editor.focus();
        editor.select();
        hint.textContent = 'Текст выделен. Выберите «Копировать» и вставьте его в чат.';
      }
    });
    feedback.after(panel);
  }

  if (form) {
    form.addEventListener('reset', clearContactDraft);
    form.addEventListener('input', e => {
      if (!e.target.closest('[data-contact-draft]')) clearContactDraft();
    });
  }


  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    clearContactDraft();
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('msg');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
        contactField.focus();
        return;
      }
    }
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    if (chosenSlot && !slotOpen(chosenDay, chosenTime)) {
      resetSlots();
      msg.textContent = 'Это время уже закрыто: записаться можно не позднее чем за 24 часа до начала. Выберите другое окно.';
      return;
    }
    const chatDraft = ['Ольга, здравствуйте! Хочу уточнить условия встречи.', payload.service, chosenSlot ? 'Подойдёт время ' + chosenSlot : ''].concat(payload.comment).filter(Boolean).join('\n');
    payload.phone = payload.contact;
    payload.comment = (chosenSlot ? 'Окно: ' + chosenSlot + '\n' : '') + 'Интерес: ' + payload.service + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const receipt = await r.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
      msg.textContent = 'Заявка отправлена. Ольга свяжется с вами.'; form.reset(); resetSlots();
    } catch (err) {
      showContactDraft(msg, chatDraft, TG_LINK);
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
