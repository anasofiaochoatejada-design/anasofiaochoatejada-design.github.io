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
    var prev = car.querySelector(".car__btn--prev");
    var next = car.querySelector(".car__btn--next");
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      car.classList.toggle("at-start", track.scrollLeft <= 4);
      car.classList.toggle("at-end", track.scrollLeft >= max - 4);
    }
    car._update = update;
    function step(dir) {
      var items = Array.prototype.slice.call(track.querySelectorAll(".car__item"));
      var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      var x = track.scrollLeft, target = null;
      if (dir > 0) {
        for (var i = 0; i < items.length; i++) { var l = items[i].offsetLeft - pad; if (l > x + 8) { target = l; break; } }
        if (target === null) target = track.scrollWidth;
      } else {
        for (var j = items.length - 1; j >= 0; j--) { var l2 = items[j].offsetLeft - pad; if (l2 < x - 8) { target = l2; break; } }
        if (target === null) target = 0;
      }
      track.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
    }
    next.addEventListener("click", function () { step(1); });
    prev.addEventListener("click", function () { step(-1); });
    track.addEventListener("scroll", update, { passive: true });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    // mouse drag to scroll sideways (touch/trackpad scroll natively)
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
      down = false;
      track.classList.remove("dragging");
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
  function penSound(ms) {
    // soft pencil: only for the first moment of writing, gentle and quiet
    if (!audio || audio.state !== "running" || reduceMotion) return;
    var dur = Math.min(ms, 1100) / 1000;
    var t0 = audio.currentTime + 0.02;
    var src = audio.createBufferSource(); src.buffer = noise; src.loop = true;
    var bp = audio.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4; bp.frequency.value = 2000;
    var lp = audio.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4200;
    var g = audio.createGain(); g.gain.value = 0.0001;
    var master = audio.createGain();
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.linearRampToValueAtTime(0.16, t0 + 0.12);
    master.gain.setValueAtTime(0.16, t0 + dur * 0.6);
    master.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(master); master.connect(audio.destination);
    var t = t0;
    while (t < t0 + dur) {
      var stroke = 0.09 + Math.random() * 0.12, peak = 0.35 + Math.random() * 0.35;
      g.gain.setTargetAtTime(peak, t, 0.03);
      g.gain.setTargetAtTime(0.05, t + stroke * 0.75, 0.04);
      bp.frequency.setTargetAtTime(1700 + Math.random() * 1000, t, 0.05);
      t += stroke + Math.random() * 0.05;
    }
    src.start(t0);
    src.stop(t0 + dur + 0.1);
  }

  /* ---------------- handwritten annotations ---------------- */
  var annos = Array.prototype.slice.call(document.querySelectorAll(".anno"));
  annos.forEach(function (a) {
    var t = a.querySelector(".anno__text");
    var words = t.textContent.split(" ");
    t.textContent = "";
    words.forEach(function (w, wi) {
      var ws = document.createElement("span"); ws.className = "w";
      for (var i = 0; i < w.length; i++) { var c = document.createElement("span"); c.className = "c"; c.textContent = w[i]; ws.appendChild(c); }
      t.appendChild(ws);
      if (wi < words.length - 1) t.appendChild(document.createTextNode(" "));
    });
    t.setAttribute("aria-label", words.join(" "));
  });
  function writeAnno(a) {
    if (a._state) return;
    a._state = "writing";
    var chars = a.querySelectorAll(".c");
    if (reduceMotion) { a.classList.add("is-drawn"); chars.forEach(function (c) { c.classList.add("on"); }); a._state = "done"; return; }
    a.classList.add("is-drawn");
    var per = 45, delay = 750, i = 0;
    a._timers = [];
    a._timers.push(setTimeout(function () {
      penSound(chars.length * per + 150);
      (function tick() {
        if (i >= chars.length) { a._state = "done"; return; }
        chars[i].classList.add("on");
        var ch = chars[i].textContent; i++;
        a._timers.push(setTimeout(tick, per + (/[.,]/.test(ch) ? 160 : Math.random() * 25)));
      })();
    }, delay));
  }
  function resetAnnotations(page) {
    page.querySelectorAll(".anno").forEach(function (a) {
      (a._timers || []).forEach(clearTimeout);
      a._state = null;
      a.classList.remove("is-drawn");
      a.querySelectorAll(".c").forEach(function (c) { c.classList.remove("on"); });
    });
  }
  var annoIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.intersectionRatio >= 0.55) writeAnno(en.target);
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
