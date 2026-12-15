/* Portofolio Bintang Ardia Putra: intro, animasi, interaksi.
   Library lokal: vendor/gsap, ScrollTrigger, Lenis. */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = Boolean(window.gsap);
  const hasST = hasGsap && Boolean(window.ScrollTrigger);
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  
  let lenis = null;
  let introFinished = false;

  /* ---------- Util dasar ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();


  /* ---------- Menu mobile ---------- */
  const menuToggle = $(".menu-toggle");
  const navLinks = $(".nav-links");
  function setMenu(open, restoreFocus = false) {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    if (!open && restoreFocus) menuToggle.focus();
  }
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
    $$(".nav-link", navLinks).forEach((link) => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("click", (event) => {
      if (navLinks.classList.contains("open") && !event.target.closest(".nav")) setMenu(false);
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks && navLinks.classList.contains("open")) setMenu(false, true);
  });

  /* ---------- Reveal sederhana (IntersectionObserver) ---------- */
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("visible"); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach((el) => revealObserver.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Navigasi aktif: sinkron dengan section yang sedang dibaca ---------- */
  const navItems = $$(".nav-link");
  const pageSections = $$("main section[id]");
  let navTicking = false;

  function setActiveNav(id) {
    if (!id) return;
    navItems.forEach((link) => {
      const active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updateActiveNav() {
    const activationLine = Math.min(window.innerHeight * 0.38, 260);
    let current = pageSections[0];

    for (const section of pageSections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= activationLine) current = section;
      else break;
    }

    // Pastikan section terakhir menjadi aktif ketika pengguna mencapai bawah halaman.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = pageSections[pageSections.length - 1] || current;
    }
    if (current) setActiveNav(current.id);
    navTicking = false;
  }

  function requestActiveNavUpdate() {
    if (!navTicking) {
      navTicking = true;
      requestAnimationFrame(updateActiveNav);
    }
  }

  window.addEventListener("scroll", requestActiveNavUpdate, { passive: true });
  window.addEventListener("resize", requestActiveNavUpdate);
  window.addEventListener("hashchange", () => {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    if (pageSections.some((section) => section.id === targetId)) setActiveNav(targetId);
    requestActiveNavUpdate();
  });
  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href").slice(1);
      if (pageSections.some((section) => section.id === targetId)) setActiveNav(targetId);
    });
  });
  updateActiveNav();

  /* ---------- Scroll progress + back to top ---------- */
  const progressBar = $(".scroll-progress");
  const backToTop = $(".back-to-top");
  let ticking = false;
  function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = p + "%";
    if (backToTop) backToTop.classList.toggle("show", window.scrollY > 500);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScrollUI); }
  }, { passive: true });
  updateScrollUI();
  if (backToTop) backToTop.addEventListener("click", () => {
    if (lenis) lenis.scrollTo(0, { duration: reduced ? 0 : 1.1 });
    else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- Lenis ---------- */
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ autoRaf: false, anchors: true, duration: 1.05, smoothWheel: true, syncTouch: false });
    if (hasST) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    lenis.stop(); // dikunci selama intro
  }

  /* ---------- Typing animation ---------- */
  const typedEl = $("#typed");
  const phrases = ["Linux Server Administration", "Computer Troubleshooting", "Network Configuration", "IT Support"];
  function startTyping() {
    if (!typedEl || reduced) return;
    let i = 0, j = 0, deleting = false;
    function tick() {
      if (document.hidden) { setTimeout(tick, 600); return; }
      const word = phrases[i];
      typedEl.textContent = word.slice(0, j);
      let delay = deleting ? 28 : 65;
      if (!deleting && j === word.length) { deleting = true; delay = 1700; }
      else if (deleting && j === 0) { deleting = false; i = (i + 1) % phrases.length; delay = 380; }
      j += deleting ? -1 : 1;
      setTimeout(tick, delay);
    }
    typedEl.textContent = "";
    tick();
  }

  /* ---------- Heading word reveal, kartu, ScrollTrigger ---------- */
  function splitHeadingWords(heading) {
    if (heading.dataset.wordsSplit === "true") return $$(".word-reveal", heading);
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const mask = document.createElement("span"); mask.className = "word-mask";
        const w = document.createElement("span"); w.className = "word-reveal"; w.textContent = part;
        mask.appendChild(w); frag.appendChild(mask);
      });
      n.parentNode.replaceChild(frag, n);
    });
    heading.dataset.wordsSplit = "true";
    return $$(".word-reveal", heading);
  }

  function setupScrollAnimations() {
    if (!hasST || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    $$(".section-heading h2").forEach((h) => {
      const words = splitHeadingWords(h);
      gsap.set(words, { yPercent: 115, opacity: 0 });
      gsap.to(words, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.075, ease: "power3.out",
        scrollTrigger: { trigger: h, start: "top 88%", once: true } });
    });
    const cards = $$(".service-card, .project-card, .info-card, .timeline-item, .contact-item, .journey-card, .contact-form");
    gsap.set(cards, { opacity: 0, y: 26 });
    ScrollTrigger.batch(cards, {
      start: "top 92%", once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out",
        overwrite: true, clearProps: "opacity,transform" })
    });
    // Tools: stagger halus per baris kartu saat masuk viewport
    const toolCards = $$(".tool-card");
    if (toolCards.length) {
      gsap.set(toolCards, { opacity: 0, y: 16 });
      ScrollTrigger.batch(toolCards, {
        start: "top 94%", once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, stagger: 0.055, ease: "power3.out",
          overwrite: true, clearProps: "opacity,transform" })
      });
    }
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  }

  /* ---------- Hero entrance ---------- */
  function playHero() {
    root.classList.add("hero-ready");
    if (!hasGsap || reduced) return;
    const items = $$(".hero-animate");
    $$(".floating-tag").forEach((tag, i) => {
      gsap.to(tag, { y: i % 2 ? 8 : -8, duration: 2.4 + i * 0.3, delay: i * 0.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".site-header", { yPercent: -100, opacity: 0, duration: 0.7, clearProps: "all" }, 0)
      .from(items, { y: 28, opacity: 0, duration: 0.75, stagger: 0.09, clearProps: "opacity,transform" }, 0.05)
      .from(".hero-visual", { opacity: 0, scale: 0.92, duration: 1, clearProps: "opacity,transform" }, 0.2)
      .from(".scroll-cue", { opacity: 0, x: -14, duration: 0.6, clearProps: "opacity,transform" }, 0.9);
  }

  /* ---------- Intro ---------- */
  const intro = $("#intro");
  function finishIntro(instant) {
    if (introFinished) return;
    clearTimeout(window.__introFallback);
    introFinished = true;
    const done = () => {
      root.classList.add("intro-done");
      document.body.classList.remove("is-loading");
      if (intro) intro.style.display = "none";
      if (lenis) lenis.start();
    };
    if (instant || !hasGsap || !intro) { done(); playHero(); startTyping(); setupScrollAnimations(); return; }
    setupScrollAnimations();
    gsap.timeline()
      .to(".intro-inner", { opacity: 0, y: -18, duration: 0.35, ease: "power2.in" })
      .to(intro, { yPercent: -100, duration: 0.75, ease: "power4.inOut" }, "-=0.05")
      .add(() => { playHero(); startTyping(); }, "-=0.45")
      .add(done);
  }

  function runIntro() {
    if (!intro) { finishIntro(true); return; }
    if (reduced || !hasGsap || root.classList.contains("intro-done")) { finishIntro(true); return; }
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}

    // pecah nama menjadi huruf
    const nameEl = $("#intro-name");
    const text = nameEl.textContent.trim();
    nameEl.setAttribute("aria-label", text);
    nameEl.textContent = "";
    text.split(" ").forEach((word) => {
      const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
      word.split("").forEach((ch) => { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; w.appendChild(c); });
      nameEl.appendChild(w);
    });
    gsap.set(".intro-name .c", { yPercent: 115 });

    const counter = $("#intro-count");
    const bar = $(".intro-bar");
    const state = { p: 0 };
    const render = () => { const v = Math.round(state.p); counter.textContent = v; bar.style.transform = "scaleX(" + state.p / 100 + ")"; };

    // Kesiapan nyata: font + window load (dengan batas waktu)
    const ready = Promise.race([
      Promise.all([
        document.fonts ? document.fonts.ready : Promise.resolve(),
        document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true }))
      ]),
      new Promise((r) => setTimeout(r, 3500))
    ]);

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(".mark-frame", { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, 0)
      .to(".mark-letter", { strokeDashoffset: 0, duration: 0.6, stagger: 0.18, ease: "power2.inOut" }, 0.25)
      .to(".intro-name .c", { yPercent: 0, duration: 0.6, stagger: 0.028 }, 0.55)
      .to(".intro-role", { opacity: 1, duration: 0.5 }, 1.0)
      .to(state, { p: 88, duration: 1.45, ease: "power1.inOut", onUpdate: render }, 0.1);

    // setelah animasi dasar (~1.6 dtk) dan aset siap, selesaikan progres ke 100%
    Promise.all([ready, new Promise((r) => tl.eventCallback("onComplete", r))]).then(() => {
      gsap.to(state, { p: 100, duration: 0.35, ease: "power1.out", onUpdate: render, onComplete: () => setTimeout(() => finishIntro(false), 120) });
    });

    tl.timeScale(1.6); // intro singkat
    const skip = $(".intro-skip");
    skip.addEventListener("click", () => { tl.kill(); finishIntro(true); });
  }

  /* ---------- Hover glow kartu project + dialog detail ---------- */
  // Isi repo: "https://github.com/Ardiafst/nama-repo" pada project yang punya repository.
  const projectData = {
    ucapan: {
      type: "07 — WEB PROJECT", title: "Web Ucapan",
      summary: "Halaman web interaktif untuk menyampaikan ucapan, dikemas dalam satu file HTML.",
      list: ["Pembuka berupa surat digital.", "Menu ucapan, pesan, galeri kenangan, lagu, dan alasan.", "Tombol untuk menyalakan dan mematikan musik."],
      chips: ["HTML", "CSS", "JavaScript"],
      img: "images/ucapan.webp", alt: "Tampilan awal web ucapan",
      demo: "projects/web-ucapan.html"
    },
    nas: {
      type: "01 — SERVER ADMINISTRATION", title: "Home Server & NAS Debian",
      summary: "Server pribadi dari laptop lama untuk belajar administrasi Linux di lingkungan rumah.",
      list: ["Memasang dan mengoperasikan Debian sebagai server.", "Memakai Samba untuk file sharing di jaringan lokal.", "Memakai Tailscale untuk remote access.", "Mengenal CasaOS sebagai antarmuka web server."],
      chips: ["Debian 13", "Samba", "Tailscale", "CasaOS", "SSH"]
    },
    maintenance: {
      type: "02 — COMPUTER MAINTENANCE", title: "Computer Maintenance",
      summary: "Pengalaman perawatan perangkat komputer selama PKL di Comptech.",
      list: ["Melakukan maintenance komputer dan PC.", "Membantu pengecekan hardware komputer.", "Membantu perbaikan dan pengecekan laptop.", "Troubleshooting perangkat komputer."],
      chips: ["PC", "Laptop", "Hardware Check", "Troubleshooting"]
    },
    windows: {
      type: "03 — OPERATING SYSTEM", title: "Windows Installation",
      summary: "Instalasi sistem operasi dan software pada perangkat komputer.",
      list: ["Membantu instalasi ulang Windows.", "Membantu instalasi dan konfigurasi software pendukung.", "Troubleshooting software setelah instalasi."],
      chips: ["Windows", "OS Setup", "Software Installation"]
    },
    cctv: {
      type: "04 — DEVICE INSTALLATION", title: "CCTV Installation",
      summary: "Pengalaman praktik pada pemasangan sistem CCTV.",
      list: ["Membantu pemasangan dan konfigurasi perangkat CCTV.", "Mengenal penataan instalasi perangkat.", "Memahami dasar pengoperasian sistem pemantauan."],
      chips: ["CCTV", "Installation", "Device Setup"],
      img: "images/cctv.webp", alt: "Dua kamera CCTV terpasang di plafon",
      note: "Foto pada kartu adalah gambar perangkat CCTV sebagai gambaran, bukan dokumentasi pemasangan saya."
    },
    network: {
      type: "05 — NETWORKING", title: "Networking Practice",
      summary: "Latihan perancangan dan pengujian jaringan dalam simulasi.",
      list: ["Merancang topologi jaringan di Cisco Packet Tracer.", "Praktik VLAN, static routing, dan IP addressing.", "Mengenal MikroTik Winbox."],
      chips: ["Cisco Packet Tracer", "VLAN", "Static Routing", "IP Addressing", "MikroTik Winbox"],
      img: "images/network.webp", alt: "Topologi jaringan di Cisco Packet Tracer: satu router, tiga switch, enam PC",
      note: "Gambar pada kartu adalah topologi jaringan (satu router, tiga switch, enam PC) di Cisco Packet Tracer."
    },
    web: {
      type: "06 — WEB DEVELOPMENT", title: "Personal Portfolio",
      summary: "Website ini sendiri: tempat saya mendokumentasikan profil, kemampuan, dan pengalaman.",
      list: ["Dibangun dengan HTML, CSS, dan JavaScript.", "Animasi memakai GSAP dan smooth scroll memakai Lenis.", "Responsif dan mendukung prefers-reduced-motion."],
      chips: ["HTML", "CSS", "JavaScript", "GSAP", "Lenis"]
    }
  };
  const dialog = $("#project-dialog");
  const canDialog = dialog && typeof dialog.showModal === "function";
  let lastFocus = null;

  function openProject(key) {
    const d = projectData[key];
    if (!d || !canDialog) return;
    lastFocus = document.activeElement;
    const img = $("#dialog-img");
    if (d.img) { img.src = d.img; img.alt = d.alt || ""; img.hidden = false; } else { img.hidden = true; img.removeAttribute("src"); }
    $("#dialog-type").textContent = d.type;
    $("#dialog-title").textContent = d.title;
    $("#dialog-summary").textContent = d.summary;
    const ul = $("#dialog-list"); ul.textContent = "";
    d.list.forEach((t) => { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
    const chips = $("#dialog-chips"); chips.textContent = "";
    d.chips.forEach((t) => { const s = document.createElement("span"); s.textContent = t; chips.appendChild(s); });
    $("#dialog-note").textContent = d.note || "Visual pada kartu adalah ilustrasi. Foto atau dokumentasi asli belum ditambahkan.";
    // Tombol repository hanya muncul jika project punya properti "repo"
    const demo = $("#dialog-demo");
    demo.hidden = !d.demo;
    if (d.demo) demo.href = d.demo; else demo.removeAttribute("href");
    const repo = $("#dialog-repo");
    repo.hidden = !d.repo;
    if (d.repo) repo.href = d.repo; else repo.removeAttribute("href");
    dialog.showModal();
    document.body.classList.add("dialog-open");
    if (lenis) lenis.stop();
  }
  if (canDialog) {
    $$(".project-card").forEach((card) => {
      const open = () => openProject(card.dataset.project);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
    $(".dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      if (lenis && introFinished) lenis.start();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    });
  } else {
    // browser lama tanpa <dialog>: kartu tidak dibuat interaktif
    $$(".project-card").forEach((c) => { c.removeAttribute("role"); c.removeAttribute("tabindex"); c.style.cursor = "default"; });
    $$(".card-more").forEach((m) => m.remove());
  }

  /* ---------- Logo tools: fallback konsisten jika gambar gagal dimuat ---------- */
  $$(".tool-logo img").forEach((img) => {
    const mark = () => img.parentElement.classList.add("is-fallback");
    img.addEventListener("error", mark, { once: true });
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) mark();
  });

  /* ---------- Form kontak (mailto) ---------- */
  const form = $("#contact-form");
  if (form) {
    const status = $("#form-status");
    const fields = ["name", "email", "message"].map((n) => form.elements[n]);
    fields.forEach((f) => f.addEventListener("input", () => f.removeAttribute("aria-invalid")));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      status.classList.remove("error");
      const bad = fields.filter((f) => !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value.trim())));
      fields.forEach((f) => (bad.includes(f) ? f.setAttribute("aria-invalid", "true") : f.removeAttribute("aria-invalid")));
      if (bad.length) {
        status.textContent = "Lengkapi nama, email yang valid, dan pesan terlebih dahulu.";
        status.classList.add("error");
        bad[0].focus();
        return;
      }
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const msg = form.elements.message.value.trim();
      const subject = "Pesan dari portofolio: " + name;
      const body = msg + "\n\n—\nNama: " + name + "\nEmail: " + email;
      status.textContent = "Membuka aplikasi email Anda. Jika tidak terbuka, salin pesan dan kirim ke bintangardia2@gmail.com.";
      window.location.href = "mailto:bintangardia2@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  /* ---------- Mulai ---------- */
  runIntro();
})();

/* V6: detail project (isi tambahan dialog) */
(() => {
  const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
  const el = (tag, text, parent) => { const e = document.createElement(tag); e.textContent = text; parent.appendChild(e); return e; };
  const info = {
    nas: ["Menjadikan laptop lama server pribadi untuk belajar.", "Dasar Linux server, file sharing, dan remote access."],
    maintenance: ["Merawat dan memeriksa PC serta laptop saat PKL.", "Pengecekan hardware dan troubleshooting."],
    windows: ["Menyiapkan komputer dengan sistem operasi dan software.", "Alur instalasi Windows dan software pendukung."],
    cctv: ["Praktik membantu pemasangan dan konfigurasi CCTV.", "Pengenalan pengoperasian sistem pemantauan."],
    network: ["Berlatih merancang dan menguji topologi jaringan.", "IP addressing, VLAN, dan static routing."],
    web: ["Mendokumentasikan profil, kemampuan, dan pengalaman.", "Dasar HTML, CSS, dan JavaScript."],
    ucapan: ["Menyampaikan ucapan lewat halaman interaktif.", "Interaksi JavaScript, galeri, dan audio di web."]
  };
  const box = document.createElement("div"); box.id = "dialog-extra"; q("#dialog-list").after(box);
  const fill = (card) => {
    const d = info[card.dataset.project]; box.textContent = ""; if (!d) return;
    el("h4", "Tujuan project", box); el("p", d[0], box);
    el("h4", "Hal yang dipelajari", box); el("p", d[1], box);
    el("h4", "Repository", box); el("p", q("#dialog-repo").getAttribute("href") && !q("#dialog-repo").hidden ? "Tersedia lewat tombol di bawah." : "Belum tersedia.", box);
  };
  all(".project-card").forEach((c) => {
    c.addEventListener("click", () => fill(c));
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") setTimeout(() => fill(c)); });
  });
})();

/* Floating fill navbar: mengikuti hover/fokus, lalu kembali ke menu aktif. */
(() => {
  const list = document.querySelector(".nav-links");
  if (!list) return;
  const links = [...list.querySelectorAll(".nav-link")];
  const fill = document.createElement("span");
  fill.className = "nav-fill";
  fill.setAttribute("aria-hidden", "true");
  list.appendChild(fill);
  let hovered = null;
  let focused = null;

  function move() {
    const link = hovered || focused || list.querySelector(".nav-link.active");
    if (!link || !link.offsetWidth) { fill.style.opacity = "0"; return; }
    // Tombol "Let's Talk" sudah punya kotak sendiri, jadi tidak diberi ruang ekstra.
    const boxed = link.classList.contains("nav-contact");
    const x = boxed ? 0 : 10;
    const y = boxed ? 0 : 4;
    fill.style.width = link.offsetWidth + x * 2 + "px";
    fill.style.height = link.offsetHeight + y * 2 + "px";
    fill.style.transform = `translate(${link.offsetLeft - x}px, ${link.offsetTop - y}px)`;
    fill.style.opacity = "1";
  }

  links.forEach((link) => {
    link.addEventListener("pointerenter", () => { hovered = link; move(); });
    link.addEventListener("focus", () => { focused = link.matches(":focus-visible") ? link : null; move(); });
    link.addEventListener("blur", () => { focused = null; move(); });
    new MutationObserver(move).observe(link, { attributes: true, attributeFilter: ["class"] });
  });
  list.addEventListener("pointerleave", () => { hovered = null; move(); });
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(move);
    [list, ...links].forEach((el) => ro.observe(el));
  } else window.addEventListener("resize", move);

  move();
  requestAnimationFrame(() => requestAnimationFrame(() => fill.classList.add("ready")));
})();
