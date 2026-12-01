# Catatan Anggota Gelap Asisten · Kuliah

Situs statis berisi catatan lecture: materi slide (ditandai seberapa jauh dibahas di rekaman), tambahan dosen, dan hal yang perlu dicek. Teks ditulis ulang dari slide dan transkrip otomatis.

Bukan materi resmi.

## Struktur

- `data/lecture13.js`: isi Lecture 13. Koreksi isi di sini.
- `osce.html`: halaman catatan OSCE (masih kosong).
- Pengalih Kuliah / Anatomi / OSCE ada di `.brand` pada tiap halaman; Anatomi berasal dari repo `tentamen`.
- `app.js`: logika halaman (pilih lecture, pencarian, filter, centang).
- Link langsung: `?lecture=13`.

## Menambah lecture

1. Salin `data/lecture13.js` menjadi `data/lectureN.js`, ganti `id` dan isinya.
2. Tambahkan `<script src="data/lectureN.js"></script>` di `index.html` sebelum `app.js`.

## Publikasi

GitHub Pages lewat `.github/workflows/pages.yml`. Di Settings → Pages, pilih Source: **GitHub Actions**.
