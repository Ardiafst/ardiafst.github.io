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

  clearTimeout(window.__introFallback); // script berhasil jalan, batalkan fallback

  /* ---------- Menu mobile ---------- */
  const menuToggle = $(".menu-toggle");
  const navLinks = $(".nav-links");
  function setMenu(open) {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  }
  if (menuToggle) {
    menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
    $$(".nav-link").forEach((l) => l.addEventListener("click", () => setMenu(false)));
    document.addEventListener("click", (e) => {
      if (navLinks.classList.contains("open") && !e.target.closest(".nav")) setMenu(false);
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Reveal sederhana (IntersectionObserver) ---------- */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("visible"); obs.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- Navigasi aktif ---------- */
  const navMap = { services: "skills" }; // section "What I Do" menyorot menu Skills
  const navItems = $$(".nav-link");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = navMap[en.target.id] || en.target.id;
      navItems.forEach((l) => {
        const on = l.getAttribute("href") === "#" + id;
        l.classList.toggle("active", on);
        if (on) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  $$("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- Scroll progress + back to top ---------- */
  const progressBar = $(".scroll-progress");
  const backToTop = $(".back-to-top");
  let ticking = false;
  function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = p + "%";
    backToTop.classList.toggle("show", window.scrollY > 500);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateScrollUI); }
  }, { passive: true });
  updateScrollUI();
  backToTop.addEventListener("click", () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.1 });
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
      img: "images/ucapan.jpg", alt: "Tampilan awal web ucapan",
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
      img: "images/cctv.jpg", alt: "Dua kamera CCTV terpasang di plafon",
      note: "Foto pada kartu adalah gambar perangkat CCTV sebagai gambaran, bukan dokumentasi pemasangan saya."
    },
    network: {
      type: "05 — NETWORKING", title: "Networking Practice",
      summary: "Latihan perancangan dan pengujian jaringan dalam simulasi.",
      list: ["Merancang topologi jaringan di Cisco Packet Tracer.", "Praktik VLAN, static routing, dan IP addressing.", "Mengenal MikroTik Winbox."],
      chips: ["Cisco Packet Tracer", "VLAN", "Static Routing", "IP Addressing", "MikroTik Winbox"],
      img: "images/network.jpg", alt: "Topologi jaringan di Cisco Packet Tracer: satu router, tiga switch, enam PC",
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
      status.textContent = "Membuka aplikasi email Anda. Jika tidak terbuka, kirim langsung ke bintangardia2@gmail.com.";
      window.location.href = "mailto:bintangardia2@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  /* ---------- Mulai ---------- */
  runIntro();
})();

