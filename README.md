# Portofolio Bintang Ardia Putra (V6.2)

## Menjalankan
`python -m http.server 8000`, lalu buka http://localhost:8000. Klik dua kali index.html juga bisa.

## Struktur
- index.html, style.css, script.js: halaman utama
- vendor/: GSAP, ScrollTrigger, Lenis (lokal)
- assets/images/, images/: avatar, ikon, gambar project
- projects/web-ucapan.html dan projects/media/: Web Ucapan (foto dan audio)

## Library
GSAP, ScrollTrigger, Lenis. Google Fonts butuh internet (ada font cadangan).

## Fitur
Intro sekali per sesi, animasi scroll, dialog detail project, form kontak (membuka aplikasi email), GitHub Activity, terminal.

## GitHub Activity
Profil, repo, dan event dari api.github.com tanpa token (batas 60 permintaan/jam per IP). Grafik dari github-contributions-api.jogruber.de; jika gagal, dipakai event publik terbaru. Cache 30 menit hanya untuk data lengkap. Jika gagal: data tersimpan atau pesan error dan tombol "Coba lagi", tidak pernah angka 0 palsu.

## Interactive Terminal
Simulasi, bukan shell. Perintah: help, about, skills, projects, experience, contact, github, clear. Tab melengkapi, panah atas/bawah riwayat, Enter menjalankan, Esc mengosongkan. Tanpa eval/Function.

## Catatan
- Repo per project: tambahkan `repo: "https://github.com/Ardiafst/nama-repo"` pada projectData di script.js.
- Setelah online, ubah og:image dan twitter:image menjadi URL lengkap.
- Deploy: unggah seluruh folder ke Netlify, Vercel, atau GitHub Pages.
