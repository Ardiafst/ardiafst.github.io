/* Generator blog statis (Node.js, tanpa dependensi). Jalankan: node blog-src/build.js */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s); };
const cfg = JSON.parse(read("blog-src/config.json"));
const site = cfg.siteUrl ? cfg.siteUrl.replace(/\/*$/, "/") : "";
const index = read("index.html");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugify = (s) => s.toLowerCase().replace(/<[^>]+>|&\w+;/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const dateId = (d) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

const posts = fs.readdirSync(path.join(__dirname, "posts")).filter((f) => f.endsWith(".html")).map((file) => {
  const m = read("blog-src/posts/" + file).match(/^<!--\s*(\{[\s\S]*?\})\s*-->([\s\S]*)$/);
  if (!m) throw new Error(file + ": blok data JSON di awal file tidak ditemukan");
  const p = Object.assign(JSON.parse(m[1]), { slug: file.replace(/\.html$/, ""), body: m[2].replace(/<!--[\s\S]*?-->\s*/g, "").trim() }); // komentar = catatan editor, tidak diterbitkan
  p.categories.forEach((c) => { if (!cfg.categories.includes(c)) throw new Error(file + ": kategori tidak dikenal: " + c); });
  assertCode(file, p.body);
  return p;
}).sort((a, b) => b.date.localeCompare(a.date) || (a.order || 0) - (b.order || 0));

