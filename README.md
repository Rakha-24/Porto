# Portofolio Rakha Labib Sanjaya

Situs portofolio statis dengan Astro, React, dan Tailwind. Visual utama berupa
topologi server 3D (React Three Fiber). Lapisan 3D juga dipakai di seluruh
halaman: kartu tautan melayang, media proyek yang miring mengikuti kursor,
tumpukan layer server, sabuk peralatan, dan kartu kontak. Satu tombol 2D di
header mematikan semua kedalaman itu dan menggantinya dengan tampilan datar
yang setara.

## Menjalankan

```bash
npm install
npm run dev
```

Astro berjalan di `http://localhost:4321`. Untuk build produksi:

```bash
npm run build
npm run preview
```

`npm run deploy` membangun ulang lalu menyinkronkan `dist/` ke server produksi.

## Pemeriksaan

```bash
npm run check     # TypeScript dan diagnostik Astro
npm run qa        # klik-through Playwright, tema, 2D/3D, mobile, konsol
npm run qa:a11y   # axe-core, WCAG 2.0/2.1 AA, terang dan gelap
```

Skrip QA membutuhkan dev server yang sedang berjalan di port 4321.

## Struktur

- `src/pages/index.astro`: rute bahasa Indonesia.
- `src/pages/en/index.astro`: rute bahasa Inggris di `/en/`.
- `src/components/HomeSections.astro`: seluruh bagian halaman dan interaksi kecil,
  dipakai kedua bahasa.
- `src/i18n/content.ts`: seluruh salinan teks Indonesia dan Inggris.
- `src/layouts/Base.astro`: tema awal tanpa flash, meta, JSON-LD, reveal.
- `src/components/Header.astro`: navigasi, menu seluler, tombol bahasa, siklus
  tema, dan tombol visual 2D/3D global.
- `src/components/CommandPalette.astro`: pencarian bagian, tema, 2D/3D, tautan.
- `src/components/visuals/HeroVisual.tsx`: pemilih 2D/3D, fallback WebGL,
  pemuatan malas, dan jeda saat keluar layar.
- `src/components/visuals/visual-mode.ts`: penyimpanan mode visual global yang
  dipakai header, hero, dan command palette.
- `src/components/visuals/StackCanvas.tsx`: adegan 3D.
- `src/components/visuals/Topology2D.tsx`: diagram SVG alternatif.
- `src/styles/global.css`: token warna, tipografi, kedalaman 3D, dan seluruh
  tata letak.

## Bahasa

- Bahasa Indonesia berada di `/`, bahasa Inggris di `/en/`. Keduanya dirender
  statis dari `src/i18n/content.ts`, jadi tidak ada pergantian teks di klien.
- Tombol `EN` / `ID` di header berpindah rute dan mempertahankan bagian yang
  sedang dibaca lewat hash.
- Setiap halaman punya `lang`, `canonical`, `hreflang` (`id`, `en`,
  `x-default`), dan `og:locale` sendiri.


## Tema dan mode visual

- `data-theme-mode` menyimpan pilihan `auto`, `light`, atau `dark` di
  `localStorage` dengan kunci `theme-mode`. Mode `auto` mengikuti
  `prefers-color-scheme`.
- Tombol tema memulai dari `auto`, lalu berganti ke tema yang berlawanan dengan
  tampilan saat ini agar setiap klik terlihat.
- Mode visual disimpan di `localStorage` dengan kunci `visual-mode` dan
  tercermin di `data-visual-mode` pada elemen `html`. Peramban tanpa WebGL dan
  `prefers-reduced-motion` memakai 2D lebih dulu; perangkat kecil tetap memakai
  3D selama WebGL tersedia.
- Tombol visual di header mengubah seluruh halaman. Mode 2D juga mematikan
  kemiringan kartu, orbit, dan tumpukan layer, bukan hanya canvas hero.

## Sitemap dan robots

- `@astrojs/sitemap` membuat `sitemap-index.xml` dan `sitemap-0.xml` saat build,
  berisi rute `/` dan `/en/`.
- `public/robots.txt` mengizinkan semua perayap dan menunjuk ke
  `https://rakha24ls.my.id/sitemap-index.xml`.

## Gambar pratinjau

- `public/og.png` adalah kartu 1200x630 untuk `og:image` dan `twitter:image` versi
  Indonesia. Versi Inggris ada di `public/og-en.png` dan dipakai otomatis di
  `/en/`.
- Ubah teks atau tata letaknya di `scripts/og.mjs`, lalu jalankan `npm run og`
  untuk merender ulang keduanya. Skrip memakai font situs dan foto yang sama.
- Domain kanonis diatur lewat `site` di `astro.config.mjs`. Nilai itu dipakai
  untuk `canonical`, `og:url`, dan URL absolut `og:image`.

## Kursor

- Perangkat dengan pointer presisi dan tanpa `prefers-reduced-motion` memakai
  kursor kustom: titik aksen yang menempel langsung pada pointer, cincin bidik
  yang menyusul dengan jeda pendek, dan label mono pada kontrol tertentu.
- Label muncul di tangkapan layar proyek (`Perbesar`), kartu tautan hero
  (`Buka` atau `Lihat`), dan tombol salin email (`Salin`).
- Cincin memakai dua lapis garis, tinta di dalam dan kertas di luar, supaya
  tetap terbaca di kertas, bagian gelap, tombol aksen, dan gambar. Bagian
  gelap mendeteksi permukaan lewat `data-cursor-surface` untuk membalik warna
  garis, titik, dan label.
- Saat dialog pratinjau atau pencarian terbuka, kursor kustom disembunyikan
  dan kursor bawaan dikembalikan. Layar sentuh, perangkat tanpa hover, dan
  `prefers-reduced-motion` selalu memakai kursor bawaan.

## Interaksi

- Tombol, tautan aksi, dan tombol ikon sedikit bergeser ke arah pointer
  (efek magnet) lewat kelas `is-magnetic`.
- Navigasi header menandai bagian yang sedang dibaca dengan `aria-current`
  dan garis aksen, diperbarui saat halaman digulir.
- Gambar proyek bergeser di dalam bingkai saat kartu dimiringkan, memberi
  lapisan kedalaman tambahan.
- Tangkapan layar proyek bisa dibuka sebagai pratinjau besar di dialog. Tombol
  sebelumnya dan berikutnya, tombol panah kiri dan kanan, serta `Esc` bekerja
  tanpa meninggalkan halaman. Tautan ke proyek tetap ada di dalam dialog.
- Baris rak server bisa dipilih dengan klik atau tombol panah atas dan bawah.
  Pilihan yang aktif ikut memutar pasangan kubus di atas rak.
