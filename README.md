# Portofolio Bintang Ardia Putra

Website portofolio pribadi yang menampilkan profil, pengalaman, kemampuan teknis, project, dan blog seputar teknologi.

## Fitur

- Halaman portofolio responsif.
- Animasi menggunakan Motion, GSAP, ScrollTrigger, dan Lenis.
- Bagian Skills dan Tools & Technologies.
- Dokumentasi project.
- Blog dengan 5 artikel seputar jaringan, Linux, server, dan pengembangan website.
- SEO dasar menggunakan metadata, robots.txt, dan sitemap.xml.
- Dukungan aksesibilitas dan reduced motion.

## Teknologi

- HTML5
- CSS3
- JavaScript
- Motion
- GSAP
- ScrollTrigger
- Lenis

## Struktur Folder

```text
.
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── icons/
│   └── images/
├── images/
├── projects/
│   └── media/
├── blog/
│   ├── images/
│   └── [artikel]/
├── blog-src/
│   └── posts/
├── vendor/
├── robots.txt
├── sitemap.xml
└── sitemap.template.xml
```

## Menjalankan Secara Lokal

Pastikan Python sudah terpasang, kemudian jalankan:

```bash
python -m http.server 8000
```

Buka browser dan akses:

```text
http://localhost:8000
```

## Mengelola Blog

Artikel blog disimpan di:

```text
blog-src/posts/
```

Untuk menambahkan atau mengubah artikel:

1. Salin salah satu file artikel yang tersedia.
2. Ubah nama file dan isi artikelnya.
3. Tambahkan gambar sampul di `blog/images/`.
4. Sesuaikan konfigurasi artikel.
5. Jalankan proses build:

```bash
node blog-src/build.js
```

Hasil build akan diperbarui di folder `blog/`.

Jangan mengedit halaman hasil build secara langsung.

## Deployment

Website menggunakan file statis sehingga dapat di-host melalui GitHub Pages, Netlify, Vercel, atau web server pribadi menggunakan Nginx.

## Catatan

- Google Fonts membutuhkan koneksi internet.
- Library animasi disimpan secara lokal di folder `vendor/`.
- Sesuaikan `siteUrl` di `blog-src/config.json` dengan domain HTTPS yang digunakan.
- Jangan memasukkan alamat IP lokal server atau informasi jaringan pribadi ke dalam artikel publik.

## Lisensi

Logo dan library pihak ketiga mengikuti lisensi masing-masing. Lihat file lisensi di folder `assets/icons/` dan `vendor/`.