/* Estimasi waktu baca: 200 kata per menit. */
const readingTime = (html) => {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

/* Syntax highlighting saat build. Teks kode tidak diubah, hanya dibungkus <span>.
   Bahasa bisa ditentukan lewat <pre data-lang="bash|css|js|html|ini|cisco">, selain itu ditebak. */
const LANG = { bash: "Bash", css: "CSS", js: "JavaScript", html: "HTML", ini: "Konfigurasi", cisco: "Cisco IOS", path: "Path Windows", tree: "Struktur Folder", text: "Teks" };
const RULES = {
  bash: [["com", /(?<=^|\s)#.*/], ["str", /'[^']*'|"(?:\\.|[^"\\])*"/], ["kw", /(?<=^[ \t]*(?:sudo )?|\| *)(?:apt|mkdir|chown|chmod|printf|reboot|ssh|ip|systemctl|testparm|smbpasswd|tailscale|curl|sh|su|cd|ls|cp|mv|nano|mount|git|node|python3?)(?![\w-])/], ["opt", /(?<=\s)--?[A-Za-z][\w-]*/]],
  cisco: [["com", /^[ \t]*!.*/], ["kw", /(?<=^[ \t]*)(?:no |enable|configure|vlan|name|interface|switchport|ip|encapsulation|hostname|exit|end|show|write)\b/], ["num", /\b\d+(?:[./]\d+)*\b/]],
  ini: [["com", /^[ \t]*[#;].*/], ["kw", /^[ \t]*\[[^\]\n]*\]/], ["opt", /^[ \t]*[\w ]+?(?=[ \t]*=)/]],
  css: [["com", /\/\*[\s\S]*?\*\//], ["str", /'[^'\n]*'|"[^"\n]*"/], ["opt", /--[\w-]+|[\w-]+(?=\s*:)/], ["num", /#[0-9A-Fa-f]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|s)?/]],
  js: [["com", /\/\/.*|\/\*[\s\S]*?\*\//], ["str", /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/], ["kw", /\b(?:const|let|var|function|return|if|else|for|while|new|class|import|export|async|await)\b/], ["num", /\b\d+(?:\.\d+)?\b/]],
  html: [["com", /<!--[\s\S]*?-->/], ["str", /"[^"\n]*"|'[^'\n]*'/], ["kw", /<\/?[\w-]+|\/?>/]],
  text: []
};
const guessLang = (c) =>
  /^\s*\[[^\]\n]+\]\s*$/m.test(c) ? "ini" : /^\s*(switchport|interface|vlan \d|ip route)/m.test(c) ? "cisco" :
  /^\s*(sudo |apt |mkdir |ssh |ip |printf |testparm|tailscale |systemctl |curl )/m.test(c) ? "bash" :
  /^\s*<[!\w]/.test(c) ? "html" : /\{[^}]*[\w-]+\s*:[^}]*\}/.test(c) ? "css" : /\b(const|let|function)\b/.test(c) ? "js" : "text";
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const escCode = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function highlight(code, lang) {
  const rules = RULES[lang] || [];
  if (!rules.length) return escCode(code);
  const re = new RegExp(rules.map(([, r]) => `(${r.source})`).join("|"), "gm");
  let out = "", last = 0;
  for (const m of code.matchAll(re)) {
    const i = m.slice(1).findIndex((g) => g !== undefined);
    out += escCode(code.slice(last, m.index)) + `<span class="tk-${rules[i][0]}">${escCode(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + escCode(code.slice(last));
}
const codeBlocks = (html) => html.replace(/<pre\b([^>]*)><code\b[^>]*>([\s\S]*?)<\/code><\/pre>/g, (_, attr, raw) => {
  const code = decode(raw), lang = (attr.match(/data-lang="([\w-]+)"/) || [])[1] || guessLang(code);
  const label = LANG[lang] || esc(lang);
  return `<div class="code-block" role="group" aria-label="Blok kode: ${label}"><div class="code-bar"><span>${label}</span></div><pre tabindex="0"><code>${highlight(code, lang)}</code></pre></div>`;
});
/* Pengaman: setiap <pre> harus berbentuk <pre><code>. Blok yang rusak menghentikan build. */
function assertCode(file, html) {
  const pre = (html.match(/<pre\b/g) || []).length, ok = (html.match(/<pre\b[^>]*><code\b[^>]*>[\s\S]*?<\/code><\/pre>/g) || []).length;
  if (pre !== ok) throw new Error(file + ": ada <pre> tanpa <code> di dalamnya");
}

/* Header dan footer diambil dari index.html agar selalu sama dengan portofolio. */
function shared(tag, cls, up) {
  const m = index.match(new RegExp(`<${tag} class="${cls}">[\\s\\S]*?</${tag}>`));
  if (!m) throw new Error("index.html: " + cls + " tidak ditemukan");
  return m[0].replace(/ active" aria-current="true"/g, '"').replace(/href="#/g, `href="${up}#`)
    .replace(/<a href="blog\/" class="nav-link">/, `<a href="${up}blog/" class="nav-link active" aria-current="page">`)
    .replace(/<a href="blog\/" class="footer-blog-link">/, `<a href="${up}blog/" class="footer-blog-link">`);
}

function page({ up, url, title, description, image, type, ld, body }) {
  const img = site ? site + image : up + image;
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${esc(cfg.author)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#080D19">
  <meta name="color-scheme" content="dark">
${site ? `  <link rel="canonical" href="${site + url}">\n  <meta property="og:url" content="${site + url}">\n` : ""}  <meta property="og:type" content="${type}">
  <meta property="og:locale" content="id_ID">
  <meta property="og:site_name" content="Blog ${esc(cfg.author)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${img}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${img}">
  <link rel="icon" href="${up}assets/images/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${up}assets/images/apple-touch-icon.png">
  <script>document.documentElement.classList.add("js");</script>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${up}vendor/lenis.css">
  <link rel="stylesheet" href="${up}style.css">
  <link rel="stylesheet" href="${up}blog/blog.css">
</head>
<body class="blog-page">
  <a class="skip-link" href="#main">Lewati ke konten utama</a>
  <div class="scroll-progress" aria-hidden="true"></div>
  ${shared("header", "site-header", up)}
  <main id="main">
${body}
  </main>
  <button class="back-to-top" type="button" aria-label="Kembali ke atas">↑</button>
  ${shared("footer", "footer", up)}
  <script defer src="${up}vendor/gsap.min.js"></script>
  <script defer src="${up}vendor/ScrollTrigger.min.js"></script>
  <script defer src="${up}vendor/lenis.min.js"></script>
  <script defer src="${up}vendor/motion-15.0.2.min.js"></script>
  <script defer src="${up}blog/blog.js"></script>
</body>
</html>
`;
}

const cover = (p) => `blog/images/${p.cover}`;
function card(p, base, up, level) {
  const href = `${base}${p.slug}/`;
  const headings = [...p.body.matchAll(/<h[23][^>]*>(.*?)<\/h[23]>/g)].map((m) => m[1]);
  const search = [p.title, p.description, ...p.categories, ...(p.tags || []), ...headings].join(" ").replace(/<[^>]+>/g, "").toLowerCase();
  return `<li class="post-card" data-categories="${p.categories.map(slugify).join(" ")}" data-search="${esc(search)}">
  <article>
    <a class="post-thumb" href="${href}" tabindex="-1" aria-hidden="true"><img src="${up}${cover(p)}" alt="" width="1200" height="630" loading="lazy" decoding="async"></a>
    <div class="post-info">
      <p class="post-meta"><span class="post-cat">${esc(p.categories[0])}</span><time datetime="${p.date}">${dateId(p.date)}</time></p>
      <h${level}><a href="${href}">${esc(p.title)}</a></h${level}>
      <p>${esc(p.description)}</p>
      <a class="post-more" href="${href}" aria-label="Read More: ${esc(p.title)}">Read More <span aria-hidden="true">→</span></a>
    </div>
  </article>
</li>`;
}

/* Halaman daftar */
const listDesc = "A collection of my learning journey, projects, experiments, and thoughts about technology.";
write("blog/index.html", page({
  up: "../", url: "blog/", type: "website", image: "assets/images/og-image.png",
  title: "My Blog | " + cfg.author,
  description: "Catatan belajar Bintang Ardia Putra tentang Linux server, jaringan, pemrograman, hardware, dan project pribadi.",
  ld: { "@context": "https://schema.org", "@type": "Blog", name: "My Blog", inLanguage: "id", author: { "@type": "Person", name: cfg.author } },
  body: `<div class="container blog-head">
  <h1>My Blog<span>.</span></h1>
  <p lang="en">${listDesc}</p>
</div>
<section class="container blog-list" aria-label="Daftar artikel">
  <div class="blog-tools" hidden>
    <label class="blog-search"><span>Cari artikel</span><input id="blog-search" type="search" placeholder="Misalnya: samba, VLAN, debian" autocomplete="off"></label>
    <div class="blog-filters" role="group" aria-label="Filter kategori">
      <button type="button" data-filter="" aria-pressed="true">Semua</button>
      ${cfg.categories.map((c) => `<button type="button" data-filter="${slugify(c)}" aria-pressed="false">${esc(c)}</button>`).join("\n      ")}
    </div>
  </div>
  <p class="blog-count" role="status"></p>
  <h2 class="sr-only">Artikel</h2>
  <ul class="post-grid is-featured">
${posts.map((p) => card(p, "", "../", 3)).join("\n")}
  </ul>
  <div class="blog-empty" id="blog-empty" hidden><p>Tidak ada artikel yang cocok. Coba kata lain atau pilih kategori Semua.</p><button type="button" class="button button-ghost" id="blog-reset">Hapus pencarian dan filter</button></div>
</section>`
}));

/* Halaman artikel */
for (const p of posts) {
  const toc = [], used = {};
  const body = codeBlocks(p.body).replace(/<h([23])>(.*?)<\/h\1>/g, (_, n, text) => {
    const base = slugify(text); used[base] = (used[base] || 0) + 1;
    const id = used[base] > 1 ? `${base}-${used[base]}` : base; toc.push({ n, id, text });
    return `<h${n} id="${id}">${text}</h${n}>`;
  });
  const long = toc.filter((t) => t.n === "2").length >= 3;
  const related = posts.filter((o) => o !== p)
    .map((o) => [o, o.categories.filter((c) => p.categories.includes(c)).length])
    .sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
  write(`blog/${p.slug}/index.html`, page({
    up: "../../", url: `blog/${p.slug}/`, type: "article", title: p.metaTitle || `${p.title} | ${cfg.author}`, description: p.metaDescription || p.description,
    image: fs.existsSync(path.join(root, `blog/images/${p.slug}.png`)) ? `blog/images/${p.slug}.png` : "assets/images/og-image.png",
    ld: { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, datePublished: p.date, inLanguage: "id",
      articleSection: p.categories, author: { "@type": "Person", name: cfg.author }, ...(site ? { url: `${site}blog/${p.slug}/`, image: `${site}blog/images/${p.slug}.png` } : {}) },
    body: `<article class="container article">
  <header class="article-head">
    <a class="article-back" href="../"><span aria-hidden="true">←</span> Kembali ke Blog</a>
    <h1>${esc(p.title)}</h1>
    <p class="post-meta">${p.categories.map((c) => `<a class="post-cat" href="../?kategori=${slugify(c)}">${esc(c)}</a>`).join("")}<time datetime="${p.date}">${dateId(p.date)}</time><span>${readingTime(p.body)} menit baca</span></p>
  </header>
  <img class="article-cover" src="../../${cover(p)}" alt="${esc(p.coverAlt)}" width="1200" height="630" fetchpriority="high">
  <div class="article-layout${long ? " has-toc" : ""}">
${long ? `    <details class="toc" open><summary>Daftar isi</summary><nav aria-label="Daftar isi"><ol>${toc.map((t) => `<li class="lv${t.n}"><a href="#${t.id}">${t.text}</a></li>`).join("")}</ol></nav></details>\n` : ""}    <div class="prose">
${body}
    </div>
  </div>
</article>
<section class="container related" aria-labelledby="related-title">
  <h2 id="related-title">Artikel terkait</h2>
  <ul class="post-grid">
${related.map((o) => card(o, "../", "../../", 3)).join("\n")}
  </ul>
  <a class="button button-ghost" href="../"><span aria-hidden="true">←</span> Kembali ke Blog</a>
</section>`
  }));
}

/* Sitemap: sitemap.xml hanya dibuat bila domain sudah diisi. */
const urls = ["", "blog/", ...posts.map((p) => `blog/${p.slug}/`)];
const xml = (base) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join("\n")}
</urlset>
`;
if (site) {
  write("sitemap.xml", xml(site));
  const robots = read("robots.txt").replace(/^Sitemap:.*\n?/gm, "").trimEnd();
  write("robots.txt", `${robots}\nSitemap: ${site}sitemap.xml\n`);
} else write("sitemap.template.xml", xml("https://DOMAIN-ANDA/"));
console.log(`Selesai: ${posts.length} artikel.` + (site ? "" : " siteUrl kosong: hanya sitemap.template.xml yang diperbarui."));
