# Aki dalam Aksi — Media Pembelajaran Interaktif Baterai Kendaraan Ringan

Animasi interaktif berbasis web tentang baterai (aki) lead-acid 12V pada kendaraan ringan. Seluruh antarmuka, materi, dan narasi menggunakan **Bahasa Indonesia**.

Tersedia dalam dua mode:
- **2D (`index.html`)** — 5 modul pembelajaran bertahap di atas foto komponen dan alat asli, alat ukur virtual, panduan praktikum otomatis, glosarium, kuis latihan/ujian, dan laporan hasil belajar.
- **3D (`3d.html`)** — model baterai 3D yang bisa diputar/di-zoom, dengan potongan kasing, animasi arus, gelembung saat pengisian, label aki dari foto asli & handle, grafik tegangan/SOC realtime, checklist belajar terpandu (guided), serta inspeksi komponen.

Tombol **Mode 3D** di pojok kanan atas `index.html` langsung menuju versi 3D, dan tombol **Mode 2D** pada halaman 3D kembali ke versi 2D.

## Fitur utama

### 1. Narasi suara Bahasa Indonesia (Web Speech API)
- Tombol **Narasi: ON/OFF** (shortcut `N`), tombol **Ulangi** (shortcut `R`), dan pilihan kecepatan (`0,85×`, `1×`, `1,15×`, tersimpan otomatis).
- **Indikator status voice `id-ID`** di grup kontrol narasi (Mode 2D dan Mode 3D): `Voice id-ID ✓` bila voice Bahasa Indonesia terpasang (tooltip menampilkan nama voice), atau `Voice id-ID: default` bila belum tersedia disertai tooltip penjelas bahwa browser memakai voice default dan subtitle tetap tampil. Indikator ikut diperbarui saat daftar voice browser berubah (`voiceschanged`).
- **Subtitle/teks narasi realtime** yang tampil selama narasi berlangsung sehingga tetap dapat diikuti secara visual (termasuk saat voice `id-ID` belum tersedia di perangkat).
- Tombol **Mulai dengan Suara** pada layar pembuka 2D untuk langsung belajar dengan narasi aktif (default narasi OFF sampai diaktifkan).
- Narasi otomatis saat berpindah modul, klik hotspot/komponen 2D maupun objek 3D, ganti mode kunci kontak (OFF/ACC/START/RUN), pilih skenario diagnosis, langkah guided 3D, kondisi korosi/elektrolit, load test, uji arus bocor, dan hasil kuis/ujian.
- Tombol **Bacakan soal** pada setiap soal kuis dan **Bacakan Istilah** pada setiap kartu glosarium.

