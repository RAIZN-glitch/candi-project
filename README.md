# Ensiklopedia Candi Muaro Jambi (situs statis)

Situs HTML biasa: tanpa Node, tanpa build. Buka `index.html`, atau Go Live di VS Code, atau taruh di GitHub Pages.

## Jalankan lokal
- VS Code: klik kanan `index.html` > **Open with Live Server** (atau tombol **Go Live** di bawah).
- Boleh juga klik dua kali `index.html`; semua link relatif, jadi tetap jalan dari `file://`.

## Taruh di GitHub (GitHub Pages)
1. Buat repo baru, lalu push **isi folder `site/`** ini sebagai root repo (`index.html` harus ada di paling atas repo).
2. Di GitHub: **Settings > Pages > Build and deployment > Deploy from a branch**, pilih branch `main` dan folder `/ (root)`.
3. Tunggu satu-dua menit. Alamatnya `https://<username>.github.io/<nama-repo>/`.

Kalau repo-nya berisi proyek lain juga (folder `site/` ikut di dalamnya), GitHub Pages hanya bisa memilih `/ (root)` atau `/docs`. Ganti nama folder `site` jadi `docs`, lalu pilih `/docs`.

Link memakai path relatif dan selalu menyebut `index.html`, jadi tidak bergantung pada nama repo atau subfolder.

## Struktur
```
index.html            beranda
kompleks/index.html   seluruh kompleks
berita/index.html
repositori/index.html
candi/<nama>/index.html   9 halaman candi
css/site.css          gaya (font Geist ada di css/fonts)
js/theme.js           tema terang/gelap (dimuat di <head>)
js/site.js            menu, animasi scroll, pencarian repositori
img/                  foto WebP (480/960/1280 px)
```

## Mengubah isi
Edit file `.html` langsung. Navbar dan footer sama di semua 13 halaman, jadi kalau mau ganti, pakai **Find and Replace in Files** di VS Code (`Ctrl+Shift+H`). Kalau nanti capek menyalin-nempel, pindah ke generator situs statis seperti Eleventy; HTML-nya tinggal dipecah jadi layout dan partial.

Foto baru: simpan sebagai WebP ke `img/`, lalu tulis `<img>` dengan `srcset` mengikuti contoh di `candi/candi-tinggi/index.html`.
