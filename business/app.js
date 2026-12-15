"use strict";
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const { page, service, master } = document.body.dataset;
  const query = new URLSearchParams(location.search);
  const find = (slug) => serviceData.find((p) => p.slug === slug);
  const money = (n) =>
    new Intl.NumberFormat("ru-RU", { useGrouping: "always" }).format(n) + " ₽";
  const getRate = (s, minutes) =>
    s?.short && Number(minutes) === s.short.minutes ? s.short : s;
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
  const pick = service
    ? find(service)
    : master || page === "masters"
      ? find(query.get("service"))
      : null;
  let rate = getRate(pick, query.get("minutes"));
  const isList = page === "programs" || page === "massage";
  const requestedMaster =
    master || ((service || isList) && query.get("master"));
  const masterOption = $$("#specialist option").find(
    (o) => o.value && o.value === requestedMaster,
  );
  const chosen = () =>
    pick ? "?service=" + pick.slug + "&minutes=" + rate.minutes : "";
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
  for (const dlg of $$("dialog")) {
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
      $(".amount").textContent = money(rate.price);
      $("#choose-master").href = "masters.html" + chosen();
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
    if (masterOption) {
      const preferred = $(".preferred");
      preferred.textContent = "Предпочитаемый мастер · " + masterOption.text;
      preferred.hidden = false;
      $("#choose-master").firstChild.textContent = "Сменить мастера ";
    }
    if (pick.group !== "massage")
      $(".crumbs a:nth-child(2)").href = "programs.html?group=" + pick.group;
  }
  if ((page === "masters" || master) && pick) {
    const panel = $(".selection");
    $(".selection-name", panel).textContent = pick.name;
    $(".selection-name", panel).href =
      pick.slug +
      ".html?minutes=" +
      rate.minutes +
      (master ? "&master=" + master : "");
    $(".selection-meta", panel).textContent = info(pick, rate);
    $(".revise", panel).href =
      pick.group === "massage" ? "massage.html" : "programs.html";
    panel.hidden = false;
    for (const link of $$("[data-profile]"))
      link.href = link.dataset.profile + ".html" + chosen();
    if (master) $(".crumbs a:nth-child(2)").href = "masters.html" + chosen();
  }
  if (masterOption) {
    const selectors = [
      "main .product",
      "main .rel-list a",
      ".selection .revise",
      "main a[href^='programs.html']",
      "main a[href^='massage.html']",
    ];
    for (const link of $$(selectors.join(","))) {
      const url = new URL(link.href);
      url.searchParams.set("master", masterOption.value);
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
        "Предпочитаемый мастер · " + masterOption.text + "   ",
        cancel,
      );
      $(".page-head").append(notice);
    }
  }
  if (page === "gift") {
    const gift = $("#present");
    const refresh = () => {
      const s = find(gift.value);
      const giftLabel = s ? " на " + serviceLabel(s) : "";
      $(".gift-preview").textContent = s
        ? "Стоимость сеанса " +
          (s.short ? "от " + money(s.short.price) : money(s.price)) +
          " · " +
          person(s.guests)
        : "";
      $("#gift-ask").href = wa(
        "Здравствуйте! Хочу подарить сертификат DAR.SPA" +
          giftLabel +
          ". Подскажите, пожалуйста, сколько он стоит, как его получить и какой у него срок действия?",
      );
    };
    gift.onchange = refresh;
    refresh();
    window.addEventListener("pageshow", refresh);
  }
  const dlg = $("#booking"),
    services = $("#service"),
    duration = $("#duration"),
    specialist = $("#specialist"),
    summary = $(".summary", dlg);
  function compose() {
    const s = find(services.value),
      price = getRate(s, duration.value);
    const to = specialist.selectedOptions[0].dataset.case;
    const wish = to ? " Можно ли попасть к " + to + "?" : "";
    const request = s
      ? "Хочу записаться на " + serviceLabel(s) + ", " + price.minutes + " мин."
      : "Помогите, пожалуйста, выбрать SPA-программу или массаж.";
    summary.textContent = s ? info(s, price) : "";
    $("#send").href = wa(
      "Здравствуйте! " +
        request +
        wish +
        (s ? " Подскажите, пожалуйста, когда есть свободное время?" : ""),
    );
  }
  function fillDuration(minutes) {
    const s = find(services.value);
    duration.closest(".field").hidden = !s?.short;
    duration.replaceChildren();
    if (s) {
      for (const r of s.short ? [s.short, s] : [s])
        duration.add(new Option(r.minutes + " мин", String(r.minutes)));
      duration.value = String(getRate(s, minutes).minutes);
    }
    compose();
  }
  for (const el of $$("[data-open]")) {
    el.onclick = () => {
      setMenu(false);
      services.value = el.dataset.open === "consult" ? "" : pick?.slug || "";
      specialist.value = masterOption?.value || "";
      fillDuration(rate?.minutes);
      dlg.showModal();
      dlg.scrollTop = 0;
    };
  }
  services.onchange = () => fillDuration();
  specialist.onchange = duration.onchange = compose;
})();
