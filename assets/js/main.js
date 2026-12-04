/* HOME BANNER VIDEOS
   To add more: copy video-4.mp4 (and video-4-poster.jpg) into assets/,
   then add a line below. The sun path adds a new stop automatically. */
const HERO_VIDEOS = [
  { file: "video-1", caption: "Ground-mounted solar array" },
  { file: "video-2", caption: "Sunset, when stored power takes over" },
  { file: "video-3", caption: "Solar arrays beside a home, seen from above" },
  // { file: "video-4", caption: "Your caption" },
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* mobile menu */
const menu = $(".menu"), nav = $(".nav");
const setMenu = open => { menu.setAttribute("aria-expanded", open); nav.classList.toggle("open", open); };
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", e => e.target.closest("a") && setMenu(false));
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

/* hero videos + sun path */
const hero = $(".hero");
if (hero) {
  const path = $(".sunpath"), sun = $(".sun"), caption = $("#caption"), pause = $(".pause");
  const n = HERO_VIDEOS.length;
  let current = 0, paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const place = (el, t) => { el.style.left = t * 100 + "%"; el.style.bottom = 400 * t * (1 - t) + "%"; };

  const videos = HERO_VIDEOS.map((v, i) => {
    let el = i === 0 ? $("video", hero) : document.createElement("video");
    if (i) {
      el.muted = true; el.playsInline = true; el.preload = "none";
      el.poster = `assets/${v.file}-poster.jpg`; el.src = `assets/${v.file}.mp4`;
      el.setAttribute("aria-hidden", "true");
      hero.prepend(el);
    }
    el.loop = n === 1;
    el.addEventListener("ended", () => show((i + 1) % n));
    return el;
  });
  const stops = HERO_VIDEOS.map((v, i) => {
    const b = document.createElement("button");
    b.className = "stop"; b.type = "button";
    b.setAttribute("aria-label", "Play video: " + v.caption);
    place(b, (i + .5) / n);
    b.addEventListener("click", () => show(i));
    path.insertBefore(b, sun);
    return b;
  });

  function play() { if (!paused) videos[current].play().catch(() => {}); }
  function show(i) {
    videos[current].pause();
    videos[current].classList.remove("on");
    current = i;
    videos[i].currentTime = 0;
    videos[i].classList.add("on");
    stops.forEach((s, k) => s.setAttribute("aria-current", k === i));
    caption.textContent = HERO_VIDEOS[i].caption;
    play();
  }
  function tick() {
    const v = videos[current];
    const done = v.duration ? v.currentTime / v.duration : 0;
    place(sun, (current + (paused && !v.currentTime ? .5 : done)) / n);
    requestAnimationFrame(tick);
  }
  const label = () => pause.textContent = paused ? "Play video" : "Pause video";
  pause.addEventListener("click", () => { paused = !paused; label(); paused ? videos[current].pause() : play(); });
  label(); show(0); tick();
}

/* inner page banner video */
const film = $(".bg-video"), filmBtn = $(".bg-pause");
if (film) {
  const label = () => filmBtn.textContent = film.paused ? "Play video" : "Pause video";
  film.addEventListener("play", label); film.addEventListener("pause", label);
  filmBtn.addEventListener("click", () => film.paused ? film.play() : film.pause());
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) film.play().catch(() => {});
  label();
}

/* product tabs */
const tabs = $$('[role="tab"]');
const select = tab => tabs.forEach(t => {
  const on = t === tab;
  t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
  $("#" + t.getAttribute("aria-controls")).hidden = !on;
});
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(t));
  t.addEventListener("keydown", e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus(); select(next);
  });
});

/* solar size estimator
   Assumes 1 kW makes about 120 units a month and needs about 100 sq ft.
   Subsidy: PM Surya Ghar central rates. Update here if the rates change. */
const calc = $(".calc");
if (calc) {
  const units = $("#units"), flats = $("#flats"), flatsBox = $("#flats-field");
  const fmt = x => x.toLocaleString("en-IN");
  const update = () => {
    const society = $('input[name="type"]:checked', calc).value === "society";
    flatsBox.hidden = !society;
    $("#units-label").textContent = society ? "Common-area units per month" : "Units used per month";
    const u = +units.value;
    const kw = Math.max(1, Math.ceil(u / 120 * 2) / 2);
    const subsidy = society
      ? Math.min(kw, +flats.value * 3, 500) * 18000
      : Math.min(kw, 2) * 30000 + Math.min(Math.max(kw - 2, 0), 1) * 18000;
    $("#units-out").textContent = fmt(u);
    $("#flats-out").textContent = flats.value;
    $("#r-size").textContent = fmt(kw) + " kW";
    $("#r-area").textContent = fmt(kw * 100) + " sq ft";
    $("#r-gen").textContent = fmt(kw * 120) + " units";
    $("#r-sub").textContent = "₹" + fmt(Math.round(subsidy));
  };
  const setRange = () => {
    const society = $('input[name="type"]:checked', calc).value === "society";
    Object.assign(units, society ? { min: 500, max: 20000, step: 100 } : { min: 50, max: 1500, step: 10 });
    units.value = society ? 3000 : 300;
    update();
  };
  $$('input[name="type"]', calc).forEach(r => r.addEventListener("change", setRange));
  units.addEventListener("input", update); flats.addEventListener("input", update);
  update();
}

/* highlight current product in the jump bar */
const jumps = $$(".jump a");
if (jumps.length) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) jumps.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  $$(".product").forEach(p => io.observe(p));
}

/* enquiry form: opens WhatsApp or the visitor's email app with the message filled in */
const form = $("#enquiry");
if (form) {
  const wanted = new URLSearchParams(location.search).get("product");
  if (wanted) form.product.value = wanted;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form);
    const text = `Solar enquiry\nName: ${d.get("name")}\nPhone: ${d.get("phone")}\nTown: ${d.get("town")}\nInterested in: ${d.get("product")}\n${d.get("message")}`;
    if (e.submitter?.value === "email") {
      location.href = `mailto:info@dreaminnovations.in?subject=${encodeURIComponent("Solar enquiry from " + d.get("name"))}&body=${encodeURIComponent(text)}`;
      $("#status").textContent = "Your email app should open with the message ready. Press send there.";
    } else {
      window.open("https://wa.me/919994113097?text=" + encodeURIComponent(text), "_blank", "noopener");
      $("#status").textContent = "WhatsApp should open with the message ready. Press send there.";
    }
  });
}