/* V6: detail project, GitHub Activity, terminal */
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

  /* ===== V6.1: GitHub Activity =====
     Sumber: api.github.com (profil, repo, event publik) + github-contributions-api.jogruber.de
     (kalender kontribusi publik). Tanpa token. Cache localStorage 30 menit. */
  const USER = "Ardiafst", API = "https://api.github.com/users/" + USER;
  const CONTRIB_API = "https://github-contributions-api.jogruber.de/v4/" + USER + "?y=last";
  const CACHE_KEY = "gh-activity-v62", TTL = 30 * 60 * 1000, TIMEOUT = 9000;
  let ghState = null;

  const cacheRead = () => { try { const r = JSON.parse(localStorage.getItem(CACHE_KEY)); return r && r.data ? r : null; } catch (e) { return null; } };
  const cacheWrite = (data) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data })); } catch (e) { /* storage tidak tersedia */ } };
  const getJSON = async (u) => {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), TIMEOUT);
    try {
      const r = await fetch(u, { signal: ctl.signal, headers: { Accept: "application/json" } });
      if (!r.ok) { const err = new Error("HTTP " + r.status); err.status = r.status; throw err; }
      return await r.json();
    } finally { clearTimeout(timer); }
  };
  const settle = async (p) => { try { return { ok: true, v: await p }; } catch (e) { return { ok: false, e }; } };
  const fmtDate = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  const evNames = { PushEvent: "Push", CreateEvent: "Membuat", WatchEvent: "Memberi bintang", ForkEvent: "Fork", PullRequestEvent: "Pull request", IssuesEvent: "Issue", DeleteEvent: "Menghapus", ReleaseEvent: "Rilis", IssueCommentEvent: "Komentar" };

  const fetchGithub = async () => {
    const [u, repos, ev, cal] = await Promise.all([
      settle(getJSON(API)), settle(getJSON(API + "/repos?sort=pushed&per_page=5&type=owner")),
      settle(getJSON(API + "/events/public?per_page=10")), settle(getJSON(CONTRIB_API))
    ]);
    if (!u.ok) throw u.e;                       // tanpa profil, jangan tampilkan angka apa pun
    const data = { fetchedAt: Date.now(), profile: { repos: u.v.public_repos, followers: u.v.followers, following: u.v.following }, repos: null, events: null, calendar: null, calendarSource: null };
    if (repos.ok) data.repos = repos.v.map((r) => ({ name: r.name, url: r.html_url, lang: r.language, desc: r.description, pushed: r.pushed_at }));
    if (ev.ok) data.events = ev.v.map((v) => ({ type: v.type, repo: v.repo.name, at: v.created_at }));
    if (cal.ok && Array.isArray(cal.v.contributions)) {
      data.calendar = cal.v.contributions.map((c) => ({ date: c.date, count: c.count, level: c.level }));
      data.calendarSource = "calendar";
    } else if (ev.ok) {                          // cadangan: hanya dari event publik (maks. 90 hari / 300 event)
      const map = {}; ev.v.forEach((v) => { const d = v.created_at.slice(0, 10); map[d] = (map[d] || 0) + 1; });
      data.calendar = Object.keys(map).sort().map((d) => ({ date: d, count: map[d], level: Math.min(4, map[d]) }));
      data.calendarSource = "events";
    }
    data.partial = !(repos.ok && ev.ok && data.calendarSource === "calendar");
    return data;
  };

  const renderGraph = (data) => {
    const wrap = q("#gh-graph-wrap"), grid = q("#gh-graph"), note = q("#gh-graph-note"), title = q("#gh-graph-title");
    grid.textContent = ""; wrap.hidden = false;
    if (!data.calendar) { title.textContent = "Contribution graph"; note.textContent = "Grafik kontribusi tidak dapat dimuat saat ini. Lihat grafik lengkap di profil GitHub."; return; }
    if (data.calendarSource === "events") {
      title.textContent = "Aktivitas publik terakhir";
      note.textContent = "Kalender kontribusi tidak tersedia. Grafik ini hanya dari event publik terbaru (terbatas), bukan total kontribusi setahun.";
      const total = data.calendar.reduce((s, c) => s + c.count, 0);
      grid.style.gridTemplateRows = "repeat(7, 11px)";
      if (!total) { note.textContent = "Belum ada aktivitas publik terbaru."; return; }
    }
    const byDate = {}; data.calendar.forEach((c) => { byDate[c.date] = c; });
    let end = new Date(); end.setHours(12, 0, 0, 0);
    let first;
    if (data.calendarSource === "calendar") { first = new Date(data.calendar[0].date + "T12:00:00"); } else { first = new Date(end); first.setDate(first.getDate() - 7 * 17); }
    first.setDate(first.getDate() - first.getDay()); // mulai hari Minggu
    const frag = document.createDocumentFragment(); let total = 0, active = 0;
    for (let d = new Date(first); d <= end; d.setDate(d.getDate() + 1)) {
      const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const c = byDate[key], cell = document.createElement("i");
      cell.className = "l" + (c ? Math.min(4, c.level) : 0);
      cell.title = (c ? c.count : 0) + " kontribusi · " + fmtDate(key);
      if (c) { total += c.count; if (c.count) active++; }
      frag.appendChild(cell);
    }
    grid.appendChild(frag);
    if (data.calendarSource === "calendar") {
      title.textContent = "Contribution graph · 12 bulan terakhir";
      note.textContent = total ? `${total} kontribusi di ${active} hari aktif.` : "Belum ada kontribusi publik dalam 12 bulan terakhir.";
    }
    const sc = q("#gh-graph-scroll"); sc.scrollLeft = sc.scrollWidth;
  };

  const renderList = (id, wrapId, rows, empty) => {
    const ul = q(id), wrap = q(wrapId); ul.textContent = ""; wrap.hidden = false;
    if (!rows || !rows.length) { el("li", empty, ul).className = "gh-empty"; return; }
    rows.forEach((r) => { const li = document.createElement("li"); r(li); ul.appendChild(li); });
  };

  const renderGithub = (data, stale) => {
    ghState = data;
    q("#gh").setAttribute("aria-busy", "false");
    q("#gh-stats").hidden = false;
    q("#gh-repos").textContent = data.profile.repos;
    q("#gh-followers").textContent = data.profile.followers;
    q("#gh-following").textContent = data.profile.following;
    q("#gh-retry").hidden = !stale;
    q("#gh-badge").textContent = stale ? "Data tersimpan" : "Terbaru";
    q("#gh-info").textContent = (stale ? "Menampilkan data tersimpan dari " : "Data publik diperbarui ") + fmtDate(data.fetchedAt) + (stale ? " (GitHub sedang tidak dapat dihubungi)." : ".");
    renderGraph(data);
    renderList("#gh-repo-list", "#gh-repos-wrap", data.repos && data.repos.map((r) => (li) => {
      const a = document.createElement("a"); a.href = r.url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = r.name; li.appendChild(a);
      const m = document.createElement("small"); m.textContent = [r.lang, "diperbarui " + fmtDate(r.pushed)].filter(Boolean).join(" · "); li.appendChild(m);
    }), data.repos ? "Belum ada repository publik." : "Daftar repository tidak dapat dimuat.");
    renderList("#gh-list", "#gh-events-wrap", data.events && data.events.slice(0, 5).map((v) => (li) => {
      li.textContent = `${fmtDate(v.at)} · ${evNames[v.type] || v.type} · ${v.repo}`;
    }), data.events ? "Belum ada aktivitas publik terbaru." : "Daftar aktivitas tidak dapat dimuat.");
  };

  const renderGhError = (err) => {
    q("#gh").setAttribute("aria-busy", "false");
    ["#gh-stats", "#gh-graph-wrap", "#gh-repos-wrap", "#gh-events-wrap"].forEach((s) => { q(s).hidden = true; });
    q("#gh-badge").textContent = "Gagal";
    const limited = err && (err.status === 403 || err.status === 429);
    q("#gh-info").textContent = limited ? "Batas permintaan GitHub API sedang tercapai. Data tidak ditampilkan agar tidak menyesatkan. Coba lagi nanti atau buka profil langsung." : "Data GitHub tidak dapat dimuat (periksa koneksi internet). Angka tidak ditampilkan agar tidak menyesatkan.";
    q("#gh-retry").hidden = false;
  };

  let ghBusy = false;
  const loadGithub = async (force) => {
    if (ghBusy) return; ghBusy = true;
    const cached = cacheRead();
    if (!force && cached && Date.now() - cached.t < TTL) { renderGithub(cached.data, false); ghBusy = false; return; }
    q("#gh").setAttribute("aria-busy", "true"); q("#gh-badge").textContent = "Memuat"; q("#gh-retry").hidden = true;
    q("#gh-info").textContent = "Memuat data GitHub…";
    ["#gh-stats", "#gh-graph-wrap", "#gh-repos-wrap", "#gh-events-wrap"].forEach((s) => { q(s).hidden = true; });
    const sk = q("#gh-stats"); sk.hidden = false; sk.classList.add("is-loading"); ["#gh-repos", "#gh-followers", "#gh-following"].forEach((s) => { q(s).textContent = "…"; });
    try { const data = await fetchGithub(); if (!data.partial) cacheWrite(data); sk.classList.remove("is-loading"); renderGithub(data, false); if (data.partial) { q("#gh-retry").hidden = false; q("#gh-badge").textContent = "Sebagian"; q("#gh-info").textContent += " Sebagian data gagal dimuat."; } }
    catch (e) { sk.classList.remove("is-loading"); if (cached) renderGithub(cached.data, true); else renderGhError(e); }
    ghBusy = false;
  };
  q("#gh-retry").addEventListener("click", () => loadGithub(true));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); loadGithub(false); } }, { rootMargin: "200px" });
    io.observe(q("#gh"));
  } else loadGithub(false);

  /* ===== V6.1: Terminal simulasi (hanya daftar perintah tetap, tanpa eval/Function) ===== */
  const text = (s) => all(s).map((e) => e.textContent.trim());
  const short = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
  const cmds = {
    help: () => [["info", "Perintah yang tersedia:"], ["info", "  help        daftar perintah"], ["info", "  about       ringkasan tentang saya"], ["info", "  skills      kemampuan yang dilatih"], ["info", "  projects    daftar project"], ["info", "  experience  pengalaman"], ["info", "  contact     kontak"], ["info", "  github      ringkasan GitHub"], ["info", "  clear       bersihkan layar"]],
    about: () => text("#about .about-main p").slice(0, 2).map((t) => ["info", short(t, 230)]).concat([["info", "Sekolah: SMK Negeri 2 Pangkalpinang · Jurusan: TJKT · PKL: Comptech"]]),
    skills: () => all("#skills .skill-row").map((r) => ["info", r.querySelector("h3").textContent + ": " + [...r.querySelectorAll("li")].map((s) => s.textContent.trim()).join(", ")]),
    projects: () => text(".project-card h3").map((t, i) => ["info", (i + 1) + ". " + t]),
    experience: () => all("#experience .timeline-item").map((i) => ["info", i.querySelector(".timeline-date").textContent.trim() + " — " + i.querySelector("h3").textContent.trim()]),
    contact: () => all("a.contact-item").map((a) => {
      const title = a.querySelector(".contact-title").textContent.trim(), href = a.getAttribute("href") || "";
      let val = a.querySelector(".contact-value").textContent.trim();
      if (href.startsWith("https://wa.me/")) val = "+" + href.slice(14).split("?")[0];
      else if (href.startsWith("https://discord.com/users/")) val = href.replace("https://", "");
      return ["info", title + ": " + val];
    }),
    github: () => {
      const rows = [["info", "https://github.com/Ardiafst"]];
      if (ghState) rows.push(["info", `Repository publik: ${ghState.profile.repos} · Followers: ${ghState.profile.followers} · Following: ${ghState.profile.following}`]);
      else rows.push(["info", "Statistik belum dimuat. Lihat kartu GitHub Activity di samping."]);
      return rows;
    }
  };
  const screen = q("#term-out"), input = q("#term-in"), form = q("#term-form");
  const MAX_LINES = 80, history = [];
  let hIdx = 0, draft = "";
  const sugg = q("#term-suggest"), names = Object.keys(cmds).concat("clear");
  const matches = () => { const v = input.value.trim().toLowerCase(); return v ? names.filter((n) => n.startsWith(v) && n !== v) : []; };
  const suggest = () => {
    sugg.textContent = "";
    matches().forEach((n) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = n;
      b.addEventListener("click", () => { input.value = n; suggest(); input.focus(); });
      sugg.appendChild(b);
    });
  };
  input.addEventListener("input", () => { hIdx = history.length; suggest(); });
  const line = (cls, t) => { const p = document.createElement("p"); p.className = cls; p.textContent = t; screen.appendChild(p); };
  const trim = () => { while (screen.children.length > MAX_LINES) screen.removeChild(screen.firstChild); };
  const toEnd = () => { screen.scrollTop = screen.scrollHeight; };
  const welcome = () => { line("info", "Selamat datang di terminal portofolio Bintang."); line("info", "Ini demo interaktif, bukan shell sungguhan."); line("hint", "Ketik help lalu tekan Enter."); };
  const run = (raw) => {
    const c = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (!c) return;
    if (history[history.length - 1] !== c) history.push(c);
    if (history.length > 30) history.shift();
    hIdx = history.length;
    if (c === "clear") { screen.textContent = ""; return; }
    line("cmd", "$ " + c.slice(0, 40));
    if (Object.hasOwn(cmds, c)) { const out = cmds[c](); (out.length ? out : [["info", "(kosong)"]]).forEach((r) => line(r[0], r[1])); }
    else line("error", `Perintah "${c.slice(0, 24)}" tidak dikenal. Ketik help untuk melihat daftar perintah.`);
    trim(); toEnd();
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; draft = ""; suggest(); });
  input.addEventListener("keydown", (e) => {
    const m = matches();
    if (e.key === "Tab" && !e.shiftKey && m.length) {   // tanpa saran, Tab tetap pindah fokus
      e.preventDefault();
      let p = m[0]; while (!m.every((n) => n.startsWith(p))) p = p.slice(0, -1);
      input.value = p; suggest();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hIdx > 0) { if (hIdx === history.length) draft = input.value; input.value = history[--hIdx]; suggest(); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < history.length) { hIdx++; input.value = hIdx === history.length ? draft : history[hIdx]; suggest(); }
    } else if (e.key === "Escape") { input.value = ""; suggest(); }
  });
  welcome();
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
})();
