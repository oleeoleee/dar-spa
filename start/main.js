'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const svg = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
const photoURL = (name) => 'images/' + name + '.webp';
const price = (amount) => String(amount).replace(/(\d)(?=(\d{3})+$)/g, '$1\u00a0') + '\u00a0₽';
const chat = (text) => 'https://wa.me/79245632606?text=' + encodeURIComponent('Здравствуйте! ' + text);
const prefersLess = matchMedia('(prefers-reduced-motion: reduce)');

// Сводный прайс от 1 декабря и подробные описания из публикаций DAR.SPA.
const sources = {
  prices: 'https://www.instagram.com/dar.spa_/p/DgaTSL8N720/',
  programs: 'https://www.instagram.com/dar.spa_/p/DgaXf-3jczt/',
  reviews: 'https://2gis.ru/yakutsk/firm/70000001110277370/tab/reviews',
};
const spaCare = [
  'Аквамедитация и пилинг кожи головы',
  'Очищение, питание и увлажнение кожи головы',
  'Уход за лицом с пилингом и увлажнением',
];
const spaPlus = [...spaCare, 'Чан с вибромассажем', 'Ручной аромамассаж всего тела'];
const finish = 'Сушка волос и чаепитие';
const energy = {
  name: 'Энергия роскоши',
  photo: 'bath',
  minutes: 150,
  summary: 'Ванна с травами или лепестками роз, SPA для головы и аромамассаж.',
  steps: ['Ванна с травами или лепестками роз', ...spaCare, 'Аромамассаж тела и чаепитие'],
  note: 'На выбор спокойная музыка или якутская медитация с обрядом очищения.',
};
const friends = {
  summary: 'SPA для головы, уход за лицом, чан с вибромассажем и чай с подругами.',
  steps: [...spaPlus, finish],
};
const categories = {
  solo: {
    label: 'Для себя',
    items: [
      {
        name: 'Стандарт',
        photo: 'head',
        minutes: 60,
        cost: 5000,
        summary: 'Аквамедитация, уход за кожей головы и лица, массаж шеи и плеч.',
        steps: [...spaCare, 'Массаж шеи и плеч', finish],
      },
      {
        name: 'Премиум люкс',
        photo: 'oil',
        minutes: 120,
        cost: 7999,
        summary: 'SPA для головы и лица, чан с вибромассажем и массаж с аромамаслом.',
        steps: [...spaPlus, finish],
      },
      { ...energy, cost: 8999 },
    ],
  },
  duo: {
    label: 'Для двоих',
    items: [
      {
        name: 'Парный релакс',
        photo: 'pair',
        minutes: 90,
        cost: 9999,
        summary: 'Сауна, солевая ванна для ног и расслабляющий массаж всего тела.',
        steps: [
          'Сауна и ванна для ног с морской солью',
          'Тёплый душ',
          'Расслабляющий аромамассаж всего тела',
          'Чаепитие',
        ],
      },
      {
        name: 'Парный премиум',
        photo: 'head',
        minutes: 120,
        cost: 13000,
        summary: 'Уход за кожей головы и лица, чан с вибромассажем и аромамассаж.',
        steps: [...spaPlus, 'Чаепитие'],
      },
      { ...energy, cost: 17000 },
    ],
  },
  friends: {
    label: 'Девичники',
    items: [
      { ...friends, name: 'Девичник на троих', photo: 'tea', minutes: 120, cost: 19000, guests: '3 гостя' },
      {
        ...friends,
        name: 'Девичник на четверых',
        photo: 'pair',
        minutes: 240,
        cost: 25000,
        guests: '4 гостя',
      },
    ],
  },
  massage: {
    label: 'Массаж',
    items: [
      {
        name: 'Расслабляющий',
        photo: 'oil',
        minutes: 60,
        cost: 3500,
        summary: 'Час расслабляющего ручного массажа. Есть короткий сеанс на 45 минут.',
        short: { minutes: 45, cost: 3000 },
      },
      {
        name: 'Расслабляющий для двоих',
        photo: 'pair',
        minutes: 60,
        cost: 7000,
        summary: 'Парный ручной массаж. Можно выбрать сеанс на 45 или 60 минут.',
        short: { minutes: 45, cost: 6000 },
      },
      {
        name: 'Массаж шеи и спины',
        photo: 'hero',
        minutes: 45,
        cost: 3000,
        summary: 'Отдельный сеанс для спины и шейно-воротниковой зоны.',
      },
    ],
  },
};
const services = Object.entries(categories).flatMap(([group, category]) =>
  category.items.map((item) => ({ ...item, group, label: category.label })),
);
const bookingChoices = services.flatMap((item) => (item.short ? [{ ...item, ...item.short }, item] : [item]));
function serviceName(item) {
  if (item.group === 'massage' && !item.name.startsWith('Массаж'))
    return item.name.replace('Расслабляющий', 'Расслабляющий массаж');
  if (item.name === energy.name) return item.name + (item.group === 'duo' ? ' для двоих' : ' для одного');
  return item.name;
}
function statusLine(item) {
  const n = item.guests || (item.group === 'duo' || item.name.endsWith('для двоих') ? '2 гостя' : '');
  return `<span class="card-base"><span class="time">${svg('time')}${item.minutes} мин${n ? ' · ' + n : ''}</span><strong>${price(item.cost)}</strong></span>`;
}