### 2. Panduan Praktikum Terpandu (20 Tugas Otomatis)
- Tombol **Panduan** di bar atas (shortcut `P`, badge menampilkan progres mis. `12/20`).
- Drawer berisi **20 tugas praktikum** terbagi per modul (M1: 3, M2: 2, M3: 4, M4: 6, M5: 5) dengan progress bar.
- Tugas **tercentang otomatis** berdasarkan aktivitas nyata siswa pada modul (klik hotspot, menjalankan simulasi discharge/charge, mencoba posisi kunci & slider SOC, memakai multimeter/hydrometer/load test/uji arus bocor, menyelesaikan ≥2 studi kasus, menyusun urutan K3 benar, mengamati simulasi risiko K3, menyelesaikan kuis latihan & mengumpulkan ujian, serta mengisi identitas).
- Centang tugas bersifat **monotonik** selama sesi checklist berjalan (tidak hilang ketika modul di-reset agar progres belajar tidak rusak); hanya tombol **Reset checklist** yang mengosongkannya.
- **Reset checklist** menghapus daftar centang dan seluruh catatan aktivitas sesi checklist (tracker) sehingga tidak ada tugas lama yang tercentang lagi sendiri saat siswa melakukan aksi berikutnya. Nilai rapor siswa (skor kuis latihan, nilai ujian terakhir/terbaik, identitas, dan skor kasus terbaik) **tidak dihapus** oleh tombol ini. Untuk tugas studi kasus, gunakan tombol **Ulangi Kasus** bila kasus sebelumnya masih berstatus *Kasus Tuntas* dan siswa ingin mengerjakannya kembali dari awal.
- Drawer Panduan dan modal Glosarium bersifat saling eksklusif (hanya satu yang terbuka pada satu waktu), mengembalikan fokus keyboard ke tombol pembukanya saat ditutup (`Esc`/tombol tutup), serta membatahi fokus `Tab`/`Shift+Tab` agar melingkar di dalam dialog aktif (`aria-modal="true"`, termasuk layar pembuka).
- Setiap tugas memiliki tombol **Buka Aktivitas** / **Lihat Aktivitas** yang otomatis menutup drawer, berpindah ke modul terkait, menggulir ke alat terkait, dan menyorotnya (*highlight* berkedip).
- Progres tugas tersimpan otomatis di `localStorage` (`bateraiGuideDone`) dan dihitung pada ringkasan serta laporan cetak.
- **Independensi checklist 2D vs langkah 3D**: 20 tugas di drawer Panduan khusus Mode 2D dan 5 langkah *Guided* di Mode 3D adalah dua daftar yang terpisah, tidak saling mencentang dan tidak berbagi penyimpanan. **Reset checklist** di Mode 2D hanya mengosongkan progres 20 tugas tersebut dan tidak mengubah langkah yang sudah ditandai di Mode 3D.

### 3. Glosarium Istilah Teknis (28 Istilah)
- Tombol **Glosarium** di bar atas (shortcut `L`).
- **28 istilah** dalam 5 kategori: *Pengukuran & Diagnosis*, *Konstruksi & Tipe*, *Reaksi Kimia*, *Kelistrikan Mobil*, dan *K3 & Perawatan*.
- Dilengkapi **kotak pencarian cepat** (mendukung beberapa kata kunci sekaligus, mencari judul, singkatan, dan isi penjelasan), **filter kategori**, indikator jumlah hasil, acuan nilai teknis pada tiap istilah, dan tombol **Bacakan Istilah** (memaksa narasi/subtitle tampil walau toggle narasi sedang OFF).

### 4. Alat Uji Bengkel Lengkap di Modul 4
Selain 4 skenario visual kondisi aki (normal, aki lemah, korosi terminal, elektrolit kurang):
- **Multimeter digital interaktif**: pilih kondisi aki (normal/lemah/korosi), posisi kunci (OFF/START/RUN), dan posisi probe (benar, terbalik → tampil tegangan minus, atau probe lepas → tampil `OL`). Memperagakan efek korosi yang terlihat normal saat OFF tetapi *drop* drastis saat START, dan pengaruh alternator saat RUN.
- **Hydrometer (berat jenis elektrolit)**: pilihan kondisi penuh (1,265), 50% (1,195), lemah (1,125), dan cairan kurang (SG tinggi 1,290 yang menipu karena air menguap + level cairan di bawah batas + pelat terekspos), dengan pelampung dan penunjuk skala bergerak. Jika memilih **Aki MF**, pengukuran ditolak dengan penjelasan sel *sealed*.
- **Load Test / Uji Beban (300 A, 10 detik simulasi ±4 detik nyata)**:
  - 3 kondisi internal aki: **Aki Baik** (12,66 V → minimum **10,26 V**, LULUS), **Aki Lemah / Sulfatasi** (12,36 V → menembus 9,6 V dan berakhir **8,21 V**, Tidak Lulus), dan **Rusak Berat** (11,85 V → anjlok ke **6,15 V**, Gagal Berat).
  - Kurva tegangan digambar realtime, garis batas putus-putus **9,6 V**, tegangan berubah merah saat di bawah batas, label tegangan minimum, tombol **Ulangi**, **Reset**, dan **Bacakan Hasil**.
