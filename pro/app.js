"use strict";
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const { page, service, master } = document.body.dataset;
  const query = new URLSearchParams(location.search);
  let catalog = Spa.services();
  const find = (slug) => catalog.find((p) => p.slug === slug);
  const money = (n) =>
    new Intl.NumberFormat("ru-RU", { useGrouping: "always" }).format(n) + " ₽";
  const getRate = (s, minutes) =>
    s?.short && Number(minutes) === s.short.minutes ? s.short : s;
  const minimum = (s) => Math.min(s.price, s.short?.price ?? s.price);
  const from = (s) =>
    s.short ? "от " + money(minimum(s)) : money(s.price);
  const person = (n) => ["", "1 гость", "2 гостя", "3 гостя", "4 гостя"][n];
  const serviceLabel = (s) => {
    const type = s.group === "massage" ? "сеанс" : "программу";
    const suffix =
      s.slug === "pair-energy"
        ? " для двоих"
        : s.slug === "energy"
          ? " для одного"
          : "";
    return type + " «" + s.name + "»" + suffix;
  };
  const info = (s, rate) =>
    [person(s.guests), rate.minutes + " мин", money(rate.price)].join("  ·  ");
  const wa = (text) =>
    "https://wa.me/79245632606?text=" + encodeURIComponent(text);
  const profile = Boolean(master || page === "masters");
  const gift = page === "gift" ? $("#present") : null;
  const slug = service || (profile ? query.get("service") : null);
  let pick = find(slug);
  let rate = getRate(pick, query.get("minutes"));
  const isList = page === "programs" || page === "massage";
  const names = new Map(Spa.masters.map(({ id, name }) => [id, name]));
  const requested =
    master || ((service || profile || isList) && query.get("master"));
  const selectedMaster = names.has(requested) ? requested : "";
  const chosen = () =>
    pick ? "?service=" + pick.slug + "&minutes=" + rate.minutes : "";
  const updateBooking = () => {
    const present = gift && find(gift.value);
    const params = new URLSearchParams(chosen());
    if (present) {
      params.set("service", present.slug);
      params.set("minutes", present.minutes);
    }
    if (selectedMaster) params.set("master", selectedMaster);
    const context = params.toString() ? "?" + params : "";
    for (const link of $$("a[data-book]")) {
      const options = link.hasAttribute("data-any-master") ? chosen() : context;
      link.href = "booking.html" + options;
    }
    if (service || profile || isList) {
      for (const link of $$("#mast a[href^='masters.html'], #choose-master")) {
        link.href = "masters.html" + context;
      }
    }
  };
  const updateQuery = (name, value) => {
    const url = new URL(location.href);
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
    try {
      history.replaceState(null, "", url);
    } catch {
      /* Some local file viewers restrict history updates. */
    }
  };
  const menu = $("#menu"),
    burger = $(".burger"),
    shade = $("#shade");
  const setMenu = (state) => {
    menu.hidden = shade.hidden = !state;
    burger.setAttribute("aria-expanded", String(state));
    burger.setAttribute("aria-label", state ? "Закрыть меню" : "Открыть меню");
    document.body.classList.toggle("menu-open", state);
  };
  burger.onclick = () => setMenu(menu.hidden);
  shade.onclick = () => setMenu(false);
  menu.onclick = (e) => {
    if (e.target.closest("a")) setMenu(false);
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      setMenu(false);
      burger.focus();
    }
  });
  document.addEventListener("focusin", (e) => {
    if (!menu.hidden && !e.target.closest("#mast")) setMenu(false);
  });
  matchMedia("(min-width:1100px)").addEventListener("change", () =>
    setMenu(false),
  );
  window.addEventListener("pageshow", () => setMenu(false));

  function carousel(element, total, show) {
    let index = 0,
      origin;
    const go = (to) => {
      index = (to + total) % total;
      show(index);
    };
    $(".prev", element).onclick = () => go(index - 1);
    $(".next", element).onclick = () => go(index + 1);
    element.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const focused = e.target.closest(".slide");
        go(index + (e.key === "ArrowRight" ? 1 : -1));
        if (focused)
          $(".slide.current .btn", element).focus({ preventScroll: true });
      }
    });
    element.addEventListener(
      "touchstart",
      (e) => {
        origin = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    element.addEventListener(
      "touchend",
      (e) => {
        if (!origin) return;
        const t = e.changedTouches[0],
          x = t.clientX - origin.clientX,
          y = t.clientY - origin.clientY;
        if (Math.abs(x) > 55 && Math.abs(y) < Math.abs(x) * 0.68)
          go(index + (x < 0 ? 1 : -1));
        origin = null;
      },
      { passive: true },
    );
    return go;
  }
  const hero = $(".hero");
  if (hero) {
    const slides = $$(".slide");
    carousel(hero, slides.length, (index) => {
      slides.forEach((s, i) => {
        s.classList.toggle("current", i === index);
        s.inert = i !== index;
        s.setAttribute("aria-hidden", String(i !== index));
      });
      $(".counter b").textContent = String(index + 1).padStart(2, "0");
      $(".counter").style.setProperty("--step", index * 100 + "%");
    });
  }
  for (const dlg of $$("#lightbox")) {
    $(".close", dlg).onclick = () => dlg.close();
    dlg.addEventListener("click", (e) => {
      if (e.target !== dlg) return;
      const { left, right, top, bottom } = dlg.getBoundingClientRect();
      if (
        e.clientX < left ||
        e.clientX > right ||
        e.clientY < top ||
        e.clientY > bottom
      )
        dlg.close();
    });
  }
  if (page === "about") {
    const photos = $$("[data-photo]"),
      box = $("#lightbox");
    const show = carousel(box, photos.length, (i) => {
      const thumb = $("img", photos[i]);
      $("img", box).src = thumb.src;
      $("img", box).alt = thumb.alt;
      $("span", box).textContent = thumb.alt;
    });
    photos.forEach(
      (button, i) =>
        (button.onclick = () => {
          show(i);
          box.showModal();
        }),
    );
  }
  if (page === "programs") {
    const buttons = $$("[data-filter]");
    const filterBy = (key) => {
      buttons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.filter === key)),
      );
      $$("[data-group]").forEach(
        (card) => (card.hidden = key !== "all" && card.dataset.group !== key),
      );
    };
    const initial = query.get("group");
    filterBy(
      buttons.some((b) => b.dataset.filter === initial) ? initial : "all",
    );
    buttons.forEach(
      (b) =>
        (b.onclick = () => {
          const next = b.dataset.filter;
          filterBy(next);
          updateQuery("group", next === "all" ? "" : next);
        }),
    );
  }
  if (service) {
    const setDuration = (minutes) => {
      rate = getRate(pick, minutes);
      $("[data-rate]").textContent = money(rate.price);
      updateBooking();
      $$("[data-minutes]").forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(+b.dataset.minutes === rate.minutes),
        ),
      );
    };
    setDuration(rate.minutes);
    $$("[data-minutes]").forEach(
      (b) =>
        (b.onclick = () => {
          setDuration(b.dataset.minutes);
          updateQuery("minutes", rate.minutes);
        }),
    );
    if (selectedMaster) {
      const preferred = $(".preferred");
      preferred.textContent = "Предпочитаемый мастер · " + names.get(selectedMaster);
      preferred.hidden = false;
      $("#choose-master").firstChild.textContent = "Сменить мастера ";
    }
    if (pick.group !== "massage")
      $(".crumbs a:nth-child(2)").href = "programs.html?group=" + pick.group;
  }
  if (profile && pick) {
    const panel = $(".selection");
    $(".selection-name", panel).textContent = pick.name;
    $(".selection-name", panel).href =
      pick.slug +
      ".html?minutes=" +
      rate.minutes +
      (selectedMaster ? "&master=" + selectedMaster : "");
    $(".revise", panel).href =
      pick.group === "massage" ? "massage.html" : "programs.html";
    panel.hidden = false;
    for (const link of $$("[data-profile]"))
      link.href = link.dataset.profile + ".html" + chosen();
    if (master) $(".crumbs a:nth-child(2)").href = "masters.html" + chosen();
  }
  if (selectedMaster) {
    const selectors = [
      "main .product",
      "main .rel-list a",
      ".selection .revise",
      "main a[href^='programs.html']",
      "main a[href^='massage.html']",
      "#mast a[href^='programs.html']",
      "#mast a[href^='massage.html']",
    ];
    for (const link of $$(selectors.join(","))) {
      const url = new URL(link.href);
      url.searchParams.set("master", selectedMaster);
      link.href = url.href;
    }
    if (isList) {
      const notice = document.createElement("div");
      notice.className = "preferred";
      const cancel = document.createElement("a");
      cancel.className = "jump";
      cancel.textContent = "Сбросить";
      cancel.href = page + ".html";
      cancel.onclick = (e) => {
        e.preventDefault();
        const url = new URL(location.href);
        url.searchParams.delete("master");
        location.replace(url.href);
      };
      notice.append(
        "Предпочитаемый мастер · " + names.get(selectedMaster) + "   ",
        cancel,
      );
      $(".page-head").append(notice);
    }
  }

  function showGift() {
    const s = find(gift.value);
    const giftLabel = s ? " на " + serviceLabel(s) : "";
    $(".gift-preview").textContent = s
      ? "Стоимость сеанса " + from(s) + " · " + person(s.guests)
      : "";
    $("#gift-ask").href = wa(
      "Здравствуйте! Хочу подарить сертификат DAR.SPA" +
        giftLabel +
        ". Подскажите, пожалуйста, сколько он стоит, как его получить и какой у него срок действия?",
    );
    updateBooking();
  }
  if (gift) gift.onchange = showGift;

  // Пересчитываем стоимость, сохраняя фильтр, мастера и длительность.
  function showPrices() {
    for (const el of $$("[data-min-price]")) {
      const offers = catalog.filter((s) => s.group === el.dataset.minPrice);
      el.textContent = "от " + money(Math.min(...offers.map(minimum)));
    }
    for (const el of $$("[data-price]")) {
      el.textContent = from(find(el.dataset.price));
    }
    if (service) $("[data-rate]").textContent = money(rate.price);
    if (profile && pick) $(".selection-meta").textContent = info(pick, rate);
    if (gift) showGift();
  }
  function refreshPrices() {
    catalog = Spa.services();
    pick = find(slug);
    rate = getRate(pick, rate?.minutes);
    showPrices();
  }
  if (!service && !gift) updateBooking();
  showPrices();
  Spa.subscribe(refreshPrices);
  window.addEventListener("pageshow", refreshPrices);
})();
