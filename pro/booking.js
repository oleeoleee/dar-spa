'use strict';

(() => {
  const S = window.Spa;
  const $ = id => document.getElementById(id);
  if (!S) { $('unavailable').hidden = false; return; }
  const params = new URLSearchParams(location.search);
  const pictures = {
    energy:'water', standard:'head', 'premium-lux':'care', relax:'wood',
    'pair-premium':'pair', 'pair-relax':'oil', 'pair-energy':'bath',
    'friends-three':'tea', 'friends-four':'linen', 'relax-massage':'oil',
    'pair-massage':'pair', neck:'hero',
  };
  const photo = slug => 'images/' + (pictures[slug] || 'water') + '.webp';
  const cash = n => n.toLocaleString('ru-RU') + ' ₽';
  const format = (day, options = {day:'numeric', month:'long'}) =>
    new Date(day + 'T12:00:00Z').toLocaleDateString('ru-RU', {...options, timeZone:'UTC'});
  const staff = ids => ids.map(id => S.masters.find(m => m.id === id)?.name).filter(Boolean).join(' и ');
  const periodOf = t => t < 720 ? 0 : t < 1080 ? 1 : 2;
  const periods = ['Утро','День','Вечер'];
  let services;
  try { services = S.services(); }
  catch (error) {
    $('unavailable').textContent = error.message;
    $('unavailable').hidden = false;
    return;
  }
  const requested = Number(params.get('minutes'));
  const options = item => item.short ? [item.short, item] : [item];
  const supports = item => options(item).some(o => o.minutes === requested);
  let service = services.find(s => s.slug === params.get('service')) || services.find(supports) || services[0];
  let minutes = supports(service) ? requested : service.minutes;
  let master = S.masters.find(m => m.id === params.get('master'))?.id || '';
  let today = S.today(), date = today, offset = 0, period = 0, start = null;
  let currentPrice, sending = false, visitId = params.get('visit');
  const pages = [0,7,14,21,23];
  const available = day => S.slots({slug:service.slug, minutes, date:day, master});
  const price = () => options(service).find(o => o.minutes === minutes).price;
  const pageOf = day => {
    const index = pages.findIndex(n => day <= S.plus(today,n+6));
    return pages[index < 0 ? 0 : index];
  };
  function closestDay() {
    for (let i=0; i<30; i++) {
      const day = S.plus(today,i);
      if (available(day).length) return day;
    }
  }
  function message(id, text = '') {
    $(id).textContent = text;
    $(id).hidden = !text;
  }
  function pick(key, value, label, active) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.dataset[key] = value;
    b.setAttribute('aria-pressed',String(active));
    return b;
  }
  function paint(id, buttons) {
    // Keep keyboard focus when a choice or a live update redraws a group.
    const group = $(id);
    const selected = group.contains(document.activeElement) ? document.activeElement : null;
    const match = selected && buttons.find(b => JSON.stringify(b.dataset) === JSON.stringify(selected.dataset));
    group.replaceChildren(...buttons);
    if (match) match.focus({preventScroll:true});
  }
  function renderOptions() {
    paint('durations', options(service).map(o => {
      const b = pick('minutes', o.minutes, o.minutes+' мин', minutes === o.minutes);
      if (!service.short) {
        const label = document.createElement('span');
        label.textContent = b.textContent;
        label.dataset.minutes = o.minutes;
        return label;
      }
      return b;
    }));
    $('team-hint').hidden = service.guests === 1;
    paint('masters', [{id:'',name:'Любой'}, ...S.masters].map(m => {
      const b = pick('master', m.id, m.name, m.id === master);
      if (m.id) {
        const img = new Image();
        img.src = 'images/'+m.id+'.webp';
        img.alt = '';
        b.prepend(img);
      } else {
        const icon = document.createElement('span');
        icon.className = 'book-any';
        icon.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0m0-17a4 4 0 0 1 0 8m2 3a7 7 0 0 1 4 6"/></svg>';
        b.prepend(icon);
      }
      return b;
    }));
    $('photo').src = photo(service.slug);
    $('service-name').textContent = service.name;
    $('spec').textContent = minutes+' мин · '+service.guests+(service.guests === 1 ? ' гость' : ' гостя');
  }
  function renderDates() {
    const first = S.plus(today,offset), last = S.plus(first,6);
    const month = day => format(day,{month:'long'});
    const title = month(first) + (first.slice(0,7) !== last.slice(0,7) ? ' / '+month(last) : ' '+first.slice(0,4));
    $('calendar-title').textContent = title[0].toUpperCase()+title.slice(1);
    $('prev').disabled = offset === 0;
    $('next').disabled = offset === 23;
    paint('dates', Array.from({length:7}, (_,i) => {
      const day = S.plus(first,i);
      const b = pick('date',day,format(day,{weekday:'short'}),day === date);
      const label = format(day,{weekday:'long',day:'numeric',month:'long'});
      b.setAttribute('aria-label',(day === today ? 'Сегодня, ' : '') + label);
      if (day === today) b.setAttribute('aria-current','date');
      const n = document.createElement('b');
      n.textContent = Number(day.slice(-2));
      b.append(n);
      return b;
    }));
  }
  function renderSchedule() {
    const slots = available(date);
    const selected = slots.find(s => s.start === start);
    if (start !== null && !selected) {
      start = null;
      message('schedule-info','Время больше недоступно. Выберите другое.');
    }
    const parts = periods.map((_,i) => slots.filter(s => periodOf(s.start) === i));
    if (!parts[period].length && slots.length) period = periodOf(slots[0].start);
    $('periods').hidden = $('slots').hidden = !slots.length;
    $('empty-day').hidden = !!slots.length;
    if (!slots.length) {
      const next = closestDay();
      $('nearest').hidden = !next;
      if (next) {
        $('nearest').textContent = 'Ближайшая дата · '+format(next);
        $('nearest').dataset.nearest = next;
      }
    }
    paint('periods', periods.map((p,i) => {
      const b = pick('period',i,p,i === period);
      b.disabled = !parts[i].length;
      return b;
    }));
    paint('slots',parts[period].map(s => pick('start',s.start,S.time(s.start),s.start === start)));
    $('when').textContent = format(date) + (selected ? ', '+S.time(start)+' – '+S.time(start+minutes) : ' · выберите время');
    $('who').textContent = selected ? staff(selected.masters) : (staff([master]) || 'Любой свободный мастер');
    currentPrice = price();
    $('price').textContent = cash(currentPrice);
  }
  function resetTime() {
    start = null;
    message('schedule-info');
    message('issue');
  }
  function selectDate(day) {
    resetTime();
    date = day;
    if (date < S.plus(today,offset) || date > S.plus(today,offset+6)) offset = pageOf(date);
    renderDates();
    renderSchedule();
  }
  function setPreferences() {
    renderOptions();
    selectDate(date);
  }
  for (const [group, label] of Object.entries({solo:'Для одного',duo:'Для двоих',friends:'Для компании',massage:'Массаж'})) {
    const g = document.createElement('optgroup');
    g.label = label;
    for (const s of services.filter(x => x.group === group)) {
      g.append(new Option(s.name + ' · ' + s.guests + (s.guests === 1 ? ' гость' : ' гостя'),s.slug));
    }
    $('service').append(g);
  }
  $('service').value = service.slug;
  $('service').onchange = e => {
    service = S.services().find(s => s.slug === e.target.value);
    minutes = service.minutes;
    setPreferences();
  };
  $('reserve').addEventListener('click',e => {
    const b = e.target.closest('button');
    if (!b || sending) return;
    const d = b.dataset;
    if ('minutes' in d && minutes !== +d.minutes) {
      minutes = +d.minutes;
      setPreferences();
    } else if ('master' in d && master !== d.master) {
      master = d.master;
      setPreferences();
    } else if (b.id === 'prev' || b.id === 'next') {
      offset = pages[pages.indexOf(offset)+(b.id === 'next' ? 1 : -1)];
      selectDate(S.plus(today,offset));
    } else if ('date' in d || 'nearest' in d) {
      selectDate(d.date || d.nearest);
    } else if ('period' in d && period !== +d.period) {
      resetTime();
      period = +d.period;
      renderSchedule();
    } else if ('start' in d) {
      resetTime();
      start = +d.start;
      renderSchedule();
    } else if (b.id === 'example') {
      $('name').value = 'Вера Примерова';
      $('phone').value = '+7 (000) 123-45-67';
      clearErrors();
    }
  });
  const statusText = {
    pending:['Заявка создана','Ожидает подтверждения администратора. Здесь появятся изменения времени и статуса.'],
    confirmed:['Запись подтверждена','Администратор подтвердил визит. Время указано по Якутску.'],
    done:['Визит завершён','Спасибо за визит в DAR.SPA.'],
    cancelled:['Запись отменена','Если планы изменились, можно подобрать другую дату.'],
  };
  function renderResult(record) {
    $('reserve').hidden = true;
    $('result').hidden = false;
    $('details').replaceChildren();
    $('visit-admin').hidden = $('visit-photo').hidden = !record;
    if (!record) {
      $('status').textContent = 'Заявка не найдена';
      $('status').dataset.status = 'missing';
      $('status-text').textContent = 'В этом браузере нет такой записи. Возможно, демоданные сбросили.';
      return;
    }
    const [title,description] = statusText[record.status];
    $('status').textContent = title;
    $('status').dataset.status = record.status;
    $('status-text').textContent = description;
    $('visit-photo').src = photo(record.slug);
    $('visit-admin').href = 'admin.html?' + new URLSearchParams({date:record.date,visit:record.id});
    for (const [name,text] of [
      ['Услуга',services.find(s => s.slug === record.slug)?.name],
      ['Визит',format(record.date)+', '+S.time(record.start)+' – '+S.time(record.start+record.minutes)],
      ['Длительность',record.minutes+' мин'],
      [record.masters.length === 1 ? 'Мастер' : 'Мастера',staff(record.masters)],
      ['Стоимость',cash(record.price)],
    ]) {
      const row = document.createElement('div'), label = document.createElement('dt'), value = document.createElement('dd');
      label.textContent = name;
      value.textContent = text;
      row.append(label,value);
      $('details').append(row);
    }
  }
  function refresh() {
    if (sending) return;
    if (visitId) {
      renderResult(S.list().find(r => r.id === visitId));
      return;
    }
    if (today !== S.today()) {
      today = S.today();
      if (date < today) {
        start = null;
        date = today;
        message('schedule-info','В Якутске начался новый день. Проверьте дату и выберите время.');
      }
      offset = pageOf(date);
      renderDates();
    }
    service = S.services().find(s => s.slug === service.slug);
    const changed = currentPrice !== price();
    renderSchedule();
    if (changed) message('issue','Стоимость изменилась. Новая цена '+cash(currentPrice)+'. Проверьте её перед записью.');
  }
  function clearErrors() {
    message('issue');
    for (const id of ['name','phone']) $(id).removeAttribute('aria-invalid');
  }
  function invalid(id,text) {
    $(id).setAttribute('aria-invalid','true');
    message('issue',text);
    $(id).focus();
  }
  $('reserve').addEventListener('input',clearErrors);
  $('reserve').addEventListener('submit',async e => {
    e.preventDefault();
    if (sending || visitId) return;
    clearErrors();
    if (start === null) {
      message('schedule-info','Выберите свободное время для записи.');
      message('issue','Сначала выберите время визита.');
      const control = $('slots').querySelector('button') || $('dates').querySelector('[aria-pressed=true]');
      control.focus();
      return;
    }
    const name = $('name').value.trim(), phone = $('phone').value.trim().replace(/[–—‐‑]/g,'-');
    if (name.length < 2) return invalid('name','Укажите имя минимум из двух символов.');
    if (!/^(?:\+7|7|8)?\d{10}$/.test(phone.replace(/[\s()-]/g,''))) {
      return invalid('phone','Введите 10 цифр номера с кодом оператора. В начале можно указать +7 или 8.');
    }
    sending = true;
    $('submit').disabled = true;
    $('reserve').inert = true;
    try {
      const record = await S.create({slug:service.slug,minutes,date,start,master,price:currentPrice,name,phone,note:$('note').value});
      visitId = record.id;
      try { history.replaceState(null,'','?visit='+encodeURIComponent(visitId)); } catch {}
      renderResult(record);
      $('status').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    } catch (error) {
      sending = false;
      refresh();
      message('issue',error.message);
    } finally {
      $('reserve').inert = false;
      $('submit').disabled = false;
      sending = false;
    }
  });
  if (visitId) refresh();
  else {
    date = closestDay() || today;
    $('reserve').hidden = false;
    setPreferences();
  }
  S.subscribe(refresh);
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',() => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden && !visitId) refresh(); },60000);
})();
