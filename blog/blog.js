/* Interaksi blog statis, dengan animasi GSAP/Motion dan satu Lenis per halaman. */
(() => {
  "use strict";
  if (window.__blogInteractionsReady) return;
  window.__blogInteractionsReady = true;

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = [];
  const copyTimers = new Map();
  let lenis = null, lenisTicker = null, gsapContext = null, motionStops = [];
  let scrollFrame = 0, disposed = false, motionLayersActive = false;

  const listen = (target, type, handler, options = {}) => {
    if (!target) return;
    target.addEventListener(type, handler, options);
    listeners.push(() => target.removeEventListener(type, handler, Boolean(options.capture)));
  };

  /* Dibuka langsung dari file: arahkan link folder ke index.html. */
  if (location.protocol === "file:") {
    $$('a[href]').forEach((a) => {
      const href = a.getAttribute("href");
      if (/^(https?:|mailto:|#)/i.test(href)) return;
      a.setAttribute("href", href.replace(/^([^?#]*\/)(?=$|[?#])/, "$1index.html"));
    });
  }

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* Navbar menggunakan markup dan aturan gaya yang sama dari homepage. */
  const toggle = $(".menu-toggle"), links = $(".nav-links");
  const setMenu = (open) => {
    if (!toggle || !links) return;
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  };
  if (toggle && links) {
    listen(toggle, "click", () => setMenu(!links.classList.contains("open")));
    listen(document, "click", (event) => { if (!event.target.closest(".nav")) setMenu(false); });
    listen(document, "keydown", (event) => {
      if (event.key === "Escape" && links.classList.contains("open")) { setMenu(false); toggle.focus(); }
    });
    links.querySelectorAll(".nav-link").forEach((link) => listen(link, "click", () => setMenu(false)));

    const oldFill = $(".nav-fill", links);
    if (oldFill) oldFill.remove();
    const fill = document.createElement("span");
    fill.className = "nav-fill";
    fill.setAttribute("aria-hidden", "true");
    links.appendChild(fill);
    const moveFill = (link = $(".nav-link.active", links)) => {
      if (!link || !link.offsetWidth) { fill.style.opacity = "0"; return; }
      const boxed = link.classList.contains("nav-contact"), x = boxed ? 0 : 10, y = boxed ? 0 : 4;
      Object.assign(fill.style, {
        width: link.offsetWidth + x * 2 + "px",
        height: link.offsetHeight + y * 2 + "px",
        transform: `translate(${link.offsetLeft - x}px,${link.offsetTop - y}px)`,
        opacity: "1"
      });
    };
    links.querySelectorAll(".nav-link").forEach((link) => listen(link, "pointerenter", () => moveFill(link)));
    listen(links, "pointerleave", () => moveFill());
    listen(window, "resize", () => moveFill(), { passive: true });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      if (!disposed) { moveFill(); requestAnimationFrame(() => fill.classList.add("ready")); }
    });
  }

  /* Scroll progress and back-to-top use Lenis when available, native scroll otherwise. */
  const progress = $(".scroll-progress"), topButton = $(".back-to-top");
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
    if (topButton) topButton.classList.toggle("show", window.scrollY > 500);
    scrollFrame = 0;
  };
  const queueScrollUI = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI); };
  listen(window, "scroll", queueScrollUI, { passive: true });
  listen(window, "resize", queueScrollUI, { passive: true });
  updateScrollUI();
  if (topButton) listen(topButton, "click", () => {
    if (lenis) lenis.scrollTo(0, { duration: motionPreference.matches ? 0 : 1 });
    else window.scrollTo({ top: 0, behavior: motionPreference.matches ? "auto" : "smooth" });
  });

  /* Search/filter controls and shareable query state. */
  const input = $("#blog-search");
  let refreshFrame = 0;
  const refreshScrollTriggers = () => {
    if (refreshFrame) cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = 0;
      if (!motionPreference.matches && window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  };
  if (input) {
    const buttons = $$('[data-filter]'), cards = $$(".post-card"), count = $(".blog-count");
    const tools = $(".blog-tools"), empty = $(".blog-empty"), reset = $("#blog-reset");
    const params = new URLSearchParams(location.search);
    let category = params.get("kategori") || "";
    if (!buttons.some((button) => button.dataset.filter === category)) category = "";
    input.value = params.get("q") || "";
    if (tools) tools.hidden = false;
    const apply = () => {
      const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach((card) => {
        const matches = (!category || card.dataset.categories.split(" ").includes(category)) && words.every((word) => card.dataset.search.includes(word));
        card.hidden = !matches;
        if (matches) shown++;
      });
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === category)));
      $$(".post-grid").forEach((grid) => grid.classList.toggle("is-featured", !category && !words.length));
      /* Empty state hanya tampil bila hasil benar-benar kosong. Atribut hidden menyembunyikannya
         dari tampilan sekaligus dari screen reader. Daftar kosong juga disembunyikan. */
      if (empty) empty.hidden = shown > 0;
      $$(".post-grid").forEach((grid) => { grid.hidden = shown === 0; });
      if (count) count.textContent = shown === 0 ? "0 artikel ditemukan" : shown + " artikel";
      const next = new URLSearchParams();
      if (input.value.trim()) next.set("q", input.value.trim());
      if (category) next.set("kategori", category);
      try { history.replaceState(null, "", next.toString() ? "?" + next : location.pathname); } catch (error) {}
      refreshScrollTriggers();
    };
    listen(input, "input", apply);
    buttons.forEach((button) => listen(button, "click", () => { category = button.dataset.filter; apply(); }));
    if (reset) listen(reset, "click", () => { input.value = ""; category = ""; apply(); input.focus(); });
    apply();
  }

  /* Copy-code buttons are created after the source article blocks are built. */
  const legacyCopy = (text) => {
    const previous = document.activeElement;
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (error) {}
    area.remove();
    if (previous && previous.focus) previous.focus({ preventScroll: true });
    return ok ? Promise.resolve() : Promise.reject(new Error("clipboard unavailable"));
  };
  $$(".code-block").forEach((block, index) => {
    const code = $("code", block), bar = $(".code-bar", block);
    if (!code || !bar) return;
    const label = ($("span", bar) || {}).textContent || "kode";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    button.textContent = "Copy Code";
    button.setAttribute("aria-label", "Salin blok kode " + (index + 1) + " (" + label + ")");
    /* Pesan status dibaca screen reader lewat region terpisah, bukan lewat teks tombol. */
    const status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("role", "status");
    bar.append(button, status);
    const setState = (text, state, ms) => {
      button.textContent = text;
      status.textContent = state === "ok" ? "Kode berhasil disalin" : state === "fail" ? "Kode gagal disalin, salin secara manual" : "";
      button.classList.toggle("is-copied", state === "ok");
      button.classList.toggle("is-failed", state === "fail");
      clearTimeout(copyTimers.get(button));
      copyTimers.delete(button);
      if (state) copyTimers.set(button, setTimeout(() => setState("Copy Code", ""), ms || 1800));
    };
    listen(button, "click", () => {
      const text = code.textContent;
      const copy = navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(text).catch(() => legacyCopy(text)) : legacyCopy(text);
      copy.then(() => setState("Tersalin \u2713", "ok"), () => setState("Gagal menyalin", "fail", 3000));
    });
  });

  /* Table of contents follows the current heading without owning scroll. */
  const toc = $(".toc");
  if (toc) {
    const wide = window.matchMedia("(min-width:1001px)");
    toc.open = wide.matches;
    listen(wide, "change", (event) => { toc.open = event.matches; });
    const items = $$(".toc a", toc), headings = items.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);
    const spy = () => {
      let current = 0;
      headings.forEach((heading, i) => { if (heading.getBoundingClientRect().top < 140) current = i; });
      items.forEach((link, i) => i === current ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current"));
    };
    listen(window, "scroll", spy, { passive: true });
    spy();
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Motion = window.Motion;

  function setupLenis() {
    if (motionPreference.matches || !window.Lenis || lenis || window.__blogLenis) return;
    try {
      lenis = new window.Lenis({ autoRaf: false, anchors: true, duration: 1.05, smoothWheel: true, syncTouch: false });
      window.__blogLenis = lenis;
      const onLenisScroll = () => {
        queueScrollUI();
        if (ScrollTrigger) ScrollTrigger.update();
      };
      lenis.on("scroll", onLenisScroll);
      if (gsap) {
        lenisTicker = (time) => lenis && lenis.raf(time * 1000);
        gsap.ticker.add(lenisTicker);
        if (ScrollTrigger) gsap.ticker.lagSmoothing(0);
      } else {
        let active = true;
        const raf = (time) => { if (active && lenis) { lenis.raf(time); requestAnimationFrame(raf); } };
        requestAnimationFrame(raf);
        lenisTicker = () => { active = false; };
      }
    } catch (error) {
      lenis = null;
      window.__blogLenis = null;
      console.warn("Blog smooth-scroll fallback to native scrolling.", error);
    }
  }

  function setupGSAP() {
    if (!gsap || motionPreference.matches) return;
    try {
      if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
      gsapContext = gsap.context(() => {
        const listHead = $(".blog-head");
        const articleHead = $(".article-head");
        const targets = listHead
          ? [$("h1", listHead), $("p", listHead), $(".blog-tools")].filter(Boolean)
          : [articleHead, $(".article-hero")].filter(Boolean);
        if (targets.length) gsap.from(targets, { autoAlpha: 0, y: 18, duration: 0.68, stagger: 0.1, ease: "power3.out", clearProps: "opacity,visibility,transform" });

        const cards = $$(".post-card");
        if (cards.length && ScrollTrigger) {
          // Card reveal owns opacity only; Motion owns card transforms on hover.
          gsap.set(cards, { autoAlpha: 0 });
          ScrollTrigger.batch(cards, {
            start: "top 94%",
            once: true,
            onEnter: (batch) => gsap.to(batch, {
              autoAlpha: 1, duration: 0.58, stagger: 0.075, ease: "power3.out",
              overwrite: "auto", clearProps: "opacity,visibility"
            })
          });
        } else if (cards.length) {
          gsap.from(cards, { autoAlpha: 0, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "opacity,visibility" });
        }
      }, document.body);
      if (ScrollTrigger) {
        const refresh = () => ScrollTrigger.refresh();
        if (document.readyState === "complete") requestAnimationFrame(refresh);
        else listen(window, "load", refresh, { once: true });
      }
    } catch (error) {
      if (gsapContext) gsapContext.revert();
      gsapContext = null;
      $$(".post-card").forEach((card) => { card.style.opacity = ""; card.style.visibility = ""; card.style.transform = ""; });
      console.warn("Blog entrance animations unavailable; content remains visible.", error);
    }
  }

  function setupMotion() {
    if (!Motion || motionPreference.matches) return;
    const animate = (element, values, options) => Motion.animate(element, values, options);
    const spring = { type: "spring", stiffness: 360, damping: 26 };
    const stopAnimation = (animation) => { if (animation && typeof animation.stop === "function") animation.stop(); };
    const addHover = (selector, values, reset) => {
      if (!$(selector)) return;
      const cancel = Motion.hover(selector, (element) => {
        const active = animate(element, values, spring);
        return () => { stopAnimation(active); animate(element, reset, { duration: 0.2, ease: "easeOut" }); };
      });
      motionStops.push(cancel);
    };
    const addPress = (selector) => {
      if (!$(selector)) return;
      const cancel = Motion.press(selector, (element) => {
        const active = animate(element, { scale: 0.97 }, { type: "spring", stiffness: 500, damping: 32 });
        return () => { stopAnimation(active); animate(element, { scale: 1 }, { type: "spring", stiffness: 420, damping: 28 }); };
      });
      motionStops.push(cancel);
    };
    addHover(".post-card", { y: -4, scale: 1.012 }, { y: 0, scale: 1 });
    addHover(".post-thumb img", { scale: 1.035 }, { scale: 1 });
    // Only the active Blog item gets the extra nav motion on blog pages.
    addHover(".nav-links .nav-link.active", { y: -2, scale: 1.06 }, { y: 0, scale: 1 });
    addPress(".nav-links .nav-link.active, .blog-filters button, .copy-code, .back-to-top, .post-more, .article-nav a, .article-back, .button");
  }

  function teardownMotionLayers() {
    if (lenisTicker && gsap) gsap.ticker.remove(lenisTicker);
    else if (lenisTicker) lenisTicker();
    lenisTicker = null;
    if (lenis) {
      try { lenis.destroy(); } catch (error) {}
      lenis = null;
      window.__blogLenis = null;
    }
    if (gsapContext) { gsapContext.revert(); gsapContext = null; }
    motionStops.forEach((stop) => { try { stop(); } catch (error) {} });
    motionStops = [];
    motionLayersActive = false;
  }

  const setupMotionLayers = () => {
    if (disposed || motionPreference.matches || motionLayersActive) return;
    motionLayersActive = true;
    setupLenis();
    setupGSAP();
    setupMotion();
  };
  const onMotionPreferenceChange = () => {
    if (motionPreference.matches) teardownMotionLayers();
    else setupMotionLayers();
  };
  listen(motionPreference, "change", onMotionPreferenceChange);
  setupMotionLayers();

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    teardownMotionLayers();
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    if (refreshFrame) cancelAnimationFrame(refreshFrame);
    copyTimers.forEach((timer) => clearTimeout(timer));
    copyTimers.clear();
    listeners.splice(0).forEach((remove) => remove());
  };
  listen(window, "pagehide", cleanup, { once: true });
})();