function choose(group) {
  $$('.filters button').forEach((button) =>
    button.setAttribute('aria-pressed', String(group === button.dataset.filter)),
  );
  const list = $('.program-list');
  list.classList.toggle('dual', categories[group].items.length === 2);
  list.replaceChildren();
  for (const item of services.filter((it) => it.group === group)) {
    const card = document.createElement('button');
    card.className = 'card';
    card.dataset.photoName = item.photo;
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute(
      'aria-label',
      `${serviceName(item)}, ${item.minutes} минут, ${price(item.cost)}. Подробнее и запись`,
    );
    card.innerHTML = `
      <span class="card-media"><img loading="lazy" src="${photoURL(item.photo)}" alt=""></span>
      <span class="card-main">
        <span class="card-top"><span class="card-title">${item.name}</span>${svg('diagonal')}</span>
        <span class="card-desc">${item.summary}</span>
        ${statusLine(item)}
      </span>`;
    card.addEventListener('click', () => showDetails(item));
    list.append(card);
  }
}
$$('.filters button').forEach((button) =>
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') !== 'true') choose(button.dataset.filter);
  }),
);
choose('solo');

// Общая оболочка для записи, программы и подарка. Ссылка только готовит текст.
const details = $('#details');
const showDialog = (dialog) => {
  setMenu(false);
  dialog.showModal();
  dialog.scrollTop = 0;
};
for (const dialog of $$('dialog')) {
  $('.close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (
      event.clientX < b.left ||
      event.clientX > b.right ||
      event.clientY < b.top ||
      event.clientY > b.bottom
    )
      dialog.close();
  });
}
function showDetails(item, gift = false) {
  const title = item?.name || (gift ? 'Подарочный сертификат' : 'Запись в DAR.SPA');
  const label = item?.label || (gift ? 'В подарок' : 'Якутск');
  const image = item?.photo || (gift ? 'gift' : '');
  let intro = '',
    field = '',
    action = 'Написать в WhatsApp';
  if (item) {
    intro = item.steps
      ? '<ul>' + item.steps.map((step) => `<li>${step}</li>`).join('') + '</ul>'
      : `<p>${item.summary}</p>`;
    if (item.note) intro += `<p>${item.note}</p>`;
    if (item.short) {
      field = `<label>Продолжительность<select id="choice">${[item, item.short].map((i) => `<option value="${i.minutes}">${i.minutes} минут · ${price(i.cost)}</option>`).join('')}</select></label>`;
    }
    action = 'Записаться в WhatsApp';
  } else if (gift) {
    intro =
      '<p>Выберите, кому хотите подарить отдых. Администратор подскажет доступные варианты и условия оформления.</p>';
    field =
      '<label>Для кого подарок<select id="choice"><option>Для одного</option><option>Для двоих</option><option>Для компании</option><option>Пока не знаю</option></select></label>';
  } else {
    intro =
      '<p>Выберите услугу или попросите совета. Администратор поможет подобрать удобное время в WhatsApp или по телефону.</p>';
    const groups = Object.entries(categories).map(([group, category]) => {
      const options = bookingChoices
        .map((s, i) =>
          s.group === group
            ? `<option value="${i}">${serviceName(s)} · ${s.minutes} мин · ${price(s.cost)}</option>`
            : '',
        )
        .join('');
      return `<optgroup label="${category.label}">${options}</optgroup>`;
    });
    field = `<label>Программа или массаж<select id="choice"><option value="">Помогите с выбором</option>${groups.join('')}</select></label><div class="chosen-summary" aria-live="polite"></div>`;
  }
  $('#detail-content').innerHTML = `
    ${image ? `<img class="dialog-image" src="${photoURL(image)}" alt="">` : ''}
    <div class="dialog-text">
      <div class="eyebrow">${label}</div><h2 id="detail-title">${title}</h2>
      ${item && !item.short ? statusLine(item) : ''}${intro}${field}
      <a class="pill" id="whatsapp" target="_blank" rel="noopener noreferrer">${svg('wa')}${action}</a>
      <a class="call" href="tel:+79245632606">${svg('phone')}+7 924 563-26-06</a>
    </div>`;
  const choice = $('#choice');
  function updateLink() {
    const selection = choice?.value;
    const service = item || (!gift && selection !== '' ? bookingChoices[selection] : null);
    if (!gift && !item)
      $('.chosen-summary').textContent = service
        ? `${serviceName(service)}, ${service.minutes} мин · ${price(service.cost)}`
        : '';
    let text = 'Хочу записаться в DAR.SPA. Помогите, пожалуйста, выбрать программу.';
    if (gift) {
      text =
        'Хочу приобрести подарочный сертификат DAR.SPA' +
        (selection === 'Пока не знаю' ? '' : ' ' + selection.toLowerCase()) +
        '. Подскажите, пожалуйста, варианты и стоимость.';
    } else if (service) {
      const minutes = item?.short ? selection : service.minutes;
      text = `Хочу записаться в DAR.SPA на ${service.group === 'massage' ? serviceName(service).toLowerCase() : 'программу «' + serviceName(service) + '»'}, ${minutes} мин. Подскажите, пожалуйста, свободное время.`;
    }
    $('#whatsapp').href = chat(text);
  }
  choice?.addEventListener('change', updateLink);
  updateLink();
  showDialog(details);
}
$$('[data-book]').forEach((button) => button.addEventListener('click', () => showDetails(null)));
$('[data-gift]').addEventListener('click', () => showDetails(null, true));

