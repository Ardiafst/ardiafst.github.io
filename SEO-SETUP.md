# SEO deployment checklist

## Sudah disiapkan
- Title, description, Open Graph, dan Twitter Card tetap tersedia.
- Structured data Person tersedia untuk menjelaskan pemilik portfolio.
- Robots directive mendukung indexing dan large image previews.
- `robots.txt` mengizinkan crawler mengakses halaman publik.
- Structured data Person (JSON-LD) dipertahankan.
- `sitemap.template.xml` disediakan sebagai template, bukan sitemap produksi.

## Wajib dilakukan setelah domain final tersedia
1. Salin `sitemap.template.xml` menjadi `sitemap.xml`.
2. Ganti `https://DOMAIN-ANDA/` dengan URL homepage HTTPS yang sebenarnya.
3. Tambahkan `<link rel="canonical" href="https://DOMAIN-ANDA/">` di `<head>` `index.html`.
4. Ubah `og:image` dan `twitter:image` menjadi URL absolut: `https://DOMAIN-ANDA/assets/images/og-image.png`.
5. Tambahkan `Sitemap: https://DOMAIN-ANDA/sitemap.xml` ke `robots.txt`.
6. Daftarkan domain di Google Search Console dan kirim sitemap.

Jangan deploy `sitemap.template.xml` sebagai `sitemap.xml` sebelum placeholder domain diganti. URL produksi tidak ditebak agar canonical dan sitemap tidak menunjuk ke alamat yang salah.