- **Uji Arus Bocor (Parasitic Drain)**:
  - 4 kondisi konsumsi: Standby normal (**28 mA**, hijau), lampu kabin menyala (**420 mA**, merah), head unit tak tidur (**95 mA**, amber), dan relay macet (**680 mA**, merah).
  - Posisi kunci **OFF / ON** (saat ON tampil arus beban dalam satuan Ampere, mis. `1.45 A`, dengan peringatan bahwa prosedur uji dilakukan saat OFF). Arus mengalir beranimasi pada jalur seri multimeter dan sekring 10A. Tugas panduan *Amati arus bocor pada 3 kondisi konsumsi arus* hanya menghitung klik pilihan konsumsi saat prosedur benar (kunci **OFF** dan sekring multimeter **belum putus**).
  - Tombol edukatif **"Salah Prosedur: Tekan START!"**: mendemonstrasikan akibat tombol START ditekan saat multimeter masih terpasang seri — sekring 10A putus dengan percikan, aliran arus pada alat terhenti, dan layar menunjukkan `0.00 mA` merah (penjelasan bahwa nol di sini karena alat terputus, bukan mobil bebas arus bocor).
  - Tombol **Ganti Sekring & Lepas Alat** untuk memulihkan sekring, menyambung kembali kabel negatif secara langsung, dan mengembalikan kunci ke OFF.
- **Studi kasus diagnosis bengkel (4 kasus)**: kasus aki lemah, korosi/klem longgar dengan tegangan kutub normal, alternator tidak mengisi, dan overcharge (15,8 V, aki kembung/air cepat habis). Dilengkapi data tabel, pembahasan, tindakan servis, serta penghitungan kasus tuntas (`bateraiCaseSolved`) dan skor terbaik (`bateraiCaseBest`) yang keduanya tersimpan agar rapor & predikat konsisten setelah halaman dimuat ulang. Tombol **Ulangi Kasus** mengosongkan jawaban dan status tuntas keempat kasus (termasuk penyimpanannya) agar bisa dikerjakan ulang tanpa menghapus skor terbaik.

### 5. Mode Kuis: Latihan vs Ujian
- **Bank 12 soal** pilihan ganda dengan pilihan jumlah soal (`5` / `8` / `12`), opsi **acak soal & pilihan jawaban**, serta tombol **Acak Soal Baru**.
- **Mode Latihan (default)**: tombol **Periksa Jawaban** menampilkan skor (`Skor: X/N`), benar/salah per opsi, pembahasan tiap soal, mengisi **Skor Kuis Latihan Terakhir**, dan menyelesaikan tugas panduan kuis latihan.
- **Mode Ujian**: tombol berubah menjadi **Kumpulkan Jawaban**, pilihan **waktu pengerjaan** muncul (`5 menit` / `10 menit` / `Tanpa batas waktu`) beserta **badge timer mundur** (berkedip merah saat ≤60 detik).
  - Jawaban **boleh diubah** sebelum dikumpulkan dan skor **tidak ditampilkan** sebelum dikumpulkan (`Belum dikumpulkan`).
  - Saat **Kumpulkan Jawaban** ditekan (atau **waktu habis → dikumpulkan otomatis** dengan pesan khusus), nilai dihitung dalam **skala 0–100**, radio dikunci, pembahasan ditampilkan, serta **nilai terakhir & nilai terbaik** disimpan di `localStorage` (`bateraiExamLast`, `bateraiExamBest`).
  - Selama ujian belum dikumpulkan, pilihan **jumlah soal**, **acak soal & pilihan**, **Acak Soal Baru**, dan **waktu pengerjaan** dikunci (mencegah jawaban atau timer ter-reset tanpa sengaja); kontrol aktif kembali setelah ujian dikumpulkan atau dipindah ke mode Latihan.
  - Timer tetap berjalan meskipun siswa berpindah modul selama ujian belum dikumpulkan, dan berhenti saat ujian dikumpulkan, diulang, atau kembali ke mode Latihan.
