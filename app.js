/* Ana Sofía Ochoa — portfolio interactions */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var nav = document.querySelector(".nav");
  var current = null;

  /* ---------------- backgrounds ---------------- */
  var layers = [document.getElementById("bgA"), document.getElementById("bgB")];
  var activeLayer = -1;
  var activeBg = null;
  ["1", "2", "3", "4"].forEach(function (n) { var i = new Image(); i.src = "img/" + n + ".jpg"; });

  function setBg(n, bounce) {
    if (n !== activeBg) {
      var next = activeLayer === 0 ? 1 : 0;
      var el = layers[next];
      el.style.backgroundImage = "url(img/" + n + ".jpg)";
      el.classList.remove("bounce");
      void el.offsetWidth;
      el.classList.add("on");
      if (activeLayer >= 0) {
        var old = layers[activeLayer];
        old.classList.remove("on");
        setTimeout(function () { if (!old.classList.contains("on")) old.classList.remove("bounce"); }, 1300);
      }
      activeLayer = next;
      activeBg = n;
    }
    var cur = layers[activeLayer];
    if (bounce && !reduceMotion) {
      cur.classList.remove("bounce");
      void cur.offsetWidth;
      cur.classList.add("bounce");
    } else if (!bounce) {
      // let the ball settle quietly when leaving home
      cur.classList.remove("bounce");
    }
  }

  /* ---------------- navigation ---------------- */
  var toggle = document.querySelector(".nav__toggle");
  var drops = Array.prototype.slice.call(document.querySelectorAll(".nav__drop"));
  var isMobile = function () { return window.matchMedia("(max-width: 820px)").matches; };

  toggle.addEventListener("click", function () {
    var open = !nav.classList.contains("menu-open");
    nav.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  drops.forEach(function (d) {
    var btn = d.querySelector(".nav__parent");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !d.classList.contains("open");
      drops.forEach(function (o) { o.classList.remove("open"); o.querySelector(".nav__parent").setAttribute("aria-expanded", "false"); });
      d.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", willOpen);
    });
  });
  document.addEventListener("click", function (e) {
    if (!isMobile() && !e.target.closest(".nav__drop")) drops.forEach(function (d) { d.classList.remove("open"); });
  });
  function closeMenus() {
    drops.forEach(function (d) { if (!isMobile()) d.classList.remove("open"); });
    nav.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  function updateNav(page) {
    var id = page.id, group = page.getAttribute("data-group");
    document.querySelectorAll("[data-link]").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-link") === id);
      if (a.getAttribute("data-link") === id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    drops.forEach(function (d) {
      var on = d.getAttribute("data-group") === group;
      d.classList.toggle("is-active", on);
      if (isMobile()) d.classList.toggle("open", on);
    });
  }

  /* ---------------- router ---------------- */
  function show(id) {
    var page = document.getElementById(id);
    if (!page || !page.classList.contains("page")) page = document.getElementById("home");
    closeMenus();
    if (page === current) { window.scrollTo(0, 0); return; }
    if (current) current.classList.remove("is-active");
    current = page;
    page.classList.add("is-active");
    window.scrollTo(0, 0);
    setBg(page.getAttribute("data-bg") || "1", page.id === "home");
    updateNav(page);
    document.title = (page.id === "home" ? "" : (page.getAttribute("aria-label") + " — ")) + "Ana Sofía Ochoa";
    resetAnnotations(page);
    resetReveals(page);
    page.querySelectorAll("[data-carousel]").forEach(function (c) { var t = c.querySelector(".car__track"); t.scrollLeft = 0; c._update && c._update(); });
    if (page.id === "contact") dropPostit();
    if (page.id === "cardgame") resetStack();
  }
  window.addEventListener("hashchange", function () { show(location.hash.slice(1)); });

  /* ---------------- carousels ---------------- */
  document.querySelectorAll("[data-carousel]").forEach(function (car) {
    var track = car.querySelector(".car__track");
    var bar = car.querySelector(".car__bar");
    var thumb = car.querySelector(".car__thumb");
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      car.classList.toggle("no-overflow", max <= 4);
      var ratio = Math.min(1, track.clientWidth / track.scrollWidth);
      var p = max > 0 ? track.scrollLeft / max : 0;
      thumb.style.width = (Math.max(ratio, 0.12) * 100) + "%";
      thumb.style.left = (p * (1 - Math.max(ratio, 0.12)) * 100) + "%";
      bar.setAttribute("aria-valuenow", Math.round(p * 100));
    }
    car._update = update;
    function scrollToRatio(clientX, smooth) {
      var r = bar.getBoundingClientRect();
      var tw = thumb.getBoundingClientRect().width;
      var p = (clientX - r.left - tw / 2) / Math.max(1, r.width - tw);
      p = Math.max(0, Math.min(1, p));
      track.scrollTo({ left: p * (track.scrollWidth - track.clientWidth), behavior: smooth && !reduceMotion ? "smooth" : "auto" });
    }
    var dragBar = false;
    bar.addEventListener("pointerdown", function (e) {
      dragBar = true; bar.classList.add("dragging"); track.classList.add("dragging");
      bar.setPointerCapture(e.pointerId); scrollToRatio(e.clientX, true); e.preventDefault();
    });
    bar.addEventListener("pointermove", function (e) { if (dragBar) scrollToRatio(e.clientX, false); });
    function endBar() { dragBar = false; bar.classList.remove("dragging"); track.classList.remove("dragging"); }
    bar.addEventListener("pointerup", endBar);
    bar.addEventListener("pointercancel", endBar);
    track.addEventListener("scroll", update, { passive: true });
    track.addEventListener("keydown", function (e) {
      var stepPx = track.clientWidth * 0.6;
      if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: stepPx, behavior: "smooth" }); }
      if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: -stepPx, behavior: "smooth" }); }
    });
    // mouse drag on the images (touch/trackpad scroll natively)
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add("dragging"); }
      if (moved) track.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; track.classList.remove("dragging");
    });
    track.querySelectorAll("img").forEach(function (im) { im.addEventListener("load", update); });
    window.addEventListener("resize", update);
    update();
  });

  /* ---------------- pen sound (generated) ---------------- */
  var audio = null, noise = null;
  function unlockAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audio) {
      audio = new AC();
      var len = audio.sampleRate * 2;
      noise = audio.createBuffer(1, len, audio.sampleRate);
      var d = noise.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.6 * w) / 1.6; d[i] = last * 2.2; }
    }
    if (audio.state === "suspended") audio.resume();
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    window.addEventListener(ev, unlockAudio, { passive: true });
  });
  function popSound() {
    // soft "pop": short sine with a quick pitch drop
    if (!audio || audio.state !== "running" || reduceMotion) return;
    var t = audio.currentTime + 0.01;
    var o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(720, t);
    o.frequency.exponentialRampToValueAtTime(190, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g); g.connect(audio.destination);
    o.start(t); o.stop(t + 0.15);
  }

  /* ---------------- annotations (pop in) ---------------- */
  var annos = Array.prototype.slice.call(document.querySelectorAll(".anno"));
  function popAnno(a) {
    if (a._done) return;
    a._done = true;
    a._timer = setTimeout(function () { a.classList.add("is-popped"); popSound(); }, 250);
  }
  function resetAnnotations(page) {
    page.querySelectorAll(".anno").forEach(function (a) {
      clearTimeout(a._timer); a._done = false; a.classList.remove("is-popped");
    });
  }
  var annoIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.intersectionRatio >= 0.55) popAnno(en.target);
    });
  }, { threshold: [0, 0.55, 1] });
  annos.forEach(function (a) { annoIO.observe(a); });

  /* ---------------- reveal on scroll (logo applications) ---------------- */
  var reveals = document.querySelectorAll(".reveal");
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) en.target.classList.add("in"); });
  }, { threshold: 0.2 });
  reveals.forEach(function (r) { revealIO.observe(r); });
  function resetReveals(page) {
    page.querySelectorAll(".reveal").forEach(function (r) { r.classList.remove("in"); revealIO.unobserve(r); revealIO.observe(r); });
  }

  /* ---------------- contact post-it ---------------- */
  var postit = document.querySelector(".postit");
  function dropPostit() {
    postit.classList.remove("drop", "landed");
    void postit.offsetWidth;
    if (reduceMotion) { postit.classList.add("landed"); return; }
    postit.classList.add("drop");
  }
  postit.addEventListener("animationend", function (e) {
    if (e.animationName === "drop") postit.classList.add("landed");
  });

  /* ---------------- card game stack ---------------- */
  var stack = document.querySelector("[data-stack]");
  var cards = Array.prototype.slice.call(stack.querySelectorAll(".stack__card"));
  var idx = 0, prevIdx = -1;
  function renderStack() {
    cards.forEach(function (c, i) {
      c.classList.toggle("is-current", i === idx);
      c.classList.toggle("is-prev", i === prevIdx);
    });
  }
  function advance() { prevIdx = idx; idx = (idx + 1) % cards.length; renderStack(); }
  function resetStack() { idx = 0; prevIdx = -1; renderStack(); }
  stack.addEventListener("click", advance);
  stack.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); advance(); } });
  document.querySelector(".stack__btn").addEventListener("click", advance);
  renderStack();

  /* ---------------- start ---------------- */
  show(location.hash.slice(1) || "home");
})();