// Слайды меняются только по действию гостя. Вертикальный скролл остаётся свободным.
function makeCarousel(root, count, render, start = 0) {
  let index = start,
    origin = null;
  function set(next) {
    index = (next + count) % count;
    render(index);
  }
  $('.prev', root).addEventListener('click', () => set(index - 1));
  $('.next', root).addEventListener('click', () => set(index + 1));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') set(index + 1);
    if (event.key === 'ArrowLeft') set(index - 1);
  });
  root.addEventListener(
    'touchstart',
    (event) => {
      origin = event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true },
  );
  root.addEventListener(
    'touchend',
    (event) => {
      if (!origin) return;
      const dx = event.changedTouches[0].clientX - origin.clientX;
      const dy = event.changedTouches[0].clientY - origin.clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.4 * Math.abs(dy)) set(index + (dx < 0 ? 1 : -1));
      origin = null;
    },
    { passive: true },
  );
  root.addEventListener('touchcancel', () => {
    origin = null;
  });
  return set;
}
const slides = [
  {
    kicker: $('#hero-kicker').textContent,
    heading: $('h1').innerHTML,
    lead: $('#hero-lead').innerHTML,
    button: 'Выбрать программу',
  },
  {
    kicker: 'Авторская программа',
    heading: 'Энергия <em>роскоши</em>',
    lead: 'Ванна с лепестками роз, SPA для головы<br class="wide-break"> и массаж. Два с половиной часа для себя.',
    button: 'О программе',
    program: services.find((s) => s.group === 'solo' && s.name === energy.name),
  },
  {
    kicker: 'Массаж в DAR.SPA',
    heading: 'Время <em>замедлиться</em>',
    lead: 'Массаж шеи и спины или расслабляющий сеанс для одного или двоих.',
    button: 'Выбрать массаж',
    group: 'massage',
  },
];
let activeSlide = slides[0];
const hero = $('.hero');
makeCarousel(hero, slides.length, (i) => {
  activeSlide = slides[i];
  $$('.visuals img').forEach((img, n) => img.classList.toggle('current', i === n));
  hero.classList.toggle('alternate', i !== 0);
  hero.classList.toggle('long-title', i === 2);
  $('#hero-kicker').textContent = activeSlide.kicker;
  $('h1').innerHTML = activeSlide.heading;
  $('#hero-lead').innerHTML = activeSlide.lead;
  $('.hero-link span').textContent = activeSlide.button;
  $('.progress span').textContent = '0' + (i + 1);
  $('.progress i').style.setProperty('--offset', i * 100 + '%');
  if (!prefersLess.matches) $('.hero-copy').animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 225 });
});
$('.hero-link').addEventListener('click', (event) => {
  if (activeSlide.program) {
    event.preventDefault();
    showDetails(activeSlide.program);
  } else if (activeSlide.group) {
    choose(activeSlide.group);
  }
});

