'use strict';
(() => {
  const S = window.Spa,
    $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = {
    side: $('#sidebar'),
    top: $('#top'),
    page: $('#content'),
    drawer: $('#drawer'),
    toast: $('#toast'),
  };
  const paths = {
    overview: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    calendar:
      'M6 4h12q3 0 3 3v11q0 3-3 3H6q-3 0-3-3V7q0-3 3-3zM7 2v4m10-4v4M3 9h18M8 13h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1',
    requests: 'M8 4H5q-2 0-2 2v13q0 2 2 2h14q2 0 2-2V6q0-2-2-2h-3M8 2h8v5H8zM7 12h10M7 16h6',
    clients:
      'M9 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm-7 8v-1a7 5 0 0 1 14 0v1m0-16c4 1 4 7 0 8m2 2a5 5 0 0 1 4 5v1',
    masters: 'M12 12a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zM3 21a9 6.5 0 0 1 18 0',
    prices:
      'M3 3h9l9 9a1.8 1.8 0 0 1 0 2l-7 7a1.8 1.8 0 0 1-2 0l-9-9ZM8 9.5A1.5 1.5 0 1 0 8 6.5a1.5 1.5 0 1 0 0 3',
    stats: 'M4 20v-7m8 7V4m8 16V9',
    plus: 'M4 12h16M12 4v16',
    arrow: 'M3 12h18m-6-6 6 6-6 6',
    back: 'm14.75 5-7 7 7 7',
    forward: 'm9 5 7 7-7 7',
    external: 'M5 19 19 5M5 5h14v14',
    more: 'M5 12h.2m6.8 0h.2m6.8 0h.2',
    edit: 'M13 5 3 15v6h6L21 9a2 2 0 0 0 0-3l-3-3a2 2 0 0 0-3 0zm0 0 6 6',
    bell: 'M10 4V3a2 2 0 0 1 4 0v1M4 17h16q1 0 .4-1l-1.6-2V10a6.8 6.8 0 0 0-13.6 0v4l-1.6 2q-.6 1 .4 1zM10 20a2 2 0 0 0 4 0',
    menu: 'M3 6h18M3 12h18M3 18h18',
    cross: 'M5 5l14 14M5 19 19 5',
    clock: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM12 6v6l4 2',
    reset: 'M4 4v6h6M4 10A8.5 8.5 0 1 1 5 17',
    check: 'M4 12l5 5L20 6',
    search: 'M10 3a7 7 0 1 1 0 14 7 7 0 1 1 0-14zm5 12 6 6',
    wallet: 'M20 6H5a2 2 0 0 1 0-4h13v4M3 4v14q0 2 2 2h15V6m1 5h-5a2 2 0 0 0 0 4h5Z',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM12 7a3 3 0 1 1 0 6 3 3 0 1 1 0-6',
    book: 'M2 5q5-3 10 1 5-4 10-1v15q-5-3-10 1-5-4-10-1ZM12 6v15',
    info: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM12 8v.25m0 3.75v5',
  };
  const ic = (k, size = 19) =>
    `<svg width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
  const logo = `<svg viewBox="0 0 58 39" width="39" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M29 36C16 26 21 10 29 2c8 8 13 24 0 34ZM29 36C15 36 4 29 2 13c14 0 25 10 27 23Zm0 0c14 0 25-7 27-23-14 0-25 10-27 23Z"/></svg>`;
  const esc = (v) =>
    String(v ?? '').replace(
      /[<>"'&]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const money = (n) => new Intl.NumberFormat('ru-RU', { useGrouping: 'always' }).format(n) + ' ₽';
  const fmt = (d, opts) =>
    new Date(d + 'T12:00:00Z').toLocaleDateString('ru-RU', { timeZone: 'UTC', ...opts });
  const shortDate = (d) => fmt(d, { day: 'numeric', month: 'short' }).replace('.', '');
  const longDate = (d) => fmt(d, { day: 'numeric', month: 'long' });
  const weekday = (d) => fmt(d, { weekday: 'long' });
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const monthName = (d) => cap(fmt(d, { month: 'long' })) + ' ' + d.slice(0, 4);
  const today = () => S.today(),
    time = (m) => S.time(m);
  const counts = (n, l) =>
    n + ' ' + l[n % 100 > 10 && n % 100 < 15 ? 2 : n % 10 === 1 ? 0 : n % 10 > 1 && n % 10 < 5 ? 1 : 2];
  const countVisits = (n) => counts(n, ['запись', 'записи', 'записей']);
  const status = { pending: 'Ожидает', confirmed: 'Подтверждена', done: 'Завершена', cancelled: 'Отменена' };
  const tabs = {
    overview: 'Обзор',
    calendar: 'Календарь',
    requests: 'Записи',
    clients: 'Клиенты',
    masters: 'Мастера',
    prices: 'Услуги и цены',
    stats: 'Статистика',
  };
  const groupNames = { solo: 'Для себя', duo: 'Для двоих', friends: 'Девичники', massage: 'Массаж' };
  const imgs = {
    energy: 'water',
    standard: 'head',
    'premium-lux': 'care',
    relax: 'wood',
    'pair-premium': 'pair',
    'pair-relax': 'oil',
    'pair-energy': 'bath',
    'friends-three': 'tea',
    'friends-four': 'linen',
    'relax-massage': 'oil',
    'pair-massage': 'pair',
    neck: 'hero',
  };
  const service = (slug) => S.services().find((p) => p.slug === slug);
  const title = (p) => (p.slug === 'pair-energy' ? p.name + ' для двоих' : p.name);
  const label = (v) => title(service(v.slug));
  const master = (id) => S.masters.find((m) => m.id === id);
  const masterNames = (v) => v.masters.map((id) => master(id).name).join(' и ');
  const active = (v) => v.status !== 'cancelled';
  const pending = (v) => v.status === 'pending';
  const all = () => S.list();
  const byDate = (a, b) => a.date.localeCompare(b.date) || a.start - b.start;
  const on = (d) =>
    all()
      .filter((v) => v.date === d)
      .sort(byDate);
  const sum = (list) => list.reduce((n, v) => n + v.price, 0);
  const args = new URLSearchParams(location.search);
  const pages = Object.keys(tabs);
  const getTab = () => (pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview');
  const validDate = (d) =>
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  let tab = getTab(),
    date = validDate(args.get('date')) ? args.get('date') : today(),
    month = date.slice(0, 7) + '-01',
    filter = 'all',
    search = '',
    activeMaster = '',
    timeout,
    topic = null,
    working = false;
  const btn = (action, text, cls = '', attrs = '') =>
    `<button type="button" class="${cls}" data-do="${action}" ${attrs}>${text}</button>`;
  const iconBtn = (action, key, tip, more = '') =>
    btn(action, ic(key), 'iconbtn', `title="${tip}" aria-label="${tip}" ${more}`);
  const pill = (v) => `<span class="pill ${v.status}">${status[v.status]}</span>`;
  const avatar = (id, size = 34) =>
    `<img class="avatar" width="${size}" height="${size}" src="images/${id}.webp" alt="">`;
  const face = (v) =>
    `<span class="faces" title="${masterNames(v)}">${v.masters.map((id) => avatar(id, 31)).join('')}<span>${master(v.masters[0]).name}${v.masters.length > 1 ? ' +1' : ''}</span></span>`;
  const empty = (txt) => `<div class="empty">${ic('calendar', 30)}<p>${txt}</p></div>`;
  const section = (heading, action, body, cls = '') =>
    `<section class="panel ${cls}"><div class="phead"><h2>${heading}</h2>${action || ''}</div>${body}</section>`;
  const jump = (action, text, attr = '') => btn(action, text + ic('arrow', 16), 'link', attr);
  const dateAttr = (d) => `data-date="${d}"`;
  function chrome() {
    const newCount = all().filter(pending).length;
    const menu = (keys) =>
      keys
        .map(
          (k) =>
            `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(k)}${tabs[k]}${k === 'requests' && newCount ? `<span class="badge">${newCount}</span>` : ''}</a>`,
        )
        .join('');
    el.side.innerHTML = `<div class="brandline"><a href="#overview" class="word">${logo}DAR.SPA</a>${iconBtn('menu', 'cross', 'Закрыть меню')}</div>
 <div class="demolabel">Демо-кабинет</div>
 <nav><small>Рабочее место</small>${menu(pages.slice(0, 4))}<small>Управление</small>${menu(pages.slice(4))}</nav>
 <div class="sidetail"><a href="booking.html" class="guest-view">${ic('calendar')}Онлайн-запись</a><a href="index.html">${ic('external')}Сайт салона</a>${btn('reset', ic('reset') + 'Сбросить демо')}</div>
 <div class="user"><span>АД</span><div>Администратор<small>${ic('pin', 14)} Якутск</small></div></div>`;
    el.top.innerHTML = `<div class="head-title">${iconBtn('menu', 'menu', 'Открыть меню', 'aria-controls="sidebar" aria-expanded="false"')}<div><div class="mini-brand">DAR.SPA · ДЕМО</div><h1>${tabs[tab]}</h1></div></div>
 <div class="head-right"><a class="online" href="booking.html" aria-label="Онлайн-запись от лица гостя">Онлайн-запись ${ic('external', 16)}</a>
 ${btn('pending', ic('bell', 21) + (newCount ? '<i></i>' : ''), 'iconbtn bell', `aria-label="Ожидают подтверждения, ${newCount}" title="Заявки на подтверждение"`)}
 ${btn('new', ic('plus', 18) + '<span>Новая запись</span>', 'primary', 'aria-label="Новая запись"')}</div>`;
    document.title = tabs[tab] + ' · Кабинет DAR.SPA';
  }
  function dateNav() {
    return `<div class="date-nav">${iconBtn('yesterday', 'back', 'Предыдущий день')}<label>${ic('calendar', 17)}${longDate(date)}<input type="date" aria-label="Выбрать дату" id="daypick" value="${date}"></label>${iconBtn('tomorrow', 'forward', 'Следующий день')}${date !== today() ? btn('today', 'Сегодня', 'subtle') : ''}</div>`;
  }
  function monthPanel() {
    const first = S.plus(month, -((new Date(month).getUTCDay() + 6) % 7));
    const dates = new Set(
      all()
        .filter(active)
        .map((v) => v.date),
    );
    const cells = Array.from({ length: 42 }, (_, i) => S.plus(first, i)).filter(
      (d, i) => i < 35 || S.plus(first, 35).slice(0, 7) === month.slice(0, 7),
    );
    return `<section class="panel month"><div class="phead"><h2>${monthName(month)}</h2><div>${iconBtn('prev-month', 'back', 'Предыдущий месяц')}${iconBtn('next-month', 'forward', 'Следующий месяц')}</div></div>
 <div class="days">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => '<span>' + d + '</span>').join('')}
 ${cells.map((d) => btn('day', +d.slice(8), [d.slice(0, 7) !== month.slice(0, 7) ? 'dim' : '', d === date ? 'picked' : '', dates.has(d) ? 'booked' : '', d === today() ? 'now' : ''].join(' '), dateAttr(d) + ` aria-label="${longDate(d)}" aria-pressed="${d === date}"`)).join('')}</div></section>`;
  }
  function entry(v, extended = false) {
    return btn(
      'visit',
      `<span class="when"><strong>${time(v.start)}</strong><small>${extended ? shortDate(v.date) : v.minutes + ' мин'}</small></span><span class="who"><strong>${esc(v.name)}</strong><small>${label(v)}</small></span>${face(v)}${extended ? `<span class="sum">${money(v.price)}</span>` : ''}${pill(v)}${ic('forward', 16)}`,
      'entry' + (extended ? ' wide' : ''),
      `data-id="${v.id}"`,
    );
  }
  function journal(rows, expanded = false) {
    return rows.length
      ? `<div class="thead ${expanded ? 'wide' : ''}"><span>Время</span><span>Клиент и услуга</span><span>Мастер</span>${expanded ? '<span>Сумма</span>' : ''}<span>Статус</span></div>${rows.map((v) => entry(v, expanded)).join('')}`
      : empty('Записей пока нет');
  }
  function overview() {
    const rows = on(date),
      live = rows.filter(active),
      n = live.filter(pending).length;
    const value = (k, txt, val, more = '') =>
      `<div class="kpi"><span>${ic(k, 17)}${txt}</span><b>${val}${more}</b></div>`;
    const current = today() === date;
    const band = `<section class="banner">
 <div class="date-title"><h2>${cap(weekday(date))}, ${longDate(date)}</h2>
 <div>${iconBtn('yesterday', 'back', 'Предыдущий день')}${iconBtn('tomorrow', 'forward', 'Следующий день')}${current ? '' : btn('today', 'Сегодня', 'back-now')}</div></div>
 <div class="kpis">${value('calendar', 'Записей', live.length)}
 ${value('clock', 'Ожидают', n)}
 ${value('wallet', 'Плановая выручка', money(sum(live)))}</div></section>`;
    const shifts = S.masters
      .map(({ id, name }) => {
        const shift = S.shift(date, id);
        return btn(
          'shift',
          `${avatar(id, 36)}<span><strong>${name}</strong><small>${shift ? time(shift.start) + ' – ' + time(shift.end) : 'Выходной'}</small></span><small>${countVisits(live.filter((x) => x.masters.includes(id)).length)}</small>`,
          'shift-mini',
          `data-id="${id}"`,
        );
      })
      .join('');
    const dateLabel = current ? 'Записи на сегодня' : 'Записи на ' + longDate(date);
    return (
      band +
      `<div class="dashboard"><div>${section(dateLabel, jump('calendar', 'Календарь'), journal(rows), 'journal')}
 ${rows.length === 0 ? btn('new', ic('plus') + 'Добавить запись', 'subtle bottom-btn') : ''}</div>
 <div class="rightcol">${monthPanel()}${section('Мастера', iconBtn('masters', 'external', 'График мастеров'), shifts, 'roster')}</div></div>`
    );
  }

  function calendar() {
    const rows = on(date).filter(active);
    const daynames = Array.from({ length: 7 }, (_, i) => S.plus(date, i - 2))
      .map((d) =>
        btn(
          'day',
          `<span>${cap(fmt(d, { weekday: 'short' }))}</span>${+d.slice(8)}`,
          date === d ? 'picked' : '',
          dateAttr(d),
        ),
      )
      .join('');
    const times = Array.from({ length: 15 }, (_, i) => i * 60 + 540);
    const heads = S.masters
      .map((m) => {
        const sh = S.shift(date, m.id);
        return btn(
          'shift',
          avatar(m.id, 34) +
            `<span>${m.name}<small>${sh ? time(sh.start) + ' – ' + time(sh.end) : 'Выходной'}</small></span>`,
          'mhead',
          `data-id="${m.id}"`,
        );
      })
      .join('');
    const lanes = S.masters
      .map((m) => {
        const available = new Set(
          S.slots({ date, master: m.id, slug: 'neck', minutes: 45 }).map((t) => t.start),
        );
        const slots = times
          .map((a) =>
            [a, a + 30]
              .map((t) => {
                const off = !available.has(t);
                return off
                  ? '<div class="off"></div>'
                  : btn(
                      'create-slot',
                      ic('plus', 15) + time(t),
                      'slot',
                      `data-id="${m.id}" data-minute="${t}" aria-label="${m.name}, новая запись на ${time(t)}"`,
                    );
              })
              .join(''),
          )
          .join('');
        const blocks = rows
          .filter((v) => v.masters.includes(m.id))
          .map((v) =>
            btn(
              'visit',
              `<small>${time(v.start)} – ${time(v.start + v.minutes)}</small><b>${esc(v.name)}</b>${v.minutes > 45 ? `<span>${label(v)}</span>` : ''}`,
              'block ' + v.status,
              `data-id="${v.id}" title="${esc(v.name)}, ${status[v.status]}" style="top:calc(var(--hour)*${(v.start - 540) / 60} + 1px);height:calc(var(--hour)*${v.minutes / 60} - 2px)"`,
            ),
          )
          .join('');
        return `<div class="lane">${slots}${blocks}</div>`;
      })
      .join('');
    return `<div class="toolbar">${dateNav()}<div class="legend">${['pending', 'confirmed', 'done'].map((s) => pill({ status: s })).join('')}</div></div>
 <div class="weekstrip">${daynames}</div>
 <section class="panel planner"><div class="schedule-head"><span>${ic('clock')}</span>${heads}</div>
 <div class="daygrid"><div class="times">${times.map((t) => `<div>${time(t)}</div>`).join('')}</div>${lanes}</div></section>`;
  }
  const searchBar = () =>
    `<label class="search">${ic('search', 18)}<input type="search" id="search" value="${esc(search)}" placeholder="Имя или телефон" aria-label="Поиск по имени или телефону"></label>`;
  function matches(v) {
    const term = search.trim().toLowerCase(),
      digits = term.replace(/\D/g, '');
    return (
      !term ||
      v.name.toLowerCase().includes(term) ||
      (!!digits && v.phone.replace(/\D/g, '').includes(digits))
    );
  }
  function getRows() {
    return all()
      .filter((v) => (filter === 'all' || filter === v.status) && matches(v))
      .sort((a, b) => +a.seed - +b.seed || b.createdAt - a.createdAt || byDate(a, b));
  }
  function requests() {
    const options = {
      all: 'Все',
      pending: 'Ожидают',
      confirmed: 'Подтверждены',
      done: 'Завершены',
      cancelled: 'Отменены',
    };
    return `<div class="toolbar">${searchBar()}<div class="filters">${Object.entries(options)
      .map(([k, t]) =>
        btn('filter', t, k === filter ? 'picked' : '', `data-id="${k}" aria-pressed="${k === filter}"`),
      )
      .join('')}</div></div>
 <section class="panel" id="matches">${journal(getRows(), true)}</section>`;
  }
  const phoneId = (v) => v.phone.replace(/\D/g, '').slice(-10);
  function clients() {
    const map = new Map();
    for (const v of all().sort((a, b) => byDate(b, a))) {
      const id = phoneId(v);
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(v);
    }
    return (
      [...map.entries()]
        .filter(([id, list]) => list.some(matches))
        .map(([id, list]) => {
          const v = list[0];
          return btn(
            'client',
            `<span class="initial">${esc(v.name[0])}</span><span class="details"><strong>${esc(v.name)}</strong><small>${esc(v.phone)}</small></span><span>${countVisits(list.length)}</span><span class="value">${money(sum(list.filter((r) => r.status === 'done')))}</span>${ic('forward', 16)}`,
            'client',
            `data-id="${id}"`,
          );
        })
        .join('') || empty('Гости не найдены')
    );
  }
  function staff() {
    return `<div class="toolbar">${dateNav()}<p>График по времени Якутска</p></div><div class="staff">${S.masters
      .map((m) => {
        const sh = S.shift(date, m.id),
          list = on(date).filter((v) => active(v) && v.masters.includes(m.id));
        return `<section class="panel worker"><img src="images/${m.id}.webp" alt="Демонстрационный портрет"><div><h2>${m.name}</h2><p>${sh ? time(sh.start) + ' – ' + time(sh.end) : 'Выходной'} · ${countVisits(list.length)}</p>
 ${btn('shift', ic('edit', 16) + 'Изменить смену', 'subtle', `data-id="${m.id}"`)}
 ${list.map((v) => btn('visit', `<strong>${time(v.start)}</strong><span>${esc(v.name)}</span>${ic('forward', 14)}`, 'worker-row', `data-id="${v.id}"`)).join('')}</div></section>`;
      })
      .join(
        '',
      )}</div><p class="footnote">Демонстрационное расписание и портреты. Для парной или групповой программы нужны два мастера и большая комната.</p>`;
  }
  function prices() {
    return `<div class="toolbar"><p>Новые цены применяются к будущим заявкам. Стоимость уже созданных записей сохраняется.</p><a class="link" href="programs.html">Каталог ${ic('external', 16)}</a></div>
 <div class="tariffs">${Object.keys(groupNames)
   .map((group) =>
     section(
       groupNames[group],
       null,
       S.services()
         .filter((p) => p.group === group)
         .flatMap((p) =>
           (p.short ? [p.short, p] : [p]).map((r) =>
             btn(
               'price',
               `<img src="images/${imgs[p.slug]}.webp" alt=""><span><strong>${title(p)}</strong><small>${r.minutes} мин</small></span><b>${money(r.price)}</b>${ic('edit', 17)}`,
               'rate',
               `data-id="${p.slug}" data-minutes="${r.minutes}"`,
             ),
           ),
         )
         .join(''),
     ),
   )
   .join('')}</div>`;
  }
  function stats() {
    const week = Array.from({ length: 7 }, (_, i) => S.plus(date, i - 6));
    const list = all().filter((v) => week.includes(v.date));
    const complete = list.filter((v) => v.status === 'done'),
      total = sum(complete);
    const vals = week.map((d) => sum(complete.filter((v) => v.date === d)));
    const best = Math.max(...vals, 1);
    return `<div class="toolbar">${dateNav()}<p>7 дней, с ${longDate(week[0])} по ${longDate(date)}</p></div>
 <div class="statgrid">${[
   ['Выручка', money(total)],
   ['Завершено', complete.length],
   ['Средний чек', money(Math.round(total / (complete.length || 1)))],
   ['Отменено', list.filter((v) => !active(v)).length],
 ]
   .map(([key, v]) => `<div class="panel"><span>${key}</span><b>${v}</b></div>`)
   .join('')}</div>
 ${section('Выручка за неделю', null, `<div class="histogram">${week.map((d, i) => `<div><b>${money(vals[i])}</b><div class="bar" style="--w:${(vals[i] / best) * 100}%;height:${(vals[i] / best) * 75}%"></div><small>${shortDate(d)}</small></div>`).join('')}</div>`)}
 ${section(
   'По направлениям',
   null,
   Object.keys(groupNames)
     .map((g) => {
       const bookings = complete.filter((v) => service(v.slug).group === g);
       return `<div class="report-line"><strong>${groupNames[g]}</strong><span>${countVisits(bookings.length)}</span><b>${money(sum(bookings))}</b></div>`;
     })
     .join(''),
   'report',
 )}
 <p class="footnote">Демоотчёт учитывает только стоимость завершённых визитов. Фактических платежей нет.</p>`;
  }
  const screens = {
    overview,
    calendar,
    requests,
    clients: () =>
      `<div class="toolbar">${searchBar()}<p>Суммы за завершённые визиты</p></div><section class="panel" id="matches">${clients()}</section>`,
    masters: staff,
    prices,
    stats,
  };
  function render() {
    chrome();
    el.page.innerHTML =
      screens[tab]() +
      `<footer><span>${ic('info', 15)} Демо · Все изменения остаются в этом браузере</span><a href="booking.html">Запись от лица гостя ${ic('external', 14)}</a></footer>`;
  }
  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(timeout);
    timeout = setTimeout(() => (el.toast.hidden = true), 3200);
  }
  function chooseDay(d) {
    if (!validDate(d)) return;
    date = d;
    month = date.slice(0, 7) + '-01';
    render();
  }
  function menu(state) {
    document.body.classList.toggle('nav-open', state);
    $('#mask').hidden = !state;
    $('#main').inert = state;
    $('#top [data-do=menu]').setAttribute('aria-expanded', String(state));
    if (state) $('#sidebar a[aria-current]')?.focus();
  }
  function goto(next, f = 'all') {
    menu(false);
    tab = next;
    search = '';
    filter = f;
    history.replaceState(null, '', 'admin.html#' + tab);
    render();
    window.scrollTo(0, 0);
  }

  const drawer = el.drawer;
  function dismiss() {
    drawer.close();
    topic = null;
    history.replaceState(null, '', 'admin.html#' + tab);
  }
  const get = (id) => all().find((v) => v.id === id);
  const opt = (val, name, chosen) =>
    `<option value="${esc(val)}"${chosen ? ' selected' : ''}>${esc(name)}</option>`;
  const field = (label, content) => `<label class="field"><span>${label}</span>${content}</label>`;
  const select = (id, opts) => `<select id="${id}" required>${opts}</select>`;
  const submit = (txt) => `<button type="submit" class="primary">${txt}</button>`;
  const minis = (key, txt) => `<div><dt>${key}</dt><dd>${txt}</dd></div>`;
  function show(kind, id, heading, content) {
    topic = { kind, id };
    drawer.innerHTML = `<div class="dlg-head"><h2 id="modalHeading">${heading}</h2>${iconBtn('close', 'cross', 'Закрыть')}</div><div class="dlg-content">${content}<p role="alert" id="error" hidden></p></div>`;
    if (!drawer.open) drawer.showModal();
    drawer.scrollTop = 0;
  }
  function visit(id) {
    const v = get(id);
    if (!v) {
      dismiss();
      toast('Запись не найдена');
      return;
    }
    const p = service(v.slug);
    const canEdit = ['pending', 'confirmed'].includes(v.status);
    const started = Date.parse(v.date + 'T00:00:00+09:00') + v.start * 60000 <= Date.now();
    show(
      'visit',
      id,
      'Детали записи',
      `<div class="guest"><div>${pill(v)}<h3>${esc(v.name)}</h3><span>${esc(v.phone)}</span></div></div>
 <div class="visit-service"><img src="images/${imgs[v.slug]}.webp" alt=""><div><strong>${title(p)}</strong><small>${v.minutes} мин · ${counts(p.guests, ['гость', 'гостя', 'гостей'])}</small></div></div>
 <dl>${minis('Дата', longDate(v.date) + ', ' + weekday(v.date))}
 ${minis('Время', time(v.start) + ' – ' + time(v.start + v.minutes))}
 ${minis('Мастер' + (v.masters.length > 1 ? 'а' : ''), masterNames(v))}
 ${minis('Комната', '«' + S.rooms.find((r) => r.id === v.room).name + '»')}
 ${minis('Стоимость', money(v.price))}</dl>
 ${v.note ? `<div class="note"><strong>Комментарий гостя</strong><p>${esc(v.note)}</p></div>` : ''}
 <div class="dlg-actions">
 ${pending(v) ? btn('confirm', ic('check') + 'Подтвердить запись', 'primary') : ''}
 ${v.status === 'confirmed' && started ? btn('finish', ic('check') + 'Завершить визит', 'primary') : ''}
 ${canEdit ? btn('move', ic('calendar') + 'Перенести запись', 'subtle') + btn('cancel', 'Отменить запись', 'danger') : ''}
 </div><p class="footnote">Демонстрационная запись. Уведомления гостю не отправляются.</p>`,
    );
  }
  function visitForm(v, params = {}) {
    const when = params.date || (v?.date >= today() ? v.date : date >= today() ? date : today());
    const start = params.start ?? v?.start;
    const person = params.master || v?.masters[0] || '';
    const costs = S.services()
      .flatMap((p) =>
        (p.short ? [p.short, p] : [p]).map((r) =>
          opt(
            p.slug + '|' + r.minutes,
            title(p) + ' · ' + r.minutes + ' мин',
            params.start !== undefined ? p.slug === 'neck' : v?.slug === p.slug && v.minutes === r.minutes,
          ),
        ),
      )
      .join('');
    const staffOptions =
      opt('', 'Любой свободный', !person) + S.masters.map((m) => opt(m.id, m.name, m.id === person)).join('');
    show(
      v ? 'move' : 'new',
      v?.id,
      v ? 'Перенести запись' : 'Новая запись',
      `<form id="visit-form" autocomplete="off">
 ${v ? `<div class="intro"><strong>${esc(v.name)}</strong><p>${label(v)}, ${v.minutes} мин · ${money(v.price)}</p><p>Сейчас ${longDate(v.date)} в ${time(v.start)}</p></div>` : field('Услуга и длительность', select('visit-service', costs))}
 ${field('Мастер', `<select id="visit-master">${staffOptions}</select>`)}
 <div class="twocol">${field('Дата', `<input type="date" id="visit-date" min="${today()}" value="${when}" required>`)}
 ${field('Начало', select('visit-start', ''))}</div>
 <p class="slot-preview"></p>
 ${
   v
     ? ''
     : `<div class="example-line"><strong>Гость</strong>${btn('sample', 'Заполнить пример', 'link')}</div>
 ${field('Имя', `<input id="guest-name" minlength="2" maxlength="60" placeholder="Имя и фамилия" required>`)}
 ${field('Телефон', `<input id="guest-phone" type="tel" maxlength="23" placeholder="+7 000 000-00-00" required>`)}
 ${field('Комментарий', `<input id="guest-note" maxlength="250">`)}
 <p class="footnote">Для демо используйте вымышленные контакты.</p>`
 }
 <div class="dlg-actions">${submit(v ? 'Сохранить перенос' : 'Создать запись')}${v ? btn('back', 'Назад', 'subtle') : ''}</div></form>`,
    );
    updateSlots(start);
  }
  function slotInput() {
    const visit = topic.id ? get(topic.id) : null;
    const [slug, minutes] = visit
      ? [visit.slug, visit.minutes]
      : ($('#visit-service')?.value || '').split('|');
    return {
      slug,
      minutes: +minutes,
      date: $('#visit-date').value,
      start: +$('#visit-start').value,
      master: $('#visit-master').value,
      exclude: visit?.id,
    };
  }
  function updateSlots(first) {
    const data = slotInput();
    const dropdown = $('#visit-start');
    const selected = first ?? +dropdown.value;
    let list = [];
    if (validDate(data.date)) {
      list = S.slots(data);
    }
    const conflict = selected && !list.some((o) => o.start === selected);
    dropdown.innerHTML = list.length
      ? (conflict ? opt('', 'Выберите время', true) : '') +
        list.map((o) => opt(o.start, time(o.start), o.start === selected)).join('')
      : opt('', 'Нет мест', true);
    dropdown.disabled = !list.length;
    updateServicePreview(list);
  }
  function updateServicePreview(list) {
    const data = slotInput(),
      p = service(data.slug);
    const price = get(topic.id)?.price || (p.short?.minutes === data.minutes ? p.short.price : p.price);
    const slot = (list || S.slots(data)).find((o) => o.start === data.start);
    const submit = $('#visit-form [type="submit"]');
    submit.dataset.price = price;
    submit.disabled = !slot;
    $('.slot-preview').textContent = slot
      ? masterNames(slot) + ' · до ' + time(data.start + data.minutes) + ' · ' + money(price)
      : list?.length
        ? 'Выбранное время недоступно. Укажите другое время.'
        : 'Нет доступного времени. Измените дату или мастера.';
  }
  function priceEditor(slug, minutes) {
    const p = service(slug);
    const variant = p.short?.minutes === minutes ? p.short : p;
    show(
      'price',
      slug,
      'Изменить цену',
      `<form id="price-form" data-minutes="${minutes}"><div class="visit-service"><img src="images/${imgs[slug]}.webp" alt=""><div><strong>${title(p)}</strong><small>${minutes} мин · ${groupNames[p.group]}</small></div></div>
 ${field('Стоимость сеанса, ₽', `<input id="new-price" type="number" inputmode="numeric" min="1" max="9999999" step="1" value="${variant.price}" required>`)}
 <p class="footnote">Стоимость изменится на сайте и в форме записи. Созданные заявки сохранят прежнюю цену.</p>
 <div class="dlg-actions">${submit('Сохранить цену')}${btn('close', 'Отмена', 'subtle')}</div></form>`,
    );
  }
  function shiftEditor(id) {
    const sh = S.shift(date, id);
    const times = Array.from({ length: 31 }, (_, i) => 540 + i * 30);
    const opts = (end) =>
      times
        .filter((t) => (end ? t > 540 : t < 1440))
        .map((t) => opt(t, time(t), t === (end ? (sh?.end ?? 1440) : (sh?.start ?? 540))))
        .join('');
    show(
      'shift',
      id,
      'Рабочая смена',
      `<form id="shift-form" data-date="${date}"><div class="shift-summary">${avatar(id, 60)}<span><strong>${master(id).name}</strong><small>${longDate(date)}, ${weekday(date)}</small></span></div>
 <label class="check"><input id="dayoff" type="checkbox" ${sh ? '' : 'checked'}> Выходной</label>
 <div class="twocol" id="hours" ${sh ? '' : 'hidden'}>${field('Начало', select('shift-start', opts(false)))}${field('Конец', select('shift-end', opts(true)))}</div>
 <p class="footnote">Расписание меняется только на выбранный день. Занятые часы нужно освободить перед изменением смены.</p>
 <div class="dlg-actions">${submit('Сохранить смену')}${btn('close', 'Отмена', 'subtle')}</div></form>`,
    );
  }
  function openClient(id) {
    const visits = all()
      .filter((v) => phoneId(v) === id)
      .sort((a, b) => byDate(b, a));
    if (!visits.length) {
      dismiss();
      return;
    }
    show(
      'client',
      id,
      'История гостя',
      `<div class="guest"><h3>${esc(visits[0].name)}</h3><span>${esc(visits[0].phone)}</span></div>
 ${visits.map((v) => btn('visit', `<span><strong>${label(v)}</strong><small>${longDate(v.date)}, ${time(v.start)} · ${money(v.price)}</small></span>${pill(v)}`, 'worker-row', `data-id="${v.id}"`)).join('')}`,
    );
  }
  function fail(err) {
    const warning = $('#error');
    if (warning) {
      warning.textContent = err.message;
      warning.hidden = false;
    } else toast(err.message);
  }
  async function save(fn, msg) {
    if (working) return;
    working = true;
    try {
      const result = await fn();
      if (topic?.kind === 'reset') {
        date = today();
        tab = 'overview';
        filter = 'all';
        search = '';
        month = date.slice(0, 7) + '-01';
        window.scrollTo(0, 0);
      }
      if (result?.date) {
        date = result.date;
        month = date.slice(0, 7) + '-01';
      }
      if (
        (topic?.kind === 'move' || topic?.kind === 'new') &&
        !['calendar', 'overview', 'masters'].includes(tab)
      )
        tab = 'overview';
      dismiss();
      render();
      toast(msg);
    } catch (e) {
      fail(e);
    } finally {
      working = false;
    }
  }
  drawer.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target,
      id = topic.id;
    if (form.id === 'price-form')
      return save(
        () => S.setPrice(id, +form.dataset.minutes, +$('#new-price').value),
        'Цена обновлена на сайте',
      );
    if (form.id === 'shift-form')
      return save(
        () =>
          S.setShift(
            form.dataset.date,
            id,
            $('#dayoff').checked ? null : { start: +$('#shift-start').value, end: +$('#shift-end').value },
          ),
        'Расписание обновлено',
      );
    if (form.id === 'visit-form') {
      const data = slotInput();
      if (id) return save(() => S.move(id, data), 'Запись перенесена');
      const guest = {
        name: $('#guest-name').value,
        phone: $('#guest-phone').value,
        note: $('#guest-note').value,
        status: 'confirmed',
        price: +$('[type=submit]', form).dataset.price,
      };
      return save(() => S.create({ ...data, ...guest }), 'Запись создана');
    }
  });
  function navAction(b) {
    const { do: act, id } = b.dataset,
      key = topic?.id;
    switch (act) {
      case 'menu':
        menu(!document.body.classList.contains('nav-open'));
        break;
      case 'close':
        dismiss();
        break;
      case 'today':
        chooseDay(today());
        break;
      case 'day':
        chooseDay(b.dataset.date);
        break;
      case 'yesterday':
      case 'tomorrow':
        chooseDay(S.plus(date, act === 'tomorrow' ? 1 : -1));
        break;
      case 'prev-month':
      case 'next-month': {
        const d = new Date(month);
        d.setUTCMonth(d.getUTCMonth() + (act === 'prev-month' ? -1 : 1));
        month = d.toISOString().slice(0, 10);
        render();
        break;
      }
      case 'calendar':
      case 'masters':
        goto(act);
        break;
      case 'pending':
        goto('requests', 'pending');
        break;
      case 'filter':
        filter = id;
        render();
        break;
      case 'visit':
        visit(id);
        break;
      case 'client':
        openClient(id);
        break;
      case 'new':
        menu(false);
        visitForm(null);
        break;
      case 'create-slot':
        visitForm(null, { master: id, start: +b.dataset.minute });
        break;
      case 'sample':
        $('#guest-name').value = 'Лена Иванова';
        $('#guest-phone').value = '+7 000 012-34-56';
        break;
      case 'price':
        priceEditor(id, +b.dataset.minutes);
        break;
      case 'shift':
        shiftEditor(id);
        break;
      case 'back':
        visit(key);
        break;
      case 'move':
        visitForm(get(key));
        break;
      case 'confirm':
        save(() => S.setStatus(key, 'confirmed'), 'Запись подтверждена');
        break;
      case 'finish':
        save(() => S.setStatus(key, 'done'), 'Визит завершён');
        break;
      case 'cancel':
        show(
          'cancel',
          key,
          'Отменить запись?',
          `<p>${esc(get(key).name)}, ${longDate(get(key).date)} в ${time(get(key).start)}. Время снова станет доступно для бронирования.</p>
 <div class="dlg-actions">${btn('cancel-final', 'Отменить запись', 'primary red')}${btn('back', 'Сохранить запись', 'subtle')}</div>`,
        );
        break;
      case 'cancel-final':
        save(() => S.setStatus(key, 'cancelled'), 'Запись отменена');
        break;
      case 'reset':
        menu(false);
        show(
          'reset',
          null,
          'Начать показ заново?',
          `<p>Только в этой демоверсии будут удалены созданные заявки и изменения цен и смен. Пример расписания обновится на сегодня.</p><div class="dlg-actions">${btn('reset-final', 'Сбросить демо', 'primary red')}${btn('close', 'Оставить как есть', 'subtle')}</div>`,
        );
        break;
      case 'reset-final':
        save(() => S.reset(), 'Демоданные восстановлены');
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-do]');
    if (button) return navAction(button);
    const link = e.target.closest('#sidebar a[href^="#"]');
    if (link) {
      e.preventDefault();
      goto(link.hash.slice(1));
    }
  });
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer && e.clientX < drawer.getBoundingClientRect().left) dismiss();
  });
  drawer.addEventListener('close', () => {
    if (!drawer.open && topic) {
      topic = null;
      history.replaceState(null, '', 'admin.html#' + tab);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menu(false);
  });
  matchMedia('(min-width: 1001px)').addEventListener('change', () => menu(false));
  document.addEventListener('input', (e) => {
    if (e.target.id === 'search') {
      search = e.target.value;
      $('#matches').innerHTML = tab === 'clients' ? clients() : journal(getRows(), true);
    }
  });
  document.addEventListener('change', (e) => {
    switch (e.target.id) {
      case 'daypick':
        chooseDay(e.target.value);
        break;
      case 'visit-date':
      case 'visit-master':
      case 'visit-service':
        updateSlots();
        break;
      case 'visit-start':
        updateServicePreview();
        break;
      case 'dayoff':
        $('#hours').hidden = e.target.checked;
        break;
    }
  });
  function refresh() {
    if (working) return;
    const focus = document.activeElement,
      wasSearch = focus.id === 'search',
      caret = wasSearch ? focus.selectionStart : 0;
    render();
    if (wasSearch) {
      $('#search').focus();
      $('#search').setSelectionRange(caret, caret);
    }
    if (topic?.kind === 'visit') visit(topic.id);
    if (topic?.kind === 'client') openClient(topic.id);
    if (topic?.kind === 'new' || topic?.kind === 'move') {
      const note = $('#error');
      if (topic.id && !get(topic.id)) {
        dismiss();
        toast('Запись отсутствует в журнале');
        return;
      }
      updateSlots();
      note.hidden = false;
      note.textContent = 'Данные изменились в другой вкладке. Проверьте время и цену.';
    }
  }
  S.subscribe(refresh);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refresh();
  });
  window.addEventListener('hashchange', () => goto(getTab()));
  render();
  if (args.has('visit')) {
    const v = get(args.get('visit'));
    if (v) {
      chooseDay(v.date);
      visit(v.id);
    } else toast('Заявка не найдена в этом браузере');
  }
})();
