# Portofolio Bintang Ardia Putra (V6.4)

## Menjalankan
`python -m http.server 8000`, lalu buka http://localhost:8000. Klik dua kali index.html juga bisa.

## Struktur
- index.html, style.css, script.js: halaman utama
- vendor/: GSAP, ScrollTrigger, Lenis (lokal)
- assets/images/, images/: avatar, ikon situs, gambar project
- assets/icons/: logo tools (SVG lokal, lihat LICENSES.md)
- projects/web-ucapan.html dan projects/media/: Web Ucapan (foto dan audio)

## Library
GSAP, ScrollTrigger, Lenis. Google Fonts butuh internet (ada font cadangan).

## Upgrade V9.5 — Quality & Accessibility Pass
- Memperbaiki fallback pemuatan: bila JavaScript/library gagal, overlay intro tidak akan mengunci halaman.
- Memperkuat navigasi mobile: Escape menutup menu dan mengembalikan fokus ke tombol menu.
- Menambahkan fallback jika `IntersectionObserver` tidak tersedia agar konten tidak tersembunyi.
- Menambahkan pengamanan elemen scroll UI dan mengurangi `will-change` permanen pada semua kartu.
- Menyempurnakan anchor offset, focus-visible, dialog description, dan reduced-motion.
- Merapikan penomoran section menjadi 01–07; section Skills tetap tunggal.
- Memastikan referensi file lokal, ID HTML, sintaks JavaScript, dan parsing CSS lolos pemeriksaan statis.

## Perubahan V6.4
- `projects/web-ucapan.html` diganti dengan versi baru (web ulang tahun contoh). Audio tidak lagi di-embed (file 19 MB), melainkan dimuat dari `projects/media/contoh-*.mp3`.
- Perbaikan UI/UX: menu memakai ikon SVG + label, kontras teks dan tombol minimal 4.5:1, teks lebih besar, fokus keyboard terlihat, Esc kembali ke menu, mendukung `prefers-reduced-motion`, tombol musik dan lagu punya label aksesibel.
- Thumbnail `images/ucapan.jpg` dibuat ulang dari cover baru.
- File lama (`projects/media/1.mp3`, `2-5.jpg`, `6.mp3`, `7.m4a`, `8.mp3`) tidak dipakai lagi dan boleh dihapus.

## Perubahan V6.3
- Skills dan Tools dipisah: **Skills** (daftar editorial kemampuan teknis + label konteks) dan **Tools & Technologies** (kartu logo per kelompok).
- Section "Aktivitas dan terminal" (GitHub Activity + terminal simulasi) dihapus beserta HTML, CSS, dan JavaScript-nya.
- Judul "Area yang saya pelajari" menjadi "Bagian yang saya pelajari".
- Navigasi dan footer mendapat tautan Tools; penomoran section disesuaikan (01–08).
- Warna heading diperbaiki: hanya titik aksen yang biru.

## Mengubah daftar Tools
Tiap tool adalah satu `<li class="tool-card">` di `#tools` pada index.html. Ganti file di `assets/icons/` untuk mengubah logo.
`--brand` (warna hover) dan `--ls` (ukuran logo) diatur lewat atribut style pada kartu. Jika file logo gagal dimuat, kartu otomatis menampilkan inisial.
VS Code dan Linux Terminal memakai ikon generik karena logo resminya tidak ada di set Simple Icons.

## Catatan
- Repo per project: tambahkan `repo: "https://github.com/Ardiafst/nama-repo"` pada projectData di script.js.
- Setelah online, ubah og:image dan twitter:image menjadi URL lengkap.
- Deploy: unggah seluruh folder ke Netlify, Vercel, atau GitHub Pages.


## Update Skills — What I Do digabung

Bagian `What I Do` dan `Skills` disatukan dalam satu section `#skills`. Empat kartu keahlian (IT Support, Computer Technician, Networking, dan Linux Server) tetap dipertahankan; judul section sekarang secara eksplisit menyatakan bahwa bagian ini berisi bidang pekerjaan sekaligus skills yang sedang dikembangkan.


## V10 — Performance & SEO pass
- Thumbnail project utama dikonversi ke WebP dan seluruh referensi HTML/JavaScript diperbarui.
- Menghapus empat file audio lama yang tidak digunakan oleh halaman project aktif.
- Mengoptimalkan ukuran Open Graph image dan mengurangi `will-change` permanen pada intro.
- Menambahkan robots.txt, metadata referrer/color-scheme, dan template sitemap.
- Canonical, sitemap produksi, dan URL gambar sosial absolut menunggu domain HTTPS final; lihat `SEO-SETUP.md`.


## V10.1 — Performance polish & Skills label
- Label section diperjelas menjadi `03 / SKILLS`; frasa `WHAT I DO` dihapus tanpa mengubah isi empat kartu skill atau target navigasi `#skills`.
- Audio latar pada halaman project memakai `preload=none` agar file musik besar tidak diunduh sebelum pengunjung menekan play.
- Menghapus `will-change` permanen dari teks heading yang dianimasikan untuk mengurangi penggunaan layer GPU.
- Canonical dan sitemap produksi tetap menunggu domain HTTPS final; jangan mengisi URL domain dengan tebakan.


## Blog (`/blog/`)
- `blog-src/posts/*.html`: sumber artikel (data JSON di komentar paling atas, lalu isi HTML). Nama file menjadi URL.
- `blog-src/build.js`: menyusun `blog/` dan sitemap. **Jangan mengedit `blog/*/index.html` langsung.**
- `blog/blog.css`, `blog/blog.js`, `blog/images/`: gaya, interaksi, dan sampul dan ilustrasi (WebP 1200×630, nama sampul di field `cover`; PNG bernama slug untuk pratinjau media sosial).

### Menambah atau mengubah artikel
1. Salin salah satu file di `blog-src/posts/`, ganti nama dan isinya.
2. Tambahkan sampul `.webp` di `blog/images/` dan isi field `cover` (serta `.png` 1200×630 bernama slug bila ada).
3. Jalankan `node blog-src/build.js` (perlu Node.js; hasilnya tetap HTML statis).

Jalankan build juga setelah mengubah navbar atau footer di `index.html`, karena blog menyalinnya.

### Sebelum dipublikasikan
- Selesaikan setiap komentar `CATATAN EDITOR` (tidak ikut diterbitkan), sesuaikan `date`, lalu ubah `"verified": true`.
- Isi `siteUrl` di `blog-src/config.json` dengan domain HTTPS asli, lalu build. Ini membuat canonical, URL gambar absolut, `sitemap.xml`, dan baris Sitemap di `robots.txt`.

## Revisi final — privasi IP, blok kode, empty state Blog
- Artikel NAS memakai IP dokumentasi `192.0.2.10` (RFC 5737). Pembaca diminta menggantinya dengan IP LAN server masing-masing. Jangan menulis IP LAN asli di artikel.
- Setiap blok kode di sumber artikel berbentuk `<pre data-lang="..."><code>...</code></pre>` dengan karakter `<`, `>`, `&` di-escape. `node blog-src/build.js` menghentikan build bila ada `<pre>` tanpa `<code>`.
- Tombol Copy Code dibuat oleh `blog/blog.js` (Clipboard API dengan fallback `execCommand`, status untuk screen reader).
- Empty state Blog (`#blog-empty`) memakai atribut `hidden` dan hanya dibuka saat hasil pencarian/filter kosong.