- Ringkasan Modul 5 menampilkan **Skor Kuis Latihan Terakhir**, **Nilai Ujian (Skala 100)** (beserta nilai terbaik), **Tugas Praktikum (Panduan)**, studi kasus, praktik K3, dan predikat capaian.

### 6. K3 & Laporan Hasil Belajar
- Modul 5 memuat latihan urutan lepas/pasang terminal (susunan tersimpan di `bateraiOrderState` sehingga rapor & predikat tidak berubah setelah dimuat ulang) + **simulasi risiko K3 interaktif** (lepas (+) dulu saat kunci ON, kunci pas menjembatani (+) & (-), api dekat gas H₂, dibanding prosedur aman).
- Identitas siswa (nama, kelas, nomor absen) tersimpan otomatis.
- **Laporan Hasil Belajar Cetak / Simpan PDF** (A4 via `window.print()`): identitas siswa + rekap modul yang dikunjungi + skor kuis latihan + **nilai ujian skala 100** + **progres 20 tugas praktikum** + nilai kuis/ujian terakhir beserta rincian jawaban (label *Ujian*/*Latihan* mengikuti mode saat jawaban dikerjakan, tersimpan di `bateraiQuizDetails`/`bateraiQuizDetailsMode` dan dibersihkan saat soal diubah atau diulang) + studi kasus + praktik K3 + predikat capaian + saran tindak lanjut + kolom tanda tangan guru dan siswa.

### Ringkasan Shortcut Keyboard (Mode 2D)
| Tombol | Fungsi |
| --- | --- |
| `N` | Aktif/nonaktifkan narasi suara |
| `R` | Ulangi narasi terakhir |
| `P` | Buka/tutup Panduan Praktikum |
| `L` | Buka/tutup Glosarium |
| `Esc` | Tutup Panduan, Glosarium, layar pembuka, atau sidebar |

Shortcut tidak aktif saat fokus sedang berada di kolom input, dropdown (`select`), atau area teks.

## Foto komponen dan alat
Semua komponen dan alat memakai gambar di `assets/foto/` yang dibuat dengan AI (ChatGPT); keterangannya ada di `assets/KREDIT.md`. Jika diganti dengan foto asli, perbarui catatan tersebut dan keterangan di layar pembuka, Mode 3D, serta laporan cetak.

- Posisi hotspot ada di `foto.js`, titik terminal dan lubang meter di `rig.js`, posisi layar alat di `styles.css`. Bila sebuah foto diganti, sesuaikan posisinya.
- Label aki, motor starter, dan alternator Mode 3D tersimpan di `3d-tekstur.js` (base64). Label aki bisa diganti lewat `buat-tekstur.html`. Starter dan alternator berupa potongan foto yang selalu menghadap kamera; titik sambung kabelnya diatur di `3d.js` (`attachWire`).

Jangan membelah aki sendiri untuk foto potongan (bahaya asam sulfat dan timbal), dan jangan memperagakan korsleting atau api sungguhan.

## Cara menjalankan
Buka `index.html` langsung di browser (cukup klik dua kali — tidak membutuhkan server atau instalasi, bisa lewat `file://`), atau jalankan server statis lokal:

```powershell
py -m http.server 8000
```

lalu buka `http://localhost:8000`.

## Struktur file
- `index.html` — struktur 5 modul, panggung foto dengan lapisan overlay, alat uji bengkel, drawer panduan, modal glosarium, kuis & laporan
- `styles.css` — gaya visual, animasi, tata letak responsif, dan tata letak cetak A4
- `app.js` — data materi, interaksi, simulasi (multimeter, hydrometer, load test, arus bocor), panduan 20 tugas, glosarium 28 istilah, kuis latihan/ujian bertimer, penyimpanan progres & cetak laporan, integrasi narasi
- `narration.js` — modul narasi suara bersama (`window.BateraiNarasi`) berbasis Web Speech API `id-ID`
- `3d.html`, `3d.css`, `3d.js` — pemandangan 3D interaktif (Three.js) dengan narasi suara
- `foto.js` — pemuat foto, kotak "Foto belum ada", hotspot, dan tombol Perbesar
- `rig.js` — probe yang bisa diseret serta kabel di atas foto
- `assets/foto/`, `assets/KREDIT.md` — foto dan catatan sumbernya
- `3d-tekstur.js`, `buat-tekstur.html` — foto label aki (base64) untuk Mode 3D
- `lib/` — pustaka Three.js lokal (`three.min.js`, `OrbitControls.js`, `RoundedBoxGeometry.js`), sehingga tetap berfungsi tanpa internet

## Modul
1. **Peran Baterai** — foto ruang mesin + klik komponen + animasi alur arus discharge/charge
2. **Konstruksi Aki** — foto potongan aki 12V dengan hotspot (terminal, sel, pelat, elektrolit, ventilasi, kasing) dan tombol komponen; separator tidak terlihat pada foto potongan sehingga ditampilkan lewat foto close-up + **perbandingan interaktif Aki Basah, MF, dan AGM/EFB** (foto tampak depan/atas, poin perawatan, tabel perbandingan dengan sorotan kolom)
3. **Simulasi Kerja** — saklar kunci kontak (OFF/ACC/START/RUN), slider SOC, voltmeter, animasi discharge/charge
4. **Pemeriksaan & Diagnosis** — skenario foto kondisi aki, multimeter digital, hydrometer, **load test 300 A**, **uji arus bocor parasitik beserta simulasi bahaya salah prosedur START**, dan 4 studi kasus bengkel
5. **K3, Kuis & Laporan** (empat tab: Urutan & APD, Simulasi K3, Kuis, Laporan) — latihan urutan terminal, simulasi risiko K3, kuis **Mode Latihan / Mode Ujian** (nilai 0–100 & timer), identitas siswa & **Cetak / Simpan PDF**

## Catatan teknis
- **100% offline mandiri**: tanpa dependensi atau pemuatan eksternal (murni HTML/CSS/JS/SVG + Three.js lokal untuk mode 3D); tipografi memakai font sistem lokal (`system-ui` / `Segoe UI` / `Roboto` / `Arial`), tanpa tautan Google Fonts.
- Narasi suara menggunakan **Web Speech API** (`speechSynthesis`) tanpa file audio, sehingga tetap bisa berjalan offline.
  - Agar terdengar suara **Bahasa Indonesia**, pastikan perangkat memiliki voice Bahasa Indonesia (Windows: *Settings → Time & Language → Speech → Add voices → Indonesian*; browser Edge/Chrome umumnya menyediakan voice `id-ID`). Jika voice Indonesia belum terpasang, browser akan memakai voice default dan subtitle tetap ditampilkan.
  - Browser modern mewajibkan interaksi pengguna sebelum suara berbunyi — klik **Mulai dengan Suara** atau tombol **Narasi** untuk mengaktifkannya.
  - Pada browser tanpa dukungan Web Speech API, kontrol narasi otomatis dinonaktifkan dengan pesan tooltip yang jelas.
- Progres belajar disimpan di penyimpanan lokal browser (`localStorage` untuk progres, skor, ujian, rincian jawaban evaluasi, kasus tuntas/terbaik, urutan K3, tugas panduan, dan identitas; `sessionStorage` untuk status layar pembuka). Membuka file melalui `file://` dan melalui `http://localhost` memiliki ruang penyimpanan masing-masing.
- Tegangan dan arus yang ditampilkan adalah nilai acuan pembelajaran untuk aki 12V dan tidak untuk pengukuran presisi servis.