const gallery = [
  ['tea', 'Чаепитие после процедур'],
  ['pair', 'Отдых вдвоём'],
  ['bath', 'Ванна с лепестками роз'],
  ['head', 'Аквамедитация'],
  ['oil', 'Массаж с аромамаслом'],
];
const viewer = $('#viewer');
const showPhoto = makeCarousel(viewer, gallery.length, (i) => {
  const [image, caption] = gallery[i];
  const photo = $('img', viewer);
  photo.src = photoURL(image);
  photo.alt = caption;
  $('figcaption', viewer).textContent = `${caption}  ·  ${i + 1} / ${gallery.length}`;
});
$$('[data-photo]').forEach((button) =>
  button.addEventListener('click', () => {
    showPhoto(Number(button.dataset.photo));
    showDialog(viewer);
  }),
);

const reviewTrack = $('.review-track');
const reviews = [
  [$('blockquote', reviewTrack).textContent, $('figcaption', reviewTrack).textContent],
  ['«Райское место для отдыха семьей, с подругами»', 'Ева Ш.'],
  ['«Особенно понравился спа для волос»', 'Тато Тато'],
];
makeCarousel(reviewTrack, reviews.length, (i) => {
  $('blockquote', reviewTrack).textContent = reviews[i][0];
  $('figcaption', reviewTrack).textContent = reviews[i][1];
  if (!prefersLess.matches)
    $('figure', reviewTrack).animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 200 });
});

const mobileNav = $('#mobile-nav'),
  menuButton = $('.hamburger');
mobileNav.innerHTML =
  $$('.navigation a')
    .map((a) => `<a href="${a.getAttribute('href')}">${a.textContent}${svg('arr')}</a>`)
    .join('') + $('.header-phone').outerHTML.replace('header-phone', 'menu-call');
function setMenu(open) {
  mobileNav.hidden = !open;
  $('.shade').hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  $('main').inert = open;
  $('footer').inert = open;
  if (open && !prefersLess.matches)
    mobileNav.animate(
      [
        { opacity: 0, transform: 'translateY(-5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 190, easing: 'ease-out' },
    );
}
menuButton.addEventListener('click', () => setMenu(mobileNav.hidden));
$('.shade').addEventListener('click', () => setMenu(false));
$$('#site-header a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !mobileNav.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
matchMedia('(min-width:960px)').addEventListener('change', () => setMenu(false));
