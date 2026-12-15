'use strict';

(() => {
  const KEY = 'darspa-demo-v1';
  const OPEN = 9 * 60,
    CLOSE = 24 * 60,
    STEP = 30;
  const masters = [
    { id: 'alexandra', name: 'Александра' },
    { id: 'svetlana', name: 'Светлана' },
    { id: 'angelika', name: 'Анжелика' },
  ];
  const rooms = [
    { id: 'lotus', name: 'Лотос' },
    { id: 'camellia', name: 'Камелия' },
  ];
  const staff = masters.map((m) => m.id);
  const transitions = { pending: ['confirmed', 'cancelled'], confirmed: ['done', 'cancelled'] };
  const listeners = new Set();

  function requireValue(test, message) {
    if (!test) throw new Error(message);
  }

  // Календарная дата и время салона не зависят от часового пояса устройства.
  const dayFormat = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Yakutsk',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const today = () => dayFormat.format(Date.now());
  const midnight = (date) => Date.parse(date + 'T00:00:00+09:00');
  const pad = (n) => String(n).padStart(2, '0');
  const time = (minutes) => pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);

  function validDate(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const value = new Date(date + 'T00:00:00Z');
    return Number.isFinite(value.getTime()) && value.toISOString().slice(0, 10) === date;
  }

  function plus(date, days) {
    requireValue(validDate(date) && Number.isInteger(days), 'Проверьте дату.');
    const value = new Date(date + 'T00:00:00Z');
    value.setUTCDate(value.getUTCDate() + days);
    return value.toISOString().slice(0, 10);
  }

  function service(state, slug, minutes) {
    const item = serviceData.find((s) => s.slug === slug);
    const option = item?.minutes === minutes ? item : item?.short?.minutes === minutes ? item?.short : null;
    requireValue(option, 'Выберите услугу и доступную продолжительность.');
    return { guests: item.guests, price: state.prices[slug + ':' + minutes] ?? option.price };
  }

  function services() {
    const state = read();
    return serviceData.map((s) => {
      const current = { ...s, price: service(state, s.slug, s.minutes).price };
      if (s.short) current.short = { ...s.short, price: service(state, s.slug, s.short.minutes).price };
      return current;
    });
  }

  function shiftFor(state, date, id) {
    requireValue(validDate(date) && staff.includes(id), 'Выберите мастера и дату.');
    const saved = state.shifts[date + ':' + id];
    return saved === undefined ? { start: OPEN, end: CLOSE } : saved;
  }

  // Освобождаем кабинет и мастеров ровно в минуту окончания, в том числе для 45-минутных сеансов.
  function schedule(state, date, exclude) {
    const entries = state.entries.filter(
      (r) => r.date === date && r.status !== 'cancelled' && r.id !== exclude,
    );
    const shifts = new Map(staff.map((id) => [id, shiftFor(state, date, id)]));
    const workload = (id) => entries.reduce((sum, r) => sum + (r.masters.includes(id) ? r.minutes : 0), 0);
    const ordered = [...staff].sort((a, b) => workload(a) - workload(b));

    return function allocate(start, minutes, guests, master) {
      const end = start + minutes;
      if (!Number.isInteger(start) || start % STEP || start < OPEN || end > CLOSE) return null;
      const busy = entries.filter((r) => r.start < end && r.start + r.minutes > start);
      const room = rooms.find(
        (room, i) => (guests === 1 || i === 1) && !busy.some((r) => r.room === room.id),
      );
      if (!room) return null;
      const available = ordered.filter((id) => {
        const shift = shifts.get(id);
        return shift && start >= shift.start && end <= shift.end && !busy.some((r) => r.masters.includes(id));
      });
      const needed = guests > 1 ? 2 : 1;
      if (available.length < needed || (master && !available.includes(master))) return null;
      const team = master ? [master, ...available.filter((id) => id !== master)] : available;
      return { start, masters: team.slice(0, needed), room: room.id };
    };
  }

  function slots({ slug, minutes, date, master, exclude }) {
    if (!validDate(date) || date < today() || (master && !staff.includes(master))) return [];
    const state = read();
    const { guests } = service(state, slug, minutes);
    const allocate = schedule(state, date, exclude);
    const now = Date.now(),
      day = midnight(date);
    const result = [];
    for (let start = OPEN; start + minutes <= CLOSE; start += STEP) {
      if (day + start * 60000 < now) continue;
      const slot = allocate(start, minutes, guests, master);
      if (slot) result.push(slot);
    }
    return result;
  }

  function checkedSlot(state, date, start, master, item, minutes, exclude) {
    requireValue(validDate(date) && Number.isInteger(start), 'Выберите дату и время.');
    requireValue(midnight(date) + start * 60000 >= Date.now(), 'Это время уже прошло. Выберите другое.');
    requireValue(!master || staff.includes(master), 'Выберите мастера из списка.');
    const slot = schedule(state, date, exclude)(start, minutes, item.guests, master);
    requireValue(slot, 'Это время уже недоступно. Выберите другое время или мастера.');
    return slot;
  }

  // Изменения читают журнал заново под общей для вкладок блокировкой.
  // В браузерах без Web Locks чтение, проверка и запись идут синхронно в одной микрозадаче.
  function exclusive(fn) {
    if (window.navigator?.locks?.request) return window.navigator.locks.request(KEY, fn);
    return Promise.resolve().then(fn);
  }

  function notify() {
    for (const fn of [...listeners]) {
      try {
        fn();
      } catch (error) {
        console.error(error);
      }
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) notify();
  });

  // При первом открытии разных вкладок журнал заполняется только один раз.
  let initial;
  function raw() {
    try {
      return window.localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }

  function read() {
    const json = raw() ?? (initial ??= JSON.stringify(demo()));
    let data;
    try {
      data = JSON.parse(json);
    } catch {
      /* Используем явный сброс вместо потери данных. */
    }
    requireValue(
      Array.isArray(data?.entries) && data.prices && data.shifts,
      'Не удалось прочитать журнал. Сбросьте демоданные.',
    );
    return data;
  }

  function save(state) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      throw new Error('Не удалось сохранить данные. Разрешите локальное хранение в браузере.');
    }
  }

  function edit(change) {
    return exclusive(() => {
      const state = read();
      const result = change(state);
      save(state);
      notify();
      return result;
    });
  }

  function existing(state, id) {
    const entry = state.entries.find((r) => r.id === id);
    requireValue(entry, 'Запись не найдена. Обновите журнал.');
    return entry;
  }

  function create({ slug, minutes, date, start, master, name, phone, note, price, status = 'pending' }) {
    return edit((state) => {
      const item = service(state, slug, minutes);
      requireValue(
        price === undefined || item.price === price,
        'Цена изменилась. Проверьте стоимость и повторите запись.',
      );
      requireValue(['pending', 'confirmed'].includes(status), 'Проверьте статус новой записи.');
      const client = String(name ?? '').trim();
      const contact = String(phone ?? '')
        .trim()
        .replace(/[–—‐‑]/g, '-');
      requireValue(client.length >= 2, 'Укажите имя гостя.');
      requireValue(
        /^(?:\+7|7|8)?\d{10}$/.test(contact.replace(/[()\s-]/g, '')),
        'Укажите российский номер телефона с кодом города или оператора.',
      );
      const slot = checkedSlot(state, date, start, master, item, minutes);
      const id =
        window.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      const entry = {
        id,
        slug,
        minutes,
        date,
        ...slot,
        price: item.price,
        name: client,
        phone: contact,
        note: String(note ?? '').trim(),
        status,
        createdAt: Date.now(),
        seed: false,
      };
      state.entries.push(entry);
      return entry;
    });
  }

  function move(id, { date, start, master }) {
    return edit((state) => {
      const entry = existing(state, id);
      requireValue(
        ['pending', 'confirmed'].includes(entry.status),
        'Перенести можно только ожидающую или подтверждённую запись.',
      );
      const item = service(state, entry.slug, entry.minutes);
      const slot = checkedSlot(state, date, start, master, item, entry.minutes, id);
      return Object.assign(entry, { date }, slot);
    });
  }

  function setStatus(id, status) {
    return edit((state) => {
      const entry = existing(state, id);
      requireValue(
        transitions[entry.status]?.includes(status),
        'Этот переход статуса недоступен. Обновите журнал.',
      );
      if (status === 'done') {
        requireValue(midnight(entry.date) + entry.start * 60000 <= Date.now(), 'Дождитесь начала сеанса.');
      }
      entry.status = status;
      return entry;
    });
  }

  function setShift(date, id, shift) {
    return edit((state) => {
      shiftFor(state, date, id);
      if (shift !== null) {
        const { start, end } = shift || {};
        requireValue(
          Number.isInteger(start) &&
            Number.isInteger(end) &&
            start >= OPEN &&
            start < end &&
            end <= CLOSE &&
            start % STEP === 0 &&
            end % STEP === 0,
          'Укажите смену с 09:00 до 24:00 с шагом в полчаса.',
        );
      }
      const conflict = state.entries.find(
        (r) =>
          r.date === date &&
          r.status !== 'cancelled' &&
          r.masters.includes(id) &&
          (!shift || r.start < shift.start || r.start + r.minutes > shift.end),
      );
      if (conflict)
        throw new Error(
          'На ' + time(conflict.start) + ' есть запись вне новой смены. Сначала перенесите её.',
        );
      state.shifts[date + ':' + id] = shift && { start: shift.start, end: shift.end };
      return state.shifts[date + ':' + id];
    });
  }

  function setPrice(slug, minutes, price) {
    return edit((state) => {
      service(state, slug, minutes);
      requireValue(
        Number.isSafeInteger(price) && price > 0,
        'Укажите цену в рублях целым числом больше нуля.',
      );
      state.prices[slug + ':' + minutes] = price;
      return price;
    });
  }

  function reset() {
    return exclusive(() => {
      const state = demo();
      save(state);
      notify();
    });
  }

  function demo() {
    const state = { entries: [], prices: {}, shifts: {} };
    const now = Date.now(),
      base = today();
    // Демонстрационные гости. Код 000 исключает случайное совпадение с номерами клиентов.
    const given =
      'Сардана Кристина Алина Варвара Мария Айталина София Полина Сайыына Анна Татьяна Кира Лена Ольга Людмила Дарья Мадина Настя Валерия Юлия Ирина Айыына Лилия'.split(
        ' ',
      );
    const family =
      'Ефремова Григорьева Соловьёва Попова Жукова Лукина Петрова Фёдорова Белова Никитина Семёнова Игнатьева Захарова Дьяконова Соколова Пахомова Кириллова Михайлова Винокурова'.split(
        ' ',
      );
    const men = [
      'Дмитрий Орлов',
      'Павел Козлов',
      'Алдан Борисов',
      'Иван Макаров',
      'Семён Павлов',
      'Антон Андреев',
    ];
    const notes = [
      'Вызвать такси после сеанса',
      'Впервые в салоне',
      'Подарочный сертификат',
      'Связаться в сообщениях',
      'Уточнить время накануне',
    ];
    const current = [
      [540, 'standard', 0],
      [600, 'pair-premium', 1],
      [690, 'relax-massage', 0, 45],
      [780, 'energy', 2],
      [840, 'pair-relax', 0],
      [990, 'neck', 1],
      [1080, 'pair-massage', 2],
      [1140, 'premium-lux', 0],
      [1230, 'pair-relax', 1],
    ];
    const tomorrow = [
      [570, 'premium-lux', 2],
      [660, 'pair-energy', 0],
      [840, 'relax-massage', 1],
      [960, 'friends-three', 2],
      [1110, 'standard', 0],
      [1200, 'pair-premium', 1],
    ];
    const singles = ['energy', 'standard', 'relax', 'relax-massage', 'premium-lux', 'neck'];
    const pairs = ['pair-massage', 'pair-premium', 'pair-relax', 'pair-energy', 'friends-three'];
    let serial = 0;
    function populate(offset, plan) {
      const date = plus(base, offset);
      const day = midnight(date);
      const remaining = plan.filter(([start]) => day + start * 60000 >= now);
      const waiting = new Set();
      if (offset > 0) waiting.add(plan[1]);
      if (offset === 0 && remaining.length) {
        waiting.add(remaining.length > 2 ? remaining[1] : remaining[0]);
        waiting.add(remaining.at(-1));
      }
      for (const row of plan) {
        const [start, slug, preferred, duration] = row;
        const serviceInfo = serviceData.find((s) => s.slug === slug);
        const minutes = duration ?? serviceInfo.minutes;
        const { guests, price } = service(state, slug, minutes);
        const allocate = schedule(state, date);
        const slot = allocate(start, minutes, guests, staff[preferred]) || allocate(start, minutes, guests);
        requireValue(slot, 'Проверьте время в демонстрационном журнале.');
        const n = serial++;
        const phone = String(1100037 + ((n * 534701) % 8790000));
        const name =
          offset === 0 && (start === 690 || start === 1080)
            ? men[start === 690 ? 0 : 1]
            : offset === 1 && start === 840
              ? men[2]
              : offset < 0 && offset % 4 === 0 && row === plan[0]
                ? men[2 - offset / 4]
                : given[n % given.length] + ' ' + family[n % family.length];
        const visit = day + start * 60000;
        const status = visit + minutes * 60000 <= now ? 'done' : waiting.has(row) ? 'pending' : 'confirmed';
        const ago = status === 'pending' ? 8 + (n % 51) : 120 + ((n * 241) % 3800);
        state.entries.push({
          id: 'demo-' + date + '-' + n,
          slug,
          minutes,
          date,
          ...slot,
          price,
          name,
          phone: '+7 000 ' + phone.slice(0, 3) + '-' + phone.slice(3, 5) + '-' + phone.slice(5),
          note: n % 3 === 0 ? notes[n % notes.length] : '',
          status,
          createdAt: Math.min(now, visit) - ago * 60000,
          seed: true,
        });
      }
    }

    populate(0, current);
    populate(1, tomorrow);
    for (let offset = -14; offset <= 6; offset++) {
      if (offset === 0 || offset === 1) continue;
      const d = offset + 14;
      const count = (offset < 0 ? 4 : 2) + ((d * 3 + 1) % 4);
      const plan = Array.from({ length: count }, (_, i) => {
        const start = 540 + Math.round((23 * i) / (count - 1) + ((d + i) % 2)) * 30;
        const options = i % 2 ? pairs : singles;
        const slug = i === 1 && d % 6 === 0 ? 'friends-four' : options[(d + i) % options.length];
        return [start, slug, (d + i) % 3];
      });
      populate(offset, plan);
    }
    return state;
  }

  window.Spa = {
    masters,
    rooms,
    today,
    plus,
    time,
    services,
    list: () => read().entries,
    slots,
    shift: (date, id) => shiftFor(read(), date, id),
    create,
    move,
    setStatus,
    setShift,
    setPrice,
    reset,
    subscribe,
  };

  if (raw() === null) {
    exclusive(() => {
      if (raw() === null) save(read());
    }).catch(() => {
      /* При запрете хранения чтение доступно, при записи покажем ошибку. */
    });
  }
})();
