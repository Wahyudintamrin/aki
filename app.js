/**
 * Aki dalam Aksi - Interactive Learning Media
 * Baterai Kendaraan Ringan
 */

(() => {
  'use strict';

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------
  const state = {
    currentModule: 1,
    totalModules: 5,
    visited: new Set([1]),
    m1Selected: 'battery',
    m2Selected: 'case',
    m3Key: 'OFF',
    m3Soc: 80,
    m4Scenario: 'normal',
    m2BatteryType: 'wet',
    mmCond: 'normal',
    mmLoad: 'OFF',
    mmProbe: 'correct',
    hydroType: 'wet',
    hydroCond: 'full',
    caseIndex: 0,
    caseAnswers: {},
    caseChecked: {},
    caseSolved: new Set(),
    caseBest: 0,
    k3Sim: 'safe',
    quizCount: 5,
    quizShuffle: false,
    activeQuiz: [],
    lastQuizScore: null,
    lastQuizTotal: 0,
    quizDetails: [],
    quizDetailsMode: null,
    student: { name: '', kelas: '', no: '' },
    mmLastNarr: '',
    hydroLastNarr: '',
    quizAnswers: {},
    quizChecked: false,
    orderRemove: [],
    orderInstall: [],
    // Paket lanjutan: panduan praktikum, glosarium, load test, arus bocor, mode ujian
    guideTrack: {
      m1parts: new Set(),
      m2parts: new Set(),
      m2types: new Set(),
      m3keys: new Set(),
      mmload: new Set(),
      hydrotype: new Set(),
      pdcond: new Set(),
      k3sim: new Set(),
      caseSolvedNow: new Set(),
    },
    guideFlags: {},
    guideDone: new Set(),
    glossaryCat: 'all',
    glossaryQuery: '',
    ltCond: 'good',
    ltRunning: false,
    ltLastResult: null,
    ltLastNarr: 'Belum ada pengujian beban yang dijalankan. Pilih kondisi internal aki lalu tekan tombol Mulai Load Test untuk membebani aki dengan arus 300 ampere selama 10 detik.',
    pdCond: 'normal',
    pdKey: 'OFF',
    pdBlown: false,
    pdLastNarr: '',
    pdLastShort: '28 mA (normal)',
    quizMode: 'practice',
    quizTimeLimit: 300,
    quizRemaining: 300,
    lastExamScore: null,
    bestExamScore: null,
  };

  // --------------------------------------------------
  // DATA
  // --------------------------------------------------
  const moduleTitles = {
    1: 'Peran Baterai dalam Kendaraan Ringan',
    2: 'Konstruksi Baterai Lead-Acid 12V',
    3: 'Simulasi Discharge dan Charge',
    4: 'Pemeriksaan & Diagnosis Baterai',
    5: 'K3 & Kuis Evaluasi',
  };
  const moduleLabels = {
    1: 'Modul 1: Peran Baterai',
    2: 'Modul 2: Konstruksi Aki',
    3: 'Modul 3: Simulasi Kerja',
    4: 'Modul 4: Pemeriksaan',
    5: 'Modul 5: K3 & Kuis',
  };

  const m1Parts = {
    battery: {
      title: 'Baterai (Aki)',
      tag: 'Komponen Utama',
      text: 'Baterai adalah sumber energi listrik awal pada kendaraan. Saat mesin mati, aki menyuplai listrik untuk menyalakan starter, sistem pengapian, lampu, dan aksesori. Aki kendaraan ringan umumnya bertegangan <strong>12 Volt</strong>.',
      points: [
        'Menyuplai arus besar ke motor starter saat mesin dihidupkan.',
        'Menyuplai listrik ke beban saat mesin mati/putaran rendah.',
        'Menstabilkan tegangan sistem kelistrikan kendaraan.'
      ],
      note: '<strong>Ingat:</strong> Saat mesin sudah hidup, alternator mengambil alih suplai listrik dan mengisi kembali aki.'
    },
    starter: {
      title: 'Motor Starter',
      tag: 'Beban Utama Saat Start',
      text: 'Motor starter mengubah energi listrik dari aki menjadi energi mekanik untuk memutar poros engkol (cranking) saat mesin akan dihidupkan. Starter membutuhkan arus yang sangat besar dalam waktu singkat.',
      points: [
        'Mengambil arus besar dari aki pada posisi kunci START.',
        'Memutar flywheel/ring gear untuk menghidupkan mesin.',
        'Jika aki lemah, starter berputar lambat atau hanya berbunyi "klik".'
      ],
      note: '<strong>Gejala aki lemah:</strong> starter tersendat, lampu meredup saat distarter, atau mesin sulit hidup.'
    },
    alternator: {
      title: 'Alternator',
      tag: 'Sistem Pengisian',
      text: 'Alternator menghasilkan listrik saat mesin hidup. Energi listrik ini dipakai untuk kebutuhan kelistrikan kendaraan sekaligus <strong>mengisi kembali aki</strong> (charging).',
      points: [
        'Bekerja saat mesin berputar (diputar oleh sabuk).',
        'Mengisi aki dan menyuplai beban listrik kendaraan.',
        'Tegangan pengisian umum sekitar 13,8 - 14,4 V (tergantung sistem).'
      ],
      note: '<strong>Catatan:</strong> Jika alternator bermasalah, aki akan cepat habis karena tidak mendapat pengisian.'
    },
    lamp: {
      title: 'Lampu & Beban Listrik',
      tag: 'Konsumen Energi',
      text: 'Lampu, klakson, ECU, audio, dan aksesori lain adalah beban listrik. Saat mesin mati, beban ini mengambil energi dari aki. Saat mesin hidup, beban disuplai terutama oleh alternator.',
      points: [
        'Contoh beban: lampu kepala, wiper, ECU, fuel pump, audio.',
        'Penggunaan beban saat mesin mati akan menguras aki.',
        'Aki juga membantu menstabilkan tegangan saat beban berubah-ubah.'
      ],
      note: '<strong>Kebiasaan baik:</strong> Matikan lampu/aksesori saat mesin mati untuk mencegah aki soak.'
    }
  };

  const m2Parts = {
    case: {
      title: 'Kasing Baterai',
      tag: 'Konstruksi',
      text: 'Kasing (kotak baterai) berfungsi sebagai wadah semua komponen internal dan elektrolit. Biasanya terbuat dari plastik tahan asam (PP) yang kuat, ringan, dan tidak menghantarkan listrik.',
      points: [
        'Melindungi pelat dan elektrolit dari benturan/kebocoran.',
        'Menahan sifat korosif asam sulfat.',
        'Memiliki sekat untuk membentuk ruang sel.'
      ],
      note: '<strong>Catatan servis:</strong> Periksa kasing dari retak atau bocor. Kebocoran elektrolit berbahaya dan dapat merusak komponen sekitar.'
    },
    terminal: {
      title: 'Terminal (+) dan (-)',
      tag: 'Konstruksi',
      text: 'Terminal adalah titik koneksi listrik antara baterai dengan kabel kendaraan. Terminal positif (+) dan negatif (-) memiliki ukuran/penanda berbeda untuk mencegah salah pasang. Pada foto, terminal (+) di kiri bertutup merah dan terminal (−) di kanan berupa logam abu-abu tanpa tutup. Warna tutup terminal (+) umumnya merah, sedangkan terminal (-) hitam atau biru; selalu periksa tanda + dan − pada kasing.',
      points: [
        'Terminal (+) terhubung ke rangkaian positif/starter/kelistrikan.',
        'Terminal (-) terhubung ke massa/body (ground) kendaraan.',
        'Harus bersih, kencang, dan bebas korosi agar arus lancar.'
      ],
      note: '<strong>K3:</strong> Saat melepas aki, lepas terminal negatif (-) dulu. Saat memasang, pasang positif (+) dulu.'
    },
    vent: {
      title: 'Tutup & Ventilasi Sel',
      tag: 'Konstruksi',
      text: 'Tutup sel menutup ruang baterai dan memiliki ventilasi untuk mengeluarkan gas hasil reaksi (terutama saat pengisian). Pada aki basah, tutup ini juga bisa dibuka untuk pemeriksaan/penambahan air aki. Pada foto terlihat enam tutup, satu untuk setiap sel.',
      points: [
        'Mengalirkan gas hidrogen/oksigen keluar dari baterai dengan aman.',
        'Pada aki basah: akses pemeriksaan level elektrolit.',
        'Pada aki MF: ventilasi tetap ada tetapi tidak untuk isi ulang cairan.'
      ],
      note: '<strong>Perhatian:</strong> Gas hidrogen mudah terbakar. Jauhkan percikan api saat bekerja di dekat aki.'
    },
    cells: {
      title: 'Sel Baterai (6 Sel)',
      tag: 'Prinsip Kerja',
      text: 'Baterai 12V terdiri dari 6 sel yang disusun seri. Setiap sel menghasilkan tegangan sekitar 2V, sehingga totalnya sekitar 12V (penuh sekitar 12,6V saat istirahat). Pada foto, keenam sel terlihat terpisah oleh sekat putih.',
      points: [
        '6 sel x 2V = 12V (nominal).',
        'Setiap sel berisi pelat positif, negatif, separator, dan elektrolit.',
        'Kerusakan pada satu sel dapat menurunkan performa seluruh aki.'
      ],
      note: '<strong>Fakta:</strong> Itulah sebabnya aki kendaraan ringan disebut "aki 12 volt".'
    },
    plates: {
      title: 'Pelat Positif & Negatif',
      tag: 'Prinsip Kerja',
      text: 'Pelat adalah tempat reaksi kimia terjadi. Pelat positif umumnya mengandung timbal dioksida (PbO2) berwarna cokelat tua, sedangkan pelat negatif mengandung timbal spons (Pb) berwarna abu-abu. Pada gambar potongan, pelat cokelat (positif) dan abu-abu (negatif) tersusun berselang-seling di setiap sel.',
      points: [
        'Pelat (+): PbO2 (timbal dioksida).',
        'Pelat (-): Pb (timbal spons).',
        'Luas permukaan pelat memengaruhi kemampuan arus aki.'
      ],
      note: '<strong>Saat discharge:</strong> kedua pelat bereaksi dengan asam sulfat membentuk PbSO4 dan menghasilkan listrik.'
    },
    separator: {
      title: 'Separator',
      tag: 'Konstruksi',
      text: 'Separator adalah lapisan pemisah berpori di antara pelat positif dan negatif. Fungsinya mencegah korsleting internal, tetapi tetap memungkinkan ion elektrolit lewat. Separator tidak terlihat pada foto aki potongan, jadi perhatikan foto close-up. Sekat putih pada foto potongan adalah pembatas antar sel, bukan separator.',
      points: [
        'Mencegah pelat (+) dan (-) bersentuhan langsung.',
        'Berpori agar ion dapat mengalir (reaksi tetap terjadi).',
        'Bahan umum: plastik mikropori/fiberglass.'
      ],
      note: '<strong>Jika separator rusak:</strong> bisa terjadi short internal, aki cepat drop atau mati sel.'
    },
    electrolyte: {
      title: 'Elektrolit (H2SO4 + H2O)',
      tag: 'Prinsip Kerja',
      text: 'Elektrolit adalah campuran asam sulfat (H2SO4) dan air (H2O). Cairan ini menjadi media reaksi kimia yang menghasilkan arus listrik pada aki. Pada foto, cairan kekuningan merendam pelat dan permukaannya berada di atas pelat.',
      points: [
        'Berperan sebagai penghantar ion dalam reaksi kimia.',
        'Pada aki basah, level elektrolit perlu diperiksa.',
        'Sifatnya korosif: dapat merusak kulit, mata, dan logam.'
      ],
      note: '<strong>Penting:</strong> Gunakan air aki (air suling/demineral) untuk penambahan pada aki basah, bukan air keran.'
    }
  };

  const m4Scenarios = {
    normal: {
      title: 'Kondisi Normal',
      tag: 'Normal',
      tagClass: 'tag-green',
      volt: '12.6',
      statusText: 'Kondisi: NORMAL - aki siap digunakan',
      text: 'Aki dalam kondisi baik. Tegangan istirahat sekitar 12,6V menunjukkan aki terisi penuh. Terminal bersih dan level elektrolit (pada aki basah) berada pada batas normal.',
      gejala: 'Starter kuat, lampu terang, tegangan stabil.',
      penyebab: 'Aki sehat, sistem pengisian bekerja baik.',
      tindakan: 'Lakukan pemeriksaan berkala; jaga kebersihan terminal.'
    },
    weak: {
      title: 'Aki Lemah / Kurang Isi',
      tag: 'Lemah',
      tagClass: 'tag-amber',
      volt: '11.9',
      statusText: 'Kondisi: LEMAH - perlu pengisian/pemeriksaan',
      text: 'Tegangan istirahat turun (sekitar 11,9V). Aki tidak mampu menyuplai arus starter secara optimal. Bisa disebabkan pemakaian beban saat mesin mati, pengisian tidak maksimal, atau usia aki.',
      gejala: 'Starter lambat/klik, lampu redup, klakson lemah.',
      penyebab: 'Aki kurang terisi, alternator bermasalah, atau aki sudah aus.',
      tindakan: 'Isi ulang dengan charger/cek sistem pengisian; lakukan load test jika perlu.'
    },
    corrosion: {
      title: 'Korosi pada Terminal',
      tag: 'Perlu Servis',
      tagClass: 'tag-red',
      volt: '12.4',
      statusText: 'Kondisi: KOROSI TERMINAL - hambatan kontak tinggi',
      text: 'Terlihat endapan putih/kebiruan pada terminal. Korosi menyebabkan hambatan listrik sehingga arus ke starter/beban tidak maksimal meskipun tegangan aki masih cukup.',
      gejala: 'Sulit starter, terminal panas, ada kerak putih/hijau pada kutub.',
      penyebab: 'Uap elektrolit/kelembapan, terminal kendor, kebocoran di sekitar kutub.',
      tindakan: 'Bersihkan terminal (sikat kawat/larutan baking soda sesuai prosedur), kencangkan, beri pelindung terminal.'
    },
    lowfluid: {
      title: 'Elektrolit Kurang (Aki Basah)',
      tag: 'Bahaya',
      tagClass: 'tag-red',
      volt: '12.0',
      statusText: 'Kondisi: ELEKTROLIT KURANG - pelat terekspos',
      text: 'Level elektrolit turun sehingga sebagian pelat terekspos. Ini mempercepat kerusakan pelat, menurunkan kapasitas aki, dan dapat menyebabkan aki cepat panas/rusak.',
      gejala: 'Aki cepat habis, performa drop, level cairan di bawah batas.',
      penyebab: 'Penguapan berlebih, overcharge, atau kebocoran.',
      tindakan: 'Tambahkan air aki (air suling) sampai batas atas (sesuai indikator), lalu cek sistem pengisian.'
    }
  };

  const quizBank = [
    {
      id: 'q1',
      topic: 'Modul 1: Peran Aki',
      q: 'Fungsi utama baterai saat mesin akan dihidupkan adalah...',
      options: [
        'Menyuplai arus listrik ke motor starter',
        'Mendinginkan mesin',
        'Mengatur tekanan bahan bakar',
        'Menyaring udara masuk'
      ],
      answer: 0,
      explain: 'Saat start, aki menyuplai arus besar ke motor starter untuk memutar mesin.'
    },
    {
      id: 'q2',
      topic: 'Modul 2: Konstruksi',
      q: 'Baterai kendaraan ringan umumnya terdiri dari 6 sel. Total tegangan nominalnya adalah...',
      options: ['6 Volt', '12 Volt', '24 Volt', '9 Volt'],
      answer: 1,
      explain: '6 sel x 2V per sel = 12V.'
    },
    {
      id: 'q3',
      topic: 'Modul 3: Pengisian',
      q: 'Saat mesin hidup dan alternator bekerja, kondisi aki adalah...',
      options: [
        'Discharge (mengosong)',
        'Charge (diisi kembali)',
        'Tidak terhubung',
        'Short circuit'
      ],
      answer: 1,
      explain: 'Alternator menyuplai listrik ke sistem dan mengisi kembali aki (charging).'
    },
    {
      id: 'q4',
      topic: 'Modul 4: Tegangan',
      q: 'Pembacaan tegangan istirahat yang menunjukkan aki penuh (umum) adalah...',
      options: ['9,6 V', '11,0 V', '12,6 V', '15,6 V'],
      answer: 2,
      explain: 'Sekitar 12,6V umumnya menunjukkan aki lead-acid 12V dalam kondisi penuh saat istirahat.'
    },
    {
      id: 'q5',
      topic: 'Modul 5: K3',
      q: 'Urutan yang aman saat melepas aki adalah...',
      options: [
        'Lepas positif (+) dulu, lalu negatif (-)',
        'Lepas negatif (-) dulu, lalu positif (+)',
        'Lepas keduanya bersamaan',
        'Tidak perlu mematikan kunci kontak'
      ],
      answer: 1,
      explain: 'Lepas terminal negatif (-) dulu untuk mengurangi risiko korsleting saat kunci menyentuh body.'
    },
    {
      id: 'q6',
      topic: 'Modul 2: Konstruksi',
      q: 'Komponen pada baterai lead-acid yang mencegah pelat positif dan negatif saling bersentuhan, tetapi tetap dapat dilalui ion elektrolit adalah...',
      options: ['Separator', 'Terminal negatif', 'Kasing polipropilena', 'Kabel massa'],
      answer: 0,
      explain: 'Separator berupa lembar berpori yang memisahkan pelat positif dan negatif agar tidak terjadi hubung singkat, namun ion tetap dapat bergerak melalui pori-porinya.'
    },
    {
      id: 'q7',
      topic: 'Modul 2 & 4: Tipe Aki',
      q: 'Mengapa berat jenis elektrolit (SG) aki MF (Maintenance Free) umumnya tidak diperiksa menggunakan hydrometer?',
      options: [
        'Karena elektrolitnya berupa air biasa',
        'Karena aki MF menggunakan elektrolit lithium',
        'Karena sel aki MF tertutup rapat (sealed) sehingga tidak dapat diambil sampel elektrolitnya tanpa membongkar',
        'Karena hydrometer hanya bisa dipakai saat mesin hidup'
      ],
      answer: 2,
      explain: 'Aki MF memiliki tutup sel tertutup permanen (sealed) untuk mengurangi penguapan. Pengambilan sampel elektrolit tidak dapat dilakukan; pemeriksaan menggunakan indikator mata (bila ada), tegangan, dan uji beban.'
    },
    {
      id: 'q8',
      topic: 'Modul 3: Reaksi Kimia',
      q: 'Pada proses discharge baterai lead-acid, pelat positif (PbO₂) dan pelat negatif (Pb) secara bertahap berubah menjadi...',
      options: [
        'Timbal murni (Pb) seluruhnya',
        'Timbal sulfat (PbSO₄)',
        'Asam sulfat (H₂SO₄) murni',
        'Seng klorida (ZnCl₂)'
      ],
      answer: 1,
      explain: 'Saat discharge, kedua pelat berubah menjadi timbal sulfat (PbSO₄), sedangkan asam sulfat dalam elektrolit berkurang sehingga berat jenis elektrolit turun.'
    },
    {
      id: 'q9',
      topic: 'Modul 4: Multimeter',
      q: 'Saat mengukur tegangan aki dengan multimeter digital (mode DC Volt), probe merah diletakkan pada terminal (-) dan probe hitam pada terminal (+). Apa yang tampil pada layar?',
      options: [
        'Nilai tegangan menjadi dua kali lipat',
        'Tanda minus di depan nilai tegangan, misalnya -12,66 V',
        'Layar selalu menampilkan OL',
        'Aki langsung terbakar'
      ],
      answer: 1,
      explain: 'Multimeter digital menampilkan tanda negatif (-) bila polaritas probe terbalik. Besarnya tegangan tetap sama; cukup kembalikan probe merah ke terminal (+) dan probe hitam ke terminal (-).'
    },
    {
      id: 'q10',
      topic: 'Modul 4: Diagnosis',
      q: 'Tegangan istirahat aki terukur 12,6 V (tampak normal), tetapi saat kunci kontak diputar ke START tegangan anjlok ke 8,2 V dan starter hanya berbunyi "klik". Kesimpulan yang paling tepat adalah...',
      options: [
        'Aki pasti sehat karena tegangan istirahatnya 12,6 V',
        'Alternator mengalami overcharge sebesar 8,2 V',
        'Kemampuan suplai arus aki lemah saat dibebani atau terdapat hambatan tinggi pada koneksi terminal, sehingga perlu pemeriksaan lanjutan',
        'Multimeter harus selalu dilepas ketika mesin di-start'
      ],
      answer: 2,
      explain: 'Pengukuran istirahat saja tidak cukup. Drop tegangan besar saat START (di bawah sekitar 9,6 V) menunjukkan aki tidak mampu menahan beban arus besar atau ada hambatan pada terminal/kabel (misalnya korosi).'
    },
    {
      id: 'q11',
      topic: 'Modul 4: Hydrometer',
      q: 'Saat memeriksa aki basah dengan hydrometer, terbaca SG 1,290 tetapi level cairan elektrolit sudah berada di bawah permukaan pelat. Tindakan yang benar adalah...',
      options: [
        'Menyimpulkan aki penuh dan tidak melakukan tindakan apa pun',
        'Menambahkan air zuur (asam sulfat pekat) agar SG semakin tinggi',
        'Menambahkan air aki (air suling / air demineralisasi) sampai batas level normal, lalu melakukan pengisian (charge)',
        'Menambahkan oli mesin agar pelat tidak berkarat'
      ],
      answer: 2,
      explain: 'Air murni yang menguap membuat asam sulfat lebih pekat sehingga SG tampak tinggi (1,290), padahal volume elektrolit kurang dan pelat terbuka. Tambahkan air suling (bukan air zuur) ke batas atas lalu charge.'
    },
    {
      id: 'q12',
      topic: 'Modul 5: K3 Gas H₂',
      q: 'Gas hidrogen (H₂) yang terbentuk pada aki terutama saat pengisian (charge) sangat berbahaya karena...',
      options: [
        'Menyebabkan aki kelebihan muatan listrik statis',
        'Sangat mudah terbakar dan dapat meledak bila bercampur udara lalu terkena bunga api',
        'Mengubah tegangan aki dari 12 Volt menjadi 24 Volt',
        'Membekukan elektrolit pada suhu ruang'
      ],
      answer: 1,
      explain: 'Gas hidrogen sangat mudah terbakar dan campurannya dengan udara bersifat eksplosif. Hindari rokok, korek, dan percikan api di dekat aki, serta pastikan lubang ventilasi tidak tersumbat.'
    }
  ];

  // Data tipe aki untuk Modul 2
  const m2BatteryTypes = {
    wet: {
      short: 'Aki Basah',
      title: 'Aki Basah (Konvensional)',
      tag: 'Konvensional',
      tagClass: 'tag-blue',
      desc: 'Aki lead-acid konvensional dengan elektrolit berupa larutan asam sulfat cair. Setiap sel memiliki tutup yang bisa dibuka sehingga level elektrolit dapat diperiksa dan ditambah.',
      points: [
        'Memiliki 6 lubang sel dengan tutup ventilasi yang dapat dibuka.',
        'Level cairan perlu diperiksa berkala dan ditambah air suling (air aki) bila kurang.',
        'Berat jenis elektrolit dapat diukur langsung dengan hydrometer.',
        'Harga paling ekonomis, tetapi perawatan lebih rutin dan sensitif terhadap kemiringan.'
      ],
      note: '<strong>Perawatan:</strong> Tambahkan <em>air suling (air aki)</em> ke batas atas, bukan air zuur. Air zuur hanya untuk pengisian pertama atau penggantian elektrolit.',
      narr: 'Aki basah atau konvensional menggunakan elektrolit asam sulfat cair. Tutup keenam sel dapat dibuka sehingga level cairan bisa diperiksa dan ditambah air suling secara berkala, serta dapat diukur berat jenisnya dengan hidrometer. Kelebihannya harga lebih ekonomis, namun butuh perawatan rutin.'
    },
    mf: {
      short: 'Aki MF',
      title: 'Aki MF (Maintenance Free)',
      tag: 'Bebas Perawatan',
      tagClass: 'tag-green',
      desc: 'Aki MF dirancang dengan elektrolit cair yang lebih terjaga serta penutup sel permanen (sealed) sehingga penguapan sangat kecil dan tidak perlu penambahan air aki rutin.',
      points: [
        'Tutup sel rapat dan tidak disediakan lubang pengisian air aki untuk pengguna.',
        'Umumnya dilengkapi indikator mata (mata aki): hijau = muatan baik, hitam = kurang muatan (perlu di-charge), putih/merah/jernih = elektrolit rendah (aki sebaiknya diganti). Arti warna dapat berbeda antar merek, jadi cocokkan dengan label aki.',
        'Pemeriksaan kondisi tidak dilakukan dengan hydrometer karena sel tidak dapat dibuka.',
        'Penguapan air minimal dan lebih tahan posisi miring dibanding aki basah biasa.'
      ],
      note: '<strong>Servis:</strong> Jangan membongkar tutup MF. Cek indikator mata dan ukur tegangan/uji beban. Jika indikator menunjukkan rusak permanen, ganti aki.',
      narr: 'Aki M F atau Maintenance Free memiliki tutup sel tertutup rapat atau sealed, sehingga penguapan sangat kecil dan tidak perlu ditambah air aki. Karena tertutup, berat jenis elektrolitnya tidak bisa diukur dengan hidrometer. Periksa melalui indikator mata, pengukuran tegangan, dan uji beban.'
    },
    agm: {
      short: 'Aki AGM/EFB',
      title: 'Aki AGM / EFB (Start-Stop)',
      tag: 'Kinerja Tinggi',
      tagClass: 'tag-amber',
      desc: 'AGM (Absorbent Glass Mat) menyerap elektrolit ke dalam serat kaca pemisah, sedangkan EFB (Enhanced Flooded Battery) adalah aki basah yang diperkuat untuk siklus charge-discharge berulang. Keduanya populer pada mobil dengan fitur start-stop.',
      points: [
        'AGM: elektrolit terserap di kain fiberglass sehingga tahan guncangan dan tidak tumpah; pengisian harus sesuai spesifikasi tegangan.',
        'EFB: konstruksi aki basah yang ditingkatkan siklus hidupnya (lebih ekonomis untuk mobil start-stop tertentu).',
        'Mendukung pengosongan dan pengisian berulang (siklus dalam) khas mobil start-stop dan beban elektronik tinggi.',
        'Penggantian pada mobil start-stop modern sering memerlukan pendaftaran/reset BMS (battery management system).'
      ],
      note: '<strong>Penting:</strong> Jangan sembarang mengganti aki AGM/EFB mobil start-stop dengan aki basah biasa karena dapat mengganggu kerja sensor dan manajemen baterai.',
      narr: 'Aki A G M dan E F B dirancang untuk mobil dengan fitur start-stop dan beban elektronik tinggi. A G M menyerap elektrolit di dalam kain kaca sehingga sangat tahan guncangan, sedangkan E F B adalah aki basah yang diperkuat siklus pengisiannya. Keduanya tertutup rapat dan tidak bisa diukur dengan hidrometer. Pada mobil modern, penggantian aki perlu disesuaikan dengan sistem manajemen baterai atau B M S.'
    }
  };

  // Data studi kasus diagnosis bengkel
  const diagnosisCases = [
    {
      short: 'Kasus 1',
      vehicle: 'Mobil MPV • Aki 2,5 Tahun',
      title: 'Sulit distarter setiap pagi hari',
      gejala: 'Pelanggan mengeluhkan mobilnya sering sulit dihidupkan pagi hari setelah diparkir semalaman. Setelah mesin berhasil hidup dan dipakai berkendara beberapa jam siang hari, mobil relatif lebih mudah distarter.',
      data: [
        ['Tegangan istirahat (OFF)', '11,92 V'],
        ['Tegangan saat START', '8,1 V (starter berputar lambat)'],
        ['Tegangan saat RUN', '14,15 V'],
        ['Berat jenis elektrolit (aki basah)', '1,130 (sel 3 hanya 1,08)'],
        ['Usia pakai aki', '2,5 tahun']
      ],
      options: [
        'Alternator tidak mengisi dengan baik — ganti alternator baru.',
        'Aki lemah / kapasitas dan daya simpannya menurun (umur pakai & discharge) — lakukan charge penuh lalu uji beban (load test), ganti aki bila tetap lemah.',
        'Korosi terminal semata — cukup sikat terminal tanpa mengecek aki.',
        'Motor starter konslet — bongkar dan gulung ulang motor starter.'
      ],
      answer: 1,
      explain: 'Tegangan saat RUN mencapai 14,15 V (normal 13,8–14,4 V), sehingga alternator bekerja mengisi. Namun tegangan istirahat hanya 11,92 V, berat jenis rendah (1,130 dan tidak merata antar sel), serta tegangan anjlok ke 8,1 V saat START. Aki tidak mampu menyimpan muatan dan menyuplai arus besar secara optimal.',
      action: 'Isi ulang aki hingga penuh lalu lakukan uji beban (load test). Jika kemampuan tetap di bawah standar mengingat usianya 2,5 tahun dan ketidakmerataan antar sel, ganti aki dengan kapasitas (Ah/CCA) sesuai spesifikasi kendaraan.'
    },
    {
      short: 'Kasus 2',
      vehicle: 'Mobil Sedan • Terminal Berkarang',
      title: 'Hanya bunyi "klik" walau tegangan aki bagus',
      gejala: 'Saat kunci diputar ke START, terdengar bunyi "klik" sekali dan mesin tidak berputar. Lampu kabin masih terang. Pemilik bingung karena kemarin aki baru saja diisi ulang.',
      data: [
        ['Tegangan di kutub aki saat OFF', '12,62 V'],
        ['Tegangan di kutub aki saat START', '12,10 V (tidak turun signifikan)'],
        ['Tegangan drop kabel (+) ke terminal saat START', '3,2 V (sangat tinggi!)'],
        ['Pengamatan visual terminal (+)', 'Kerak putih-kebiruan tebal & baut klem longgar']
      ],
      options: [
        'Aki soak atau kehabisan muatan — ganti aki baru.',
        'Hambatan kontak tinggi pada sambungan terminal akibat korosi dan klem longgar — bersihkan dan kencangkan koneksi terminal lalu ukur ulang.',
        'Alternator overcharge — ganti regulator tegangan.',
        'Saklar kunci kontak rusak total — ganti seluruh kunci kontak.'
      ],
      answer: 1,
      explain: 'Tegangan di kutub aki tetap tinggi (12,10 V) saat START, artinya aki sehat dan tidak kekurangan muatan. Namun terjadi drop 3,2 V tepat pada sambungan kabel ke terminal. Ini membuktikan resistansi (hambatan) kontak terminal sangat tinggi akibat korosi dan kekendoran, sehingga arus besar ke starter terhambat.',
      action: 'Lepas terminal negatif (-) dahulu lalu positif (+), bersihkan kutub dan klem dengan sikat terminal (dapat dibantu larutan soda kue encer untuk kerak asam, lalu bilas dan keringkan), kencangkan baut klem dengan baik, dan oles tipis pelumas pelindung terminal.'
    },
    {
      short: 'Kasus 3',
      vehicle: 'Mobil Hatchback • Aki Baru 4 Bulan',
      title: 'Aki baru cepat soak setelah jalan jauh',
      gejala: 'Aki baru berumur 4 bulan, tetapi dua kali mati di tengah perjalanan jauh. Lampu indikator pengisian (gambar aki) di panel instrumen menyala terus saat mesin hidup.',
      data: [
        ['Tegangan setelah mesin dipush-start', '12,35 V'],
        ['Tegangan saat START (uji starter)', '9,8 V'],
        ['Tegangan saat RUN (idle, beban mati)', '12,45 V'],
        ['Tegangan saat RUN (lampu utama & AC menyala)', '12,10 V'],
        ['Lampu indikator aki di dashboard', 'Menyala saat mesin hidup']
      ],
      options: [
        'Sistem pengisian (alternator) tidak bekerja — periksa ketegangan fan belt, rangkaian lampu indikator/excite, sikat arang, regulator, dan dioda alternator.',
        'Aki cacat dari pabrik — klaim garansi aki tanpa memeriksa alternator.',
        'Arus starter terlalu besar — ganti motor starter baru.',
        'Hambatan kabel massa body — ganti seluruh bodi kendaraan.'
      ],
      answer: 0,
      explain: 'Tegangan saat RUN hanya 12,45 V bahkan turun ke 12,10 V ketika beban listrik dinyalakan, padahal seharusnya naik ke 13,8–14,4 V. Ditambah lampu indikator aki menyala, ini tanda tegas alternator tidak mengisi. Akibatnya kendaraan hidup dari aki terus-menerus (discharge) hingga aki baru pun habis.',
      action: 'Periksa fan belt (V-belt) dari kekendoran/keretakan, periksa rangkaian lampu pengisian (sirkuit excite), serta komponen internal alternator (sikat arang/carbon brush, regulator, dioda rectifier). Setelah pengisian pulih normal, isi ulang aki sampai penuh.'
    },
    {
      short: 'Kasus 4',
      vehicle: 'Mobil SUV • Aki Kembung & Panas',
      title: 'Air aki cepat habis dan bau menyengat',
      gejala: 'Pemilik mengeluh air aki selalu berkurang drastis hanya dalam dua minggu. Tercium bau tajam seperti belerang/asam di sekitar kap mesin dan kasing aki terasa hangat berlebihan.',
      data: [
        ['Tegangan saat START', '10,3 V'],
        ['Tegangan saat RUN (RPM 2000, beban mati)', '15,8 V'],
        ['Level cairan elektrolit', 'Di bawah batas bawah (pelat terekspos)'],
        ['Kondisi fisik kasing aki', 'Sedikit memuai (kembung) dan panas']
      ],
      options: [
        'Overcharge (pengisian berlebih) akibat regulator tegangan alternator rusak — perbaiki/ganti regulator atau alternator, lalu tambahkan air suling secukupnya.',
        'Aki kekurangan pengisian (undercharge) — putar mesin di RPM tinggi terus agar terisi lebih cepat.',
        'Arus bocor saat mesin mati (parasitic drain) — lepas seluruh kabel aki setiap parkir.',
        'Bendix motor starter macet — ganti bendix starter.'
      ],
      answer: 0,
      explain: 'Tegangan pengisian mencapai 15,8 V (jauh melampaui batas normal 13,8–14,4 V). Ini adalah kondisi overcharge: arus berlebih terus memaksa reaksi kimia sehingga air elektrolit terurai (elektrolisis) menjadi gas hidrogen dan oksigen, menimbulkan penguapan berlebih, bau gas asam, panas, dan kasing memuai.',
      action: 'Segera perbaiki sistem pengisian (periksa regulator tegangan/alternator agar keluaran kembali ke 13,8–14,4 V). Setelah aki tidak panas, tambahkan air suling (air aki) sampai batas atas. Jika kasing sudah parah memuai atau terdapat kerusakan sel, ganti aki.'
    }
  ];

  // Data simulasi risiko K3
  const k3SimScenarios = {
    safe: {
      badge: 'Aman',
      badgeClass: 'tag-green',
      keyOn: false,
      title: 'Aman: Pelepasan Negatif Lebih Dulu',
      tag: 'Sesuai Prosedur',
      tagClass: 'tag-green',
      battText: 'Terminal negatif dilepas',
      text: 'Kunci kontak OFF dan terminal negatif (-) dilepas pertama. Sekarang jalur massa ke bodi kendaraan sudah terputus, sehingga saat kunci pas melepas terminal positif (+) dan tidak sengaja menyentuh bodi logam mobil, tidak terjadi hubungan singkat.',
      prevent: '<strong>Prinsip:</strong> Selalu matikan kunci kontak (OFF), pastikan beban listrik mati, lepas negatif (-) dulu lalu positif (+). Saat memasang: positif (+) dulu, negatif (-) terakhir.',
      narr: 'Benar dan aman. Kunci kontak dalam posisi O F F dan terminal negatif dilepas terlebih dahulu. Karena kabel massa sudah terputus, bodi kendaraan tidak lagi terhubung ke terminal negatif aki. Melepas terminal positif berikutnya menjadi aman walau kunci pas bersentuhan dengan bodi.'
    },
    posFirst: {
      badge: 'Korsleting ke Massa',
      badgeClass: 'tag-red',
      keyOn: true,
      title: 'Bahaya: Lepas Positif Dulu Saat Negatif Masih Terpasang',
      tag: 'Hubung Singkat',
      tagClass: 'tag-red',
      battText: '(+) masih terhubung massa!',
      text: 'Terminal negatif (-) masih terhubung ke bodi kendaraan. Ketika kunci pas logam mencongkel terminal positif (+) dan menyentuh penyangga bodi logam, arus besar mengalir langsung dari (+) melewati kunci pas ke massa bodi menuju (-) — terjadilah hubung singkat (korsleting)!',
      prevent: '<strong>Akibat & pencegahan:</strong> Kunci pas dapat membara, menimbulkan percikan bunga api panas dan membakar kabel. Lepas selalu terminal negatif (-) terlebih dahulu agar bodi terisolasi dari aki.',
      narr: 'Awas, terjadi korsleting! Karena terminal negatif belum dilepas, bodi mobil masih terhubung ke kutub negatif aki. Saat kunci pas mengenai terminal positif dan menyentuh bodi logam, arus besar mengalir tanpa beban melalui kunci pas. Akibatnya timbul percikan bunga api panas dan kunci pas bisa membara. Selalu lepas terminal negatif lebih dahulu.'
    },
    toolBridge: {
      badge: 'Korsleting Terminal',
      badgeClass: 'tag-red',
      keyOn: false,
      title: 'Bahaya: Alat Logam Menjembatani Terminal (+) dan (-)',
      tag: 'Korsleting Langsung',
      tagClass: 'tag-red',
      battText: 'Arus tak terkendali!',
      text: 'Meskipun kunci kontak OFF, meletakkan kunci pas atau baut logam yang menyentuh terminal (+) dan (-) secara bersamaan menghubungkan kedua kutub secara langsung (short circuit). Hambatan sangat kecil sehingga arus yang mengalir luar biasa besar (ratusan Ampere).',
      prevent: '<strong>Akibat & pencegahan:</strong> Logam memijar merah, elektrolit mendidih, aki dapat meledak. Simpan kunci pas dan baut logam jauh dari kedua terminal, dan jangan pernah menaruh benda logam di atas aki.',
      narr: 'Sangat berbahaya! Kunci pas logam menjembatani terminal positif dan negatif secara bersamaan. Tegangan dua belas Volt dengan hambatan hampir nol menghasilkan arus ratusan Ampere. Batang logam langsung panas memijar dan dapat memicu ledakan aki. Jangan pernah meletakkan benda logam di atas terminal aki.'
    },
    hydrogen: {
      badge: 'Gas Terbakar',
      badgeClass: 'tag-red',
      keyOn: false,
      title: 'Bahaya: Sumber Api Dekat Gas Hidrogen (H₂) Aki',
      tag: 'Ledakan Gas',
      tagClass: 'tag-red',
      battText: 'Ventilasi tersambar api!',
      text: 'Saat aki diisi (charge) terutama menjelang penuh atau overcharge, air elektrolit terurai menghasilkan gas hidrogen (H₂) dan oksigen (O₂). Gas ini mudah terperangkap di sekitar lubang ventilasi aki. Api korek, rokok, atau percikan bunga api menyebabkan gas terbakar meletup dengan hebat.',
      prevent: '<strong>Akibat & pencegahan:</strong> Ledakan dapat melontarkan tutup sel dan menyemprotkan cairan asam sulfat ke wajah/mata. Dilarang merokok/menyalakan api dekat aki, gunakan ruang terang-ventilasi baik, lepas klem charger sebelum menyalakan api, dan selalu pakai kacamata pelindung.',
      narr: 'Hati-hati, gas hidrogen terbakar! Aki yang sedang diisi listrik menghasilkan gas hidrogen di lubang ventilasinya. Bila gas ini bertemu korek api, rokok, atau percikan listrik, gas akan menyala meletup dan dapat meledakkan kasing aki serta menyemprotkan asam sulfat. Jauhkan semua sumber api dan gunakan alat pelindung diri.'
    }
  };

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function setText(id, value) {
    const el = $(id);
    if (el) el.textContent = value;
  }
  function setHTML(id, value) {
    const el = $(id);
    if (el) el.innerHTML = value;
  }

  // --------------------------------------------------
  // NARRATION (Narasi Suara + Subtitle)
  // --------------------------------------------------
  const narasi = window.BateraiNarasi || null;
  let subHideTimer = null;

  const moduleNarration = {
    1: 'Modul satu, Peran Baterai dalam Kendaraan Ringan. Baterai atau aki adalah sumber energi listrik awal pada kendaraan. Aki menyuplai arus besar ke motor starter saat mesin dihidupkan, serta menyuplai lampu dan perangkat elektronik ketika mesin mati. Setelah mesin hidup, alternator mengambil alih suplai listrik dan mengisi kembali aki. Silakan klik komponen pada diagram untuk mendengar penjelasannya.',
    2: 'Modul dua, Konstruksi Baterai Lead Acid dua belas Volt. Baterai kendaraan ringan terdiri dari enam sel yang disusun seri, masing-masing menghasilkan sekitar dua Volt. Klik bagian baterai pada gambar untuk mengenal fungsi setiap komponen. Di bagian bawah, tersedia perbandingan interaktif antara aki basah, aki M F, dan aki A G M atau E F B.',
    3: 'Modul tiga, Simulasi Discharge dan Charge. Cobalah posisi kunci kontak O F F, A C C, S T A R T, dan R U N. Perhatikan perubahan tegangan pada voltmeter dan persentase muatan baterai atau S O C. Saat S T A R T, tegangan turun karena arus besar keluar. Saat R U N, alternator mengisi aki sehingga tegangan naik ke kisaran tiga belas koma delapan sampai empat belas koma empat Volt.',
    4: 'Modul empat, Pemeriksaan dan Diagnosis Baterai. Berlatihlah menggunakan multimeter digital, hidrometer untuk aki basah, alat uji beban atau load tester yang mengukur kemampuan aki menahan arus tiga ratus ampere, serta uji arus bocor dengan multimeter terpasang seri. Ingat, jangan pernah menekan tombol start saat multimeter masih terpasang seri pada kabel negatif! Di bagian akhir terdapat empat studi kasus bengkel.',
    5: 'Modul lima, Keselamatan Kerja, Kuis, dan Laporan Hasil Belajar. Pertama, latih urutan melepas dan memasang terminal aki, lalu coba simulasi risiko keselamatan kerja. Kedua, kerjakan kuis dari bank dua belas soal: pilih mode latihan untuk umpan balik langsung, atau mode ujian dengan nilai skala seratus dan batas waktu. Ketiga, isi nama, kelas, dan nomor absen, lalu tekan tombol Cetak atau Simpan P D F. Kamu juga dapat membuka menu Panduan di bagian atas untuk melihat dua puluh tugas praktikum otomatis, serta menu Glosarium untuk kamus istilah teknis.'
  };

  const m3KeyNarration = {
    OFF: 'Posisi kunci O F F. Mesin dan starter mati. Tegangan yang terbaca adalah tegangan istirahat aki.',
    ACC: 'Posisi kunci A C C atau aksesori. Beban seperti audio dan lampu kecil aktif, sehingga aki perlahan terkuras.',
    START: 'Posisi kunci S T A R T. Aki melepas arus besar ke motor starter untuk memutar mesin. Perhatikan tegangan yang turun sesaat dan muatan yang berkurang. Proses ini disebut discharge.',
    RUN: 'Posisi R U N, mesin hidup. Alternator bekerja menyuplai kelistrikan kendaraan sekaligus mengisi kembali aki. Tegangan naik ke sekitar empat belas Volt dan muatan aki bertambah. Proses ini disebut charging.'
  };

  function narrate(text, force) {
    if (!narasi) return false;
    return narasi.speak(text, { force: !!force });
  }

  function narrateModule(n, force) {
    const text = moduleNarration[n] || '';
    return narrate(text, force);
  }

  function narratePart(title, text, note) {
    // Gabungkan penjelasan utama + catatan singkat (HTML dibersihkan oleh narration.js)
    return narrate(`${title}. ${text}${note ? ' ' + note : ''}`);
  }

  function hideSubtitleNow() {
    if (subHideTimer) { clearTimeout(subHideTimer); subHideTimer = null; }
    const sub = $('narrSubtitle');
    if (sub) {
      sub.hidden = true;
      sub.classList.remove('is-speaking');
    }
    document.body.classList.remove('narr-sub-visible');
  }

  function initNarrationUI() {
    const btnToggle = $('btnNarrToggle');
    const btnLabel = $('btnNarrLabel');
    const btnRepeat = $('btnNarrRepeat');
    const rateSel = $('narrRate');
    const sub = $('narrSubtitle');
    const subText = $('narrSubtitleText');
    const btnCloseSub = $('btnNarrCloseSub');
    const welcomeNarr = $('welcomeStartNarr');
    const voiceStatus = $('narrVoiceStatus');

    if (!narasi) return;
    const supported = narasi.supported;
    if (!supported) {
      if (btnToggle) { btnToggle.disabled = true; btnToggle.title = 'Browser ini tidak mendukung Web Speech API untuk narasi suara.'; }
      if (btnLabel) btnLabel.textContent = 'Tanpa TTS';
      if (welcomeNarr) { welcomeNarr.disabled = true; welcomeNarr.title = 'Browser ini tidak mendukung narasi suara.'; }
    }
    if (btnRepeat) btnRepeat.disabled = !supported;
    if (rateSel) {
      rateSel.disabled = !supported;
      rateSel.value = String(narasi.getRate());
    }

    if (sub && subText) {
      narasi.onSubtitle((text, phase) => {
        if (subHideTimer) { clearTimeout(subHideTimer); subHideTimer = null; }
        if (!text) {
          hideSubtitleNow();
          return;
        }
        subText.textContent = text;
        sub.hidden = false;
        document.body.classList.add('narr-sub-visible');
        if (phase === 'end') {
          sub.classList.remove('is-speaking');
          const keepMs = Math.min(6500, Math.max(2600, text.length * 32));
          const snapshot = text;
          subHideTimer = setTimeout(() => {
            if (subText.textContent === snapshot) hideSubtitleNow();
          }, keepMs);
        }
      });

      narasi.onChange((info) => {
        const voiceTip = !info.supported
          ? 'Browser ini tidak mendukung Web Speech API untuk narasi suara.'
          : info.idVoiceAvailable
            ? `Voice Bahasa Indonesia (id-ID) tersedia: ${info.idVoice}.`
            : 'Voice Bahasa Indonesia (id-ID) belum terpasang di perangkat ini; browser memakai voice default. Subtitle narasi tetap ditampilkan.';
        if (btnToggle) {
          btnToggle.setAttribute('aria-pressed', String(info.enabled));
          btnToggle.title = `${info.enabled ? 'Matikan' : 'Aktifkan'} narasi suara (tombol N). ${voiceTip}`;
        }
        if (voiceStatus) {
          if (!info.supported) {
            voiceStatus.hidden = true;
          } else {
            voiceStatus.hidden = false;
            const ok = !!info.idVoiceAvailable;
            voiceStatus.textContent = ok ? 'Voice id-ID ✓' : 'Voice id-ID: default';
            voiceStatus.title = voiceTip;
            voiceStatus.setAttribute('aria-label', voiceTip);
            voiceStatus.classList.toggle('is-fallback', !ok);
          }
        }
        if (btnLabel && info.supported) btnLabel.textContent = info.enabled ? 'Narasi: ON' : 'Narasi: OFF';
        if (rateSel && info.supported) rateSel.value = String(info.rate);
        if (sub) sub.classList.toggle('is-speaking', !!info.speaking);
      });
    }

    if (btnToggle) {
      btnToggle.addEventListener('click', () => {
        if (!narasi.supported) return;
        const on = narasi.toggle();
        if (on) narrateModule(state.currentModule, true);
      });
    }
    if (btnRepeat) {
      btnRepeat.addEventListener('click', () => {
        if (!narasi.supported) return;
        if (narasi.getLastText()) narasi.repeat();
        else narrateModule(state.currentModule, true);
      });
    }
    if (rateSel) {
      rateSel.addEventListener('change', () => {
        narasi.setRate(rateSel.value);
        narrate('Kecepatan narasi diubah.', true);
      });
    }
    if (btnCloseSub) {
      btnCloseSub.addEventListener('click', () => {
        if (narasi) narasi.stop();
        hideSubtitleNow();
      });
    }

    if (welcomeNarr) {
      welcomeNarr.addEventListener('click', () => {
        const overlay = $('welcomeOverlay');
        if (overlay) {
          overlay.classList.add('hidden');
          try { sessionStorage.setItem('bateraiWelcomeSeen', '1'); } catch (_) {}
          setTimeout(() => { overlay.style.display = 'none'; }, 240);
        }
        if (narasi.supported) {
          narasi.setEnabled(true);
          narrateModule(state.currentModule, true);
        }
      });
    }

    // Shortcut keyboard: N untuk narasi on/off, R untuk ulangi
    document.addEventListener('keydown', (e) => {
      if (!narasi.supported || e.ctrlKey || e.altKey || e.metaKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const ov = $('welcomeOverlay');
      if (ov && ov.style.display !== 'none' && !ov.classList.contains('hidden')) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        const on = narasi.toggle();
        if (on) narrateModule(state.currentModule, true);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (narasi.getLastText()) narasi.repeat();
        else narrateModule(state.currentModule, true);
      }
    });
  }

  function speakQuizQuestion(qi) {
    const list = state.activeQuiz.length ? state.activeQuiz : quizBank;
    const q = list[qi];
    if (!q) return;
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const opts = q.options.map((o, i) => `Pilihan ${letters[i] || i + 1}: ${o}`).join('. ');
    narrate(`Soal nomor ${qi + 1}. ${q.q}. ${opts}`, true);
  }

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------
  function goToModule(n, opts = {}) {
    const next = clamp(n, 1, state.totalModules);
    if (next !== state.currentModule) {
      // Jeda simulasi berkelanjutan agar tidak terus berjalan di latar saat modul ditinggalkan
      if (state.currentModule === 3 && m3TickId) {
        cancelAnimationFrame(m3TickId);
        m3TickId = null;
      }
      if (state.currentModule === 4 && state.ltRunning) {
        resetLoadTest();
      }
    }
    closeSheets();
    state.currentModule = next;
    state.visited.add(state.currentModule);

    $$('.module').forEach((m) => {
      m.classList.toggle('active', Number(m.dataset.module) === state.currentModule);
    });

    $$('.step-item').forEach((btn) => {
      const mod = Number(btn.dataset.module);
      btn.classList.toggle('active', mod === state.currentModule);
      btn.classList.toggle('completed', state.visited.has(mod) && mod !== state.currentModule);
      if (mod === state.currentModule) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });

    setText('topbarEyebrow', `Modul ${state.currentModule} dari ${state.totalModules}`);
    setText('topbarTitle', moduleTitles[state.currentModule]);
    setText('footerModuleLabel', moduleLabels[state.currentModule]);

    $('btnPrev').disabled = state.currentModule === 1;
    const btnNext = $('btnNext');
    btnNext.disabled = false;
    btnNext.innerHTML = state.currentModule === state.totalModules
      ? '<span>Selesai</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>'
      : '<span>Berikutnya</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';

    updateProgress();
    saveProgress();
    updateSummaryUI();
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (state.currentModule === 3 && (state.m3Key === 'START' || state.m3Key === 'RUN' || state.m3Key === 'ACC')) {
      startM3Tick();
    }
    if (!opts.silent) narrateModule(state.currentModule);
  }

  function updateProgress() {
    const pct = Math.round((state.visited.size / state.totalModules) * 100);
    $('progressFill').style.width = pct + '%';
    setText('progressText', pct + '%');
    const bar = document.querySelector('.progress-bar');
    if (bar) bar.setAttribute('aria-valuenow', String(pct));
  }

  function nextModule() {
    if (state.currentModule < state.totalModules) {
      goToModule(state.currentModule + 1);
    } else {
      narrate('Kamu telah menyelesaikan seluruh modul. Periksa kembali skor kuis atau ulangi materi yang belum dipahami.', false);
      // mark all visited and show a small confirmation
      state.visited.add(5);
      updateProgress();
      const result = $('quizResult');
      // gentle scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  function prevModule() { goToModule(state.currentModule - 1); }

  // --------------------------------------------------
  // MOBILE SIDEBAR
  // --------------------------------------------------
  let overlayEl = null;
  function openSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.add('open');
    $('mobileMenuBtn').setAttribute('aria-expanded', 'true');
    if (!overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.className = 'sidebar-overlay';
      overlayEl.addEventListener('click', closeSidebar);
      document.body.appendChild(overlayEl);
    }
  }
  function closeSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.remove('open');
    $('mobileMenuBtn').setAttribute('aria-expanded', 'false');
    if (overlayEl) {
      overlayEl.remove();
      overlayEl = null;
    }
  }
  function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
  }

  // --------------------------------------------------
  // MODULE 1: SYSTEM DIAGRAM
  // --------------------------------------------------
  function selectM1Part(part, speakIt = false) {
    state.m1Selected = part;
    $$('#module-1 [data-part]').forEach((el) => {
      el.classList.toggle('active', el.dataset.part === part);
      el.setAttribute('aria-pressed', String(el.dataset.part === part));
    });
    const data = m1Parts[part];
    if (!data) return;
    setText('m1InfoTitle', data.title);
    setText('m1InfoTag', data.tag);
    const detail = { battery: 'm2-basah-depan.jpg', starter: 'm3-starter.jpg', alternator: 'm3-alternator.jpg' }[part];
    $('m1Detail').hidden = !detail;
    if (detail) window.BateraiFoto.show($('m1Detail'), detail, data.title);
    window.BateraiFoto.show($('m1Main'), 'm1-ruang-mesin.jpg', 'Ruang mesin mobil dengan aki, starter, alternator, dan sekring', { zoom: false });
    setHTML('m1InfoText', data.text);
    setHTML('m1InfoPoints', data.points.map((p) => `<li>${p}</li>`).join(''));
    setHTML('m1InfoNote', `<span class="note-icon" aria-hidden="true">&#128161;</span><p>${data.note}</p>`);
    if (speakIt) narratePart(data.title, data.text, data.note);
  }

  function clearM1Flows() {
    ['flowDischarge', 'flowCharge', 'flowLamp'].forEach((id) => {
      const el = $(id);
      if (el) { el.classList.remove('flow-active'); el.style.opacity = '0'; }
    });
  }

  function playM1Discharge() {
    clearM1Flows();
    const d = $('flowDischarge');
    const l = $('flowLamp');
    if (d) { d.style.opacity = '1'; d.classList.add('flow-active'); }
    // small delay for lamp flow to feel sequential
    setTimeout(() => {
      if (l) { l.style.opacity = '1'; l.classList.add('flow-active'); }
    }, 250);
    setText('m1StatusPill', 'Mode: Discharge (START)');
    $('m1StatusPill').className = 'pill pill-live';
    $('m1StatusPill').style.background = '#FFFBEB';
    $('m1StatusPill').style.color = '#B45309';
    $('m1StatusPill').style.borderColor = '#FDE68A';
    narrate('Alur discharge. Arus listrik mengalir dari baterai ke motor starter dan beban lampu. Energi kimia baterai diubah menjadi energi listrik.');
    // auto-clear
    window.clearTimeout(playM1Discharge._t);
    playM1Discharge._t = window.setTimeout(() => {
      clearM1Flows();
      setText('m1StatusPill', 'Mode: Siap');
      $('m1StatusPill').className = 'pill pill-live';
      $('m1StatusPill').style.background = '';
      $('m1StatusPill').style.color = '';
      $('m1StatusPill').style.borderColor = '';
    }, 3500);
  }

  function playM1Charge() {
    clearM1Flows();
    const c = $('flowCharge');
    if (c) { c.style.opacity = '1'; c.classList.add('flow-active'); }
    setText('m1StatusPill', 'Mode: Charging (RUN)');
    $('m1StatusPill').className = 'pill pill-live';
    $('m1StatusPill').style.background = '#ECFDF5';
    $('m1StatusPill').style.color = '#047857';
    $('m1StatusPill').style.borderColor = '#BBF7D0';
    narrate('Alur charging. Saat mesin hidup, alternator menghasilkan listrik untuk menyuplai beban kendaraan sekaligus mengisi kembali baterai.');
    window.clearTimeout(playM1Discharge._t);
    playM1Discharge._t = window.setTimeout(() => {
      clearM1Flows();
      setText('m1StatusPill', 'Mode: Siap');
      $('m1StatusPill').className = 'pill pill-live';
      $('m1StatusPill').style.background = '';
      $('m1StatusPill').style.color = '';
      $('m1StatusPill').style.borderColor = '';
    }, 3500);
  }

  // --------------------------------------------------
  // MODULE 2: BATTERY CUTAWAY
  // --------------------------------------------------
  // Close-up yang ditampilkan di panel samping untuk komponen tertentu.
  const M2_DETAIL = { terminal: 'm2-terminal.jpg', vent: 'm2-tutup-sel.jpg', plates: 'm2-pelat.jpg', separator: 'm2-separator.jpg' };

  function selectM2Part(part, speakIt = false) {
    state.m2Selected = part;
    $$('#m2Foto .bk-chips [data-bpart]').forEach((el) => {
      el.classList.toggle('active', el.dataset.bpart === part);
      el.setAttribute('aria-pressed', String(el.dataset.bpart === part));
    });
    window.BateraiFoto.select($('m2Main'), part);
    const detail = $('m2Detail');
    detail.hidden = !M2_DETAIL[part];
    if (M2_DETAIL[part]) window.BateraiFoto.show(detail, M2_DETAIL[part], `Close-up: ${m2Parts[part].title}`);
    const data = m2Parts[part];
    if (!data) return;
    setText('m2InfoTitle', data.title);
    setText('m2InfoTag', data.tag);
    setHTML('m2InfoText', data.text);
    setHTML('m2InfoPoints', data.points.map((p) => `<li>${p}</li>`).join(''));
    setHTML('m2InfoNote', `<span class="note-icon" aria-hidden="true">&#128269;</span><p>${data.note}</p>`);
    if (speakIt) narratePart(data.title, data.text, data.note);
  }


  function showM2TypePhoto() {
    const slug = { wet: 'basah', mf: 'mf', agm: 'agm' }[state.m2BatteryType];
    const view = state.m2View || 'depan';
    window.BateraiFoto.show($('m2TypePhoto'), `m2-${slug}-${view}.jpg`, `${m2BatteryTypes[state.m2BatteryType].title}, tampak ${view}`);
  }

  function selectM2BatteryType(type, speakIt = false) {
    const d = m2BatteryTypes[type] || m2BatteryTypes.wet;
    state.m2BatteryType = type in m2BatteryTypes ? type : 'wet';

    $$('#batteryTypeBar .scenario-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.btype === state.m2BatteryType);
    });

    showM2TypePhoto();
    setText('m2TypeTag', d.tag);
    const tag = $('m2TypeTag');
    if (tag) tag.className = 'bk-tag ' + d.tagClass;
    setText('m2TypeTitle', d.title);
    setText('m2TypeDesc', d.desc);
    setHTML('m2TypePoints', d.points.map((p) => `<li>${p}</li>`).join(''));
    setHTML('m2TypeNote', `<span class="note-icon" aria-hidden="true">&#128295;</span><p>${d.note}</p>`);
    const table = $('m2TypeTable');
    if (table) table.className = `diag-table type-compare-table hl-${state.m2BatteryType}`;

    if (speakIt) narrate(d.narr);
  }


  // --------------------------------------------------
  // MODULE 3: SIMULATION
  // --------------------------------------------------
  let m3TickId = null;
  let m3LastTick = 0;

  function socToRestVoltage(soc) {
    // Approximate resting voltage for lead-acid 12V
    // 100% ~ 12.7, 75% ~ 12.4, 50% ~ 12.2, 25% ~ 12.0, 10% ~ 11.8
    if (soc >= 100) return 12.7;
    if (soc >= 75) return 12.4 + (soc - 75) * ((12.7 - 12.4) / 25);
    if (soc >= 50) return 12.2 + (soc - 50) * ((12.4 - 12.2) / 25);
    if (soc >= 25) return 12.0 + (soc - 25) * ((12.2 - 12.0) / 25);
    return 11.7 + (soc - 10) * ((12.0 - 11.7) / 15);
  }

  function getM3Voltage() {
    const soc = state.m3Soc;
    const rest = socToRestVoltage(soc);
    switch (state.m3Key) {
      case 'OFF': return rest;
      case 'ACC': return Math.max(10.5, rest - 0.2);
      case 'START': {
        // voltage sag depends on SOC/health
        const sag = soc > 70 ? 1.8 : soc > 40 ? 2.8 : soc > 20 ? 4.0 : 5.2;
        return Math.max(7.5, rest - sag);
      }
      case 'RUN': return soc >= 95 ? 14.1 : 14.3; // charging voltage
      default: return rest;
    }
  }

  function getM3Status() {
    const soc = state.m3Soc;
    const v = getM3Voltage();
    if (state.m3Key === 'START') {
      if (soc < 25) return { text: 'Aki lemah, starter berat', sub: 'Tegangan jatuh besar', cls: 'cond-bad' };
      return { text: 'Starter bekerja (cranking)', sub: 'Arus besar keluar dari aki', cls: 'cond-warn' };
    }
    if (state.m3Key === 'RUN') {
      return { text: 'Sistem pengisian aktif', sub: 'Alternator mengisi aki', cls: 'cond-good' };
    }
    if (state.m3Key === 'ACC') {
      return { text: 'Beban aksesori aktif', sub: 'Aki menyuplai beban kecil', cls: soc < 30 ? 'cond-warn' : 'cond-good' };
    }
    // OFF
    if (soc >= 60) return { text: 'Aki siap / standby', sub: 'Tegangan istirahat normal', cls: 'cond-good' };
    if (soc >= 30) return { text: 'Aki setengah / perlu dicek', sub: 'Sebaiknya isi ulang', cls: 'cond-warn' };
    return { text: 'Aki lemah / kosong', sub: 'Perlu pengisian', cls: 'cond-bad' };
  }

  // Bagian tampilan yang juga berubah selama SOC berjalan.
  function paintM3(v, status) {
    const soc = state.m3Soc;
    const bar = $('simSocBar');
    bar.style.width = Math.max(2, soc) + '%';
    bar.style.background = soc > 60 ? '#22C55E' : soc > 30 ? '#F59E0B' : '#EF4444';
    setText('simVoltValue', v.toFixed(1));
    $('simVoltValue').parentElement.style.color =
      v >= 12.4 || (state.m3Key === 'RUN' && v >= 13.5) ? '#4ADE80' : v >= 12.0 ? '#FBBF24' : '#F87171';
    $('simStatusDot').style.background = status.cls === 'cond-good' ? '#16A34A' : status.cls === 'cond-warn' ? '#D97706' : '#DC2626';
    setText('simStatusText', status.text);
    setText('simStatusSub', status.sub);
  }

  function updateM3UI() {
    const soc = state.m3Soc;
    const v = getM3Voltage();
    const status = getM3Status();

    // key buttons
    $$('#keyButtons .key-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.key === state.m3Key);
    });

    // pill
    setText('m3StatePill', `Kunci: ${state.m3Key}`);
    const pill = $('m3StatePill');
    pill.className = 'pill';
    if (state.m3Key === 'START') { pill.style.background = '#FEF2F2'; pill.style.color = '#B91C1C'; pill.style.borderColor = '#FECACA'; }
    else if (state.m3Key === 'RUN') { pill.style.background = '#ECFDF5'; pill.style.color = '#047857'; pill.style.borderColor = '#BBF7D0'; }
    else if (state.m3Key === 'ACC') { pill.style.background = '#FFFBEB'; pill.style.color = '#B45309'; pill.style.borderColor = '#FDE68A'; }
    else { pill.style.background = ''; pill.style.color = ''; pill.style.borderColor = ''; }

    $('socSlider').value = String(soc);
    setText('socValueLabel', Math.round(soc) + '%');
    setText('simKeyPos', { OFF: 'OFF (LOCK)', RUN: 'RUN (ON)' }[state.m3Key] || state.m3Key);

    const F = window.BateraiFoto;
    const pos = state.m3Key.toLowerCase();
    F.show($('simKey'), `m3-kunci-${pos}.jpg`, `Kunci kontak posisi ${state.m3Key}`, { zoom: false });
    F.show($('simVoltmeter'), 'm4-multimeter.jpg', 'Voltmeter', { zoom: false });
    F.show($('simStarter'), 'm3-starter.jpg', 'Motor starter', { zoom: false });
    F.show($('simBatt'), 'm2-basah-depan.jpg', 'Aki 12V tampak depan', { zoom: false });
    F.show($('simAlt'), 'm3-alternator.jpg', 'Alternator', { zoom: false });

    let voltLabel = 'Tegangan istirahat';
    if (state.m3Key === 'START') voltLabel = 'Tegangan turun saat cranking';
    if (state.m3Key === 'RUN') voltLabel = 'Tegangan pengisian alternator';
    if (state.m3Key === 'ACC') voltLabel = 'Aki menyuplai beban aksesori';
    setText('simVoltLabel', voltLabel);
    paintM3(v, status);

    // Arus dan efek di atas foto
    const flows = { simFlowDischarge: state.m3Key === 'START', simFlowCharge: state.m3Key === 'RUN', simFlowAcc: state.m3Key === 'ACC' };
    Object.entries(flows).forEach(([id, on]) => {
      $(id).classList.toggle('flow-active', on);
      $(id).style.opacity = on ? '1' : '0';
    });
    $('simAccChip').classList.toggle('on', state.m3Key === 'ACC');
    $('simStarterGear').classList.toggle('bk-shake', state.m3Key === 'START');
    $('simAltSymbol').classList.toggle('bk-hum', state.m3Key === 'RUN');
    $('simCrankEffect').classList.toggle('on', state.m3Key === 'START');

    // Info panel
    updateM3Info(v, status);
  }

  function updateM3Info(v, status) {
    const soc = state.m3Soc;
    let title, tag, text, points, note, amp, condClass, condText;
    if (state.m3Key === 'OFF') {
      title = 'Mode OFF (Standby)';
      tag = 'Standby';
      text = 'Saat kunci kontak OFF, tidak ada arus besar yang mengalir. Baterai menyimpan energi kimia. Tegangan istirahat aki sehat sekitar <strong>12.6V</strong> (penuh).';
      points = [
        'Baterai menyimpan energi dalam bentuk energi kimia.',
        'Tegangan istirahat menunjukkan tingkat muatan (SOC) secara umum.',
        'Beban parasit kecil (jam, alarm) tetap ada pada kendaraan nyata.'
      ];
      note = '<strong>Konsep:</strong> Baterai mengubah energi kimia ⇄ energi listrik melalui reaksi antara pelat Pb/PbO₂ dan elektrolit asam sulfat.';
      amp = '0 A (standby)';
      condClass = status.cls; condText = status.text;
    } else if (state.m3Key === 'ACC') {
      title = 'Mode ACC (Aksesori)';
      tag = 'Discharge Ringan';
      text = 'Pada posisi ACC, aki menyuplai listrik untuk beban ringan (radio, aksesoris). Terjadi <strong>discharge</strong> kecil sehingga SOC turun perlahan bila digunakan lama.';
      points = [
        'Arus keluar dari aki ke beban aksesori.',
        'Belum ada pengisian karena mesin belum hidup.',
        'Penggunaan lama saat mesin mati dapat membuat aki lemah.'
      ];
      note = '<strong>Tips:</strong> Hindari menyalakan aksesori lama-lama saat mesin mati.';
      amp = '~5 - 15 A (beban aksesori)';
      condClass = status.cls; condText = status.text;
    } else if (state.m3Key === 'START') {
      title = 'Mode START (Cranking / Discharge)';
      tag = 'Discharge Besar';
      text = 'Saat kunci diputar ke START, aki mengeluarkan <strong>arus besar</strong> ke motor starter. Tegangan akan turun sesaat (voltage drop). Inilah proses <strong>discharge</strong>.';
      points = [
        'Aki → starter: arus besar mengalir untuk memutar mesin.',
        'Tegangan turun sementara saat cranking (normal bila tidak terlalu jatuh).',
        'Jika SOC rendah, tegangan jatuh berlebihan dan starter lemah.'
      ];
      note = '<strong>Amati:</strong> Semakin rendah SOC, semakin besar penurunan tegangan saat START.';
      amp = '~100 - 300 A (starter, sesaat)';
      condClass = status.cls; condText = status.text;
    } else { // RUN
      title = 'Mode RUN (Mesin Hidup / Charging)';
      tag = 'Charging';
      text = 'Saat mesin hidup, alternator menghasilkan listrik. Sebagian untuk beban kendaraan, sebagian untuk <strong>mengisi aki</strong> (charge). Tegangan sistem naik menjadi sekitar <strong>13.8 - 14.4V</strong>.';
      points = [
        'Alternator menyuplai listrik ke sistem kelistrikan.',
        'Arus pengisian mengalir kembali ke aki (SOC naik).',
        'Regulator menjaga tegangan pengisian tetap aman.'
      ];
      note = '<strong>Normal:</strong> Tegangan pengisian umum 13,8–14,4V. Terlalu tinggi/rendah menandakan masalah sistem pengisian.';
      amp = 'Arus pengisian bervariasi (menuju aki)';
      condClass = status.cls; condText = status.text;
    }

    setText('m3InfoTitle', title);
    setText('m3InfoTag', tag);
    // tag color
    const tagEl = $('m3InfoTag');
    tagEl.className = 'part-tag ' + (state.m3Key === 'RUN' ? 'tag-green' : state.m3Key === 'START' ? 'tag-red' : state.m3Key === 'ACC' ? 'tag-amber' : '');
    setHTML('m3InfoText', text);
    setHTML('m3InfoPoints', points.map((p) => `<li>${p}</li>`).join(''));
    setHTML('m3InfoNote', `<span class="note-icon" aria-hidden="true">&#9889;</span><p>${note}</p>`);

    setText('m3MeterVolt', v.toFixed(1) + ' V');
    setText('m3MeterAmp', amp);
    setHTML('m3MeterCond', `<span class="cond-badge ${condClass}">${condText}</span>`);
  }

  function setM3Key(key, speakIt = false) {
    state.m3Key = key;
    updateM3UI();
    startM3Tick();
    if (speakIt) {
      const extra = ` Tegangan terukur saat ini sekitar ${getM3Voltage().toFixed(1)} Volt.`;
      narrate((m3KeyNarration[key] || key) + (key === 'OFF' ? extra : ''));
    }
  }

  function startM3Tick() {
    if (m3TickId) { cancelAnimationFrame(m3TickId); m3TickId = null; }
    m3LastTick = 0;
    if (state.m3Key === 'START' || state.m3Key === 'RUN' || state.m3Key === 'ACC') {
      m3TickId = requestAnimationFrame(m3Tick);
    }
  }

  function m3Tick(ts) {
    if (!m3LastTick) m3LastTick = ts;
    const dt = (ts - m3LastTick) / 1000; // seconds
    if (dt >= 0.2) {
      m3LastTick = ts;
      if (state.m3Key === 'START') {
        // discharge faster
        state.m3Soc = clamp(state.m3Soc - dt * 1.8, 5, 100);
      } else if (state.m3Key === 'RUN') {
        // charge
        state.m3Soc = clamp(state.m3Soc + dt * 1.2, 5, 100);
      } else if (state.m3Key === 'ACC') {
        state.m3Soc = clamp(state.m3Soc - dt * 0.25, 5, 100);
      }
      // update only if still in active mode
      if (state.m3Key === 'START' || state.m3Key === 'RUN' || state.m3Key === 'ACC') {
        // update displays (lightweight)
        $('socSlider').value = String(Math.round(state.m3Soc));
        setText('socValueLabel', Math.round(state.m3Soc) + '%');
        const v = getM3Voltage();
        const status = getM3Status();
        setText('m3MeterVolt', v.toFixed(1) + ' V');
        paintM3(v, status);
        setHTML('m3MeterCond', `<span class="cond-badge ${status.cls}">${status.text}</span>`);
        // stop charging when full
        if (state.m3Key === 'RUN' && state.m3Soc >= 100) {
          state.m3Soc = 100;
          // keep showing RUN but full
        }
      }
    }
    if (state.m3Key === 'START' || state.m3Key === 'RUN' || state.m3Key === 'ACC') {
      m3TickId = requestAnimationFrame(m3Tick);
    }
  }


  // --------------------------------------------------
  // MODULE 4: DIAGNOSIS
  // --------------------------------------------------
  function applyM4Scenario(key, speakIt = false) {
    state.m4Scenario = key;
    const s = m4Scenarios[key];
    if (!s) return;

    $$('#scenarioBar .scenario-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.scenario === key);
    });

    const F = window.BateraiFoto;
    const term = key === 'corrosion' ? 'm4-terminal-korosi.jpg' : 'm4-terminal-bersih.jpg';
    const level = key === 'lowfluid' ? 'm4-level-kurang.jpg' : 'm4-level-normal.jpg';
    F.show($('diagTerminal'), term, key === 'corrosion' ? 'Terminal terkorosi' : 'Terminal bersih');
    F.show($('diagLevel'), level, key === 'lowfluid' ? 'Elektrolit di bawah batas' : 'Level elektrolit normal');
    setText('diagVolt', s.volt + ' V');
    setText('diagStatusText', s.statusText);

    // info
    setText('m4InfoTitle', s.title);
    setText('m4InfoTag', s.tag);
    const tag = $('m4InfoTag');
    tag.className = 'part-tag ' + s.tagClass;
    setText('m4InfoText', s.text);
    setText('m4Gejala', s.gejala);
    setText('m4Penyebab', s.penyebab);
    setText('m4Tindakan', s.tindakan);
    if (speakIt) {
      narrate(`${s.title}. Tegangan terukur ${s.volt} Volt. ${s.text} Tindakan yang disarankan: ${s.tindakan}`);
    }
  }

  // MULTIMETER DIGITAL
  // --------------------------------------------------
  const mmProfiles = {
    'normal_OFF': { v: 12.66, title: 'Tegangan Istirahat Normal', tagText: 'Aki Penuh', tagClass: 'tag-green', color: 'green', text: 'Tegangan istirahat 12,66 V menunjukkan aki terisi penuh (SOC ±100%). Tidak ada beban besar yang bekerja.' },
    'normal_START': { v: 10.45, title: 'Cranking Normal', tagText: 'Starter Kuat', tagClass: 'tag-green', color: 'green', text: 'Saat START tegangan turun ke 10,45 V (masih di atas batas aman ±9,6 V). Aki kuat menyuplai arus starter dan mesin dapat distart dengan baik.' },
    'normal_RUN': { v: 14.22, title: 'Sistem Pengisian Normal', tagText: 'Pengisian Normal', tagClass: 'tag-green', color: 'green', text: 'Saat mesin hidup (RUN), tegangan terukur 14,22 V — berada dalam rentang normal 13,8 sampai 14,4 V. Alternator dan regulator bekerja dengan baik.' },
    'weak_OFF': { v: 11.85, title: 'Aki Kurang Muatan', tagText: 'SOC Rendah', tagClass: 'tag-amber', color: 'amber', text: 'Tegangan istirahat 11,85 V menunjukkan muatan aki sudah rendah (di bawah 25%). Aki perlu diisi ulang dan dicari penyebab kekurangan muatannya.' },
    'weak_START': { v: 7.82, title: 'Tegangan Jatuh Saat START', tagText: 'Aki Tak Kuat Beban', tagClass: 'tag-red', color: 'red', text: 'Saat START tegangan anjlok ke 7,82 V (jauh di bawah ambang aman 9,6 V). Akibatnya starter berputar sangat lambat atau hanya bunyi klik. Lakukan charge dan uji beban aki.' },
    'weak_RUN': { v: 14.05, title: 'Alternator Mengisi, Kapasitas Aki Turun', tagText: 'Kapasitas Aki Turun', tagClass: 'tag-amber', color: 'amber', text: 'Tegangan pengisian terlihat normal (14,05 V), namun kemampuan penyimpanan aki sudah menurun. Aki akan kembali cepat kehabisan muatan setelah mobil diparkir lama.' },
    'corrosion_OFF': { v: 12.61, title: 'Terlihat Normal Saat Istirahat!', tagText: 'Belum Terbukti Sehat', tagClass: 'tag-amber', color: 'amber', text: 'Hati-hati jebakan diagnosis! Saat OFF tegangan tampak normal (12,61 V) karena arus yang mengalir sangat kecil, sehingga hambatan korosi belum memperlihatkan drop tegangan. Lakukan uji saat START!' },
    'corrosion_START': { v: 8.35, title: 'Drop Akibat Korosi Terminal', tagText: 'Hambatan Kontak Tinggi', tagClass: 'tag-red', color: 'red', text: 'Saat START dengan arus besar, tegangan di terminal anjlok ke 8,35 V! Kerak korosi menimbulkan hambatan kontak (resistansi) sehingga terjadi penurunan tegangan (voltage drop) besar tepat di terminal. Bersihkan terminal sebelum memvonis aki rusak.' },
    'corrosion_RUN': { v: 12.52, title: 'Pengisian Terhambat Korosi', tagText: 'Pengisian Terhambat', tagClass: 'tag-red', color: 'red', text: 'Saat RUN tegangan yang sampai ke kutub aki hanya 12,52 V (seharusnya 13,8–14,4 V). Sebagian tegangan alternator terbuang menjadi panas akibat hambatan korosi pada terminal.' }
  };

  function updateMultimeter(speakIt = false) {
    const key = `${state.mmCond}_${state.mmLoad}`;
    const prof = mmProfiles[key] || mmProfiles.normal_OFF;
    const isOl = state.mmProbe === 'loose';
    const isRev = state.mmProbe === 'reverse';

    $$('#mmCondBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.mmcond === state.mmCond));
    $$('#mmLoadBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.mmload === state.mmLoad));
    $$('#mmProbeBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.mmprobe === state.mmProbe));

    let screenTxt, badgeTxt, explain, tagText, tagClass, lcdBg, lcdFg, shortNarr;
    if (isOl) {
      screenTxt = 'OL';
      badgeTxt = 'OL';
      lcdBg = '#FEF3C7';
      lcdFg = '#B45309';
      tagText = 'Sirkuit Terbuka (OL)';
      tagClass = 'tag-amber';
      explain = 'Layar menampilkan OL (overload / open loop) karena probe tidak menempel pada terminal aki sehingga sirkuit pengukuran terbuka. Tempelkan probe dengan kuat langsung ke logam terminal, bukan pada permukaan kerak korosi yang tebal.';
      shortNarr = 'Layar menampilkan O L, artinya sirkuit terbuka karena probe tidak menempel pada terminal. Tempelkan probe merah ke kutub positif dan probe hitam ke kutub negatif dengan kuat.';
    } else {
      const v = isRev ? -prof.v : prof.v;
      const absStr = Math.abs(v).toFixed(2);
      screenTxt = (isRev ? '-' : '') + absStr;
      badgeTxt = (isRev ? '-' : '') + absStr.replace('.', ',') + ' V';
      lcdBg = prof.color === 'green' ? '#DCFCE7' : prof.color === 'amber' ? '#FEF3C7' : '#FEE2E2';
      lcdFg = prof.color === 'green' ? '#14532D' : prof.color === 'amber' ? '#92400E' : '#991B1B';
      if (isRev) {
        tagText = 'Polaritas Terbalik';
        tagClass = 'tag-amber';
        explain = 'Probe terbalik! Tanda minus (-) muncul karena probe merah ditempelkan pada terminal negatif dan probe hitam pada terminal positif. Besarnya tegangan tetap sama. Setelah posisi probe dibenarkan: ' + prof.text;
        shortNarr = `Probe terbalik. Layar menampilkan tanda minus ${absStr} Volt. Besar tegangannya tetap sama, cukup tukar probe merah ke terminal positif dan probe hitam ke terminal negatif.`;
      } else {
        tagText = prof.tagText;
        tagClass = prof.tagClass;
        explain = prof.text;
        shortNarr = `${prof.title}. Tegangan terukur ${absStr} Volt. ${prof.text}`;
      }
    }

    const lcd = $('mmLcdBg');
    lcd.style.background = lcdBg;
    lcd.style.color = lcdFg;
    setText('mmScreenVal', screenTxt);
    setText('mmResultBadge', badgeTxt);
    setText('mmStatusTag', tagText);
    const tag = $('mmStatusTag');
    if (tag) tag.className = 'part-tag ' + tagClass;
    setText('mmExplain', explain);

    const condLabels = { normal: 'Kondisi: Normal', weak: 'Kondisi: Aki Lemah', corrosion: 'Kondisi: Terminal Korosi' };
    setText('mmSvgCondLabel', condLabels[state.mmCond] || condLabels.normal);
    const inset = $('mmInset');
    inset.hidden = state.mmCond !== 'corrosion';
    if (!inset.hidden) window.BateraiFoto.show(inset, 'm4-terminal-korosi.jpg', 'Terminal terkorosi', { zoom: false });

    setText('mmLoadText', state.mmLoad);
    setText('mmLoadSub', state.mmLoad === 'START' ? (state.mmCond === 'normal' ? 'Arus: ~220 A' : 'Arus terhambat')
      : state.mmLoad === 'RUN' ? 'Alternator aktif' : 'Arus: ~0 A');

    window.BateraiFoto.show($('mmBatt'), 'm4-aki-atas.jpg', 'Aki tampak atas dengan kedua terminal', { zoom: false });
    window.BateraiFoto.show($('mmMeter'), 'm4-multimeter.jpg', 'Multimeter digital', { zoom: false });
    window.BateraiRig.setProbes(state.mmProbe);

    state.mmLastNarr = shortNarr;
    if (speakIt) narrate(shortNarr);
  }

  // HYDOMETER / BERAT JENIS
  // --------------------------------------------------
  const hydroProfiles = {
    full: { sg: 1.265, soc: '±100%', tag: 'Muatan Penuh', tagClass: 'tag-green', lcd: '#4ADE80', explain: 'Berat jenis elektrolit 1,265 menunjukkan aki terisi penuh (SOC ±100%). Level cairan normal menutupi seluruh pelat.', narr: 'Aki basah dalam keadaan penuh. Berat jenis elektrolit terbaca satu koma dua enam lima, menunjukkan muatan aki sekitar seratus persen dengan level cairan normal.' },
    mid: { sg: 1.195, soc: '±50%', tag: 'Muatan Setengah', tagClass: 'tag-amber', lcd: '#FBBF24', explain: 'Berat jenis 1,195 menunjukkan muatan sekitar 50%. Sebagian asam sulfat sudah terikat pada pelat sebagai timbal sulfat. Sebaiknya lakukan pengisian (charge) agar timbal sulfat tidak mengkristal.', narr: 'Berat jenis satu koma satu sembilan lima menunjukkan kapasitas muatan sekitar lima puluh persen. Sebaiknya aki diisi ulang agar kristal timbal sulfat tidak mengeras.' },
    low: { sg: 1.125, soc: '±15% (Lemah)', tag: 'Aki Sangat Lemah', tagClass: 'tag-red', lcd: '#F87171', explain: 'Berat jenis turun ke 1,125 karena elektrolit sangat encer akibat discharge dalam. Aki hampir habis dan berisiko sulfatasi permanen. Segera isi ulang menggunakan charger aki.', narr: 'Berat jenis satu koma satu dua lima menunjukkan elektrolit sangat encer, aki sangat lemah atau hampir kosong. Segera lakukan pengisian dengan charger aki untuk mencegah sulfatasi permanen.' },
    lowfluid: { sg: 1.290, soc: 'Tidak valid (level kurang)', tag: 'Waspada: SG Menipu!', tagClass: 'tag-red', lcd: '#F87171', explain: 'Jangan terkecoh! Angka SG 1,290 terlihat tinggi karena air murni menguap sehingga asam sulfat makin pekat — padahal level cairan berada di bawah batas bawah dan sebagian pelat terbuka ke udara. Pelat yang terbuka cepat mengering dan rusak.', narr: 'Hati-hati, angka berat jenis menipu! Terbaca satu koma dua sembilan nol karena air murni menguap sehingga asam sulfat menjadi pekat. Namun level cairan sudah di bawah batas bawah dan pelat terbuka ke udara! Tambahkan air suling atau air aki sampai batas atas, jangan tambah air zuur, lalu isi ulang.' }
  };

  function updateHydrometer(speakIt = false) {
    const isMf = state.hydroType === 'mf';
    const d = hydroProfiles[state.hydroCond] || hydroProfiles.full;

    $$('#hydroTypeBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.hydrotype === state.hydroType));
    $$('#hydroCondBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.hydrocond === state.hydroCond));

    const tag = $('hydroStatusTag');
    let narr;

    const F = window.BateraiFoto;
    const big = $('hydroBigSg');
    F.show($('hydroTool'), 'm4-hydrometer.jpg', 'Hydrometer');
    $('hydroBlockSign').hidden = !isMf;
    // Penanda pada skala gambar: 1,100 di 50,7% dan 1,300 di 82,9% tinggi gambar
    const mark = $('hydroMark');
    mark.hidden = isMf;
    mark.style.top = `${50.7 + ((d.sg - 1.1) / 0.2) * 32.2}%`;
    mark.style.borderColor = d.lcd;
    if (isMf) {
      F.show($('hydroCell'), 'm2-mf-atas.jpg', 'Aki MF tampak atas, sel tertutup rapat');
      setText('hydroCellCap', 'Aki MF (sel tertutup)');
      big.style.color = '#F87171';
      big.textContent = 'N/A';
      setText('hydroSg', '—');
      setText('hydroSoc', '—');
      if (tag) { tag.className = 'part-tag tag-red'; tag.textContent = 'Tidak Bisa Diukur'; }
      setText('hydroExplain', 'Aki MF memiliki tutup sel tertutup rapat (sealed) tanpa lubang pengisian. Sampel elektrolit tidak dapat diambil sehingga berat jenis (SG) tidak bisa diukur dengan hydrometer. Gunakan indikator mata aki (bila ada), pengukuran tegangan multimeter, dan uji beban (load test).');
      narr = 'Pengukuran ditolak! Aki M F memiliki tutup sel tertutup rapat sehingga hidrometer tidak bisa masuk ke sel dan berat jenis elektrolit tidak dapat diukur. Gunakan indikator mata aki, pengukuran tegangan multimeter, atau uji beban.';
    } else {
      const low = state.hydroCond === 'lowfluid';
      F.show($('hydroCell'), low ? 'm4-level-kurang.jpg' : 'm4-level-normal.jpg', low ? 'Elektrolit di bawah batas' : 'Level elektrolit normal');
      setText('hydroCellCap', 'Level elektrolit');
      const sgText = d.sg.toFixed(3).replace('.', ',');
      setText('hydroSg', sgText);
      setText('hydroSoc', d.soc);
      big.style.color = d.lcd;
      big.textContent = sgText;
      if (tag) { tag.className = 'part-tag ' + d.tagClass; tag.textContent = d.tag; }
      setText('hydroExplain', d.explain);
      narr = d.narr;
    }

    state.hydroLastNarr = narr;
    if (speakIt) narrate(narr);
  }

  // STUDI KASUS DIAGNOSIS
  // --------------------------------------------------
  function renderCaseTabs() {
    const bar = $('caseTabBar');
    if (!bar) return;
    bar.innerHTML = '';
    diagnosisCases.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scenario-btn case-tab-btn' + (i === state.caseIndex ? ' active' : '') + (state.caseSolved.has(i) ? ' solved' : '');
      btn.dataset.caseIdx = String(i);
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(i === state.caseIndex));
      btn.innerHTML = `<span>${c.short}</span>${state.caseSolved.has(i) ? '<span class="case-check" aria-label="Kasus tuntas">&#10003;</span>' : ''}`;
      btn.addEventListener('click', () => selectCase(i, true));
      bar.appendChild(btn);
    });
  }

  function updateCaseScoreBadge() {
    const best = Math.max(state.caseBest, state.caseSolved.size);
    const txt = `Kasus tuntas: ${state.caseSolved.size}/4` + (best > 0 ? ` • Terbaik: ${best}/4` : '');
    setText('caseScoreBadge', txt);
  }

  function renderCase() {
    const idx = state.caseIndex;
    const c = diagnosisCases[idx];
    if (!c) return;
    const sel = state.caseAnswers[idx];
    const checked = !!state.caseChecked[idx];
    const isSolved = state.caseSolved.has(idx);
    const isRight = sel === c.answer;

    setText('caseVehicle', c.vehicle);
    setText('caseTitle', `${idx + 1}. ${c.title}`);
    setText('caseGejala', c.gejala);
    setHTML('caseDataRows', c.data.map((row) => `<tr><th>${row[0]}</th><td>${row[1]}</td></tr>`).join(''));

    const letters = ['A', 'B', 'C', 'D'];
    setHTML('caseOptions', c.options.map((opt, oi) => `
      <button type="button" class="case-option-btn" data-oi="${oi}" ${isSolved ? 'disabled' : ''}>
        <span class="case-opt-letter">${letters[oi]}</span>
        <span class="case-opt-text">${opt}</span>
      </button>
    `).join(''));

    $$('#caseOptions .case-option-btn').forEach((btn) => {
      const oi = Number(btn.dataset.oi);
      btn.classList.toggle('selected', sel === oi);
      btn.classList.toggle('correct', checked && oi === c.answer);
      btn.classList.toggle('wrong', checked && sel === oi && oi !== c.answer);
      btn.addEventListener('click', () => {
        state.caseAnswers[idx] = oi;
        renderCase();
        narrate(`Pilihan ${letters[oi]}. ${c.options[oi]}`);
      });
    });

    const fb = $('caseFeedback');
    if (fb) {
      if (!checked) {
        fb.className = 'case-feedback';
        fb.innerHTML = '';
      } else {
        fb.className = 'case-feedback show ' + (isRight ? 'ok' : 'bad');
        fb.innerHTML = `
          <div class="case-fb-title">${isRight ? '&#10003; Diagnosis Tepat!' : '&#10007; Diagnosis Belum Tepat'}</div>
          <p><strong>Pembahasan:</strong> ${c.explain}</p>
          <p class="case-fb-action"><strong>Tindakan servis yang disarankan:</strong> ${c.action}</p>
          ${!isRight ? '<p class="case-fb-retry">Silakan pilih jawaban lain di atas lalu tekan <strong>Periksa Diagnosis</strong> kembali.</p>' : ''}
        `;
      }
    }

    const chkBtn = $('btnCaseCheck');
    if (chkBtn) {
      chkBtn.disabled = isSolved;
      chkBtn.textContent = isSolved ? 'Kasus Tuntas ✓' : (checked ? 'Periksa Ulang Diagnosis' : 'Periksa Diagnosis');
    }
    updateCaseScoreBadge();
  }

  function selectCase(i, speakIt = false) {
    state.caseIndex = ((i % diagnosisCases.length) + diagnosisCases.length) % diagnosisCases.length;
    renderCaseTabs();
    renderCase();
    updateSummaryUI();
    if (speakIt) {
      const c = diagnosisCases[state.caseIndex];
      narrate(`${c.short}. ${c.title}. Keluhan pelanggan: ${c.gejala} Silakan periksa data pemeriksaan di layar dan pilih diagnosis yang tepat.`);
    }
  }

  function checkCase() {
    const idx = state.caseIndex;
    const c = diagnosisCases[idx];
    const sel = state.caseAnswers[idx];
    const fb = $('caseFeedback');
    if (sel === undefined) {
      if (fb) {
        fb.className = 'case-feedback show warn';
        fb.innerHTML = '<p>Pilih salah satu jawaban diagnosis terlebih dahulu sebelum menekan tombol Periksa.</p>';
      }
      narrate('Silakan pilih salah satu jawaban diagnosis terlebih dahulu.');
      return;
    }

    state.caseChecked[idx] = true;
    const ok = sel === c.answer;
    if (ok) {
      state.caseSolved.add(idx);
      state.guideTrack.caseSolvedNow.add(idx);
    } else {
      state.caseSolved.delete(idx);
    }

    state.caseBest = Math.max(state.caseBest, state.caseSolved.size);
    try { localStorage.setItem('bateraiCaseBest', String(state.caseBest)); } catch (_) {}
    saveCaseSolvedState();

    renderCaseTabs();
    renderCase();
    updateSummaryUI();
    evaluateGuideTasks();

    narrate(`${ok ? 'Benar! Diagnosis kamu tepat.' : 'Belum tepat.'} Pembahasan: ${c.explain} Tindakan servis: ${c.action}`);
  }

  function narrateCurrentCase() {
    const c = diagnosisCases[state.caseIndex];
    const letters = ['A', 'B', 'C', 'D'];
    const dataTxt = c.data.map((r) => `${r[0]}: ${r[1]}`).join('. ');
    const optsTxt = c.options.map((o, i) => `Pilihan ${letters[i]}: ${o}`).join('. ');
    narrate(`${c.short}, ${c.title}. Kendaraan: ${c.vehicle}. Keluhan pelanggan: ${c.gejala} Hasil pemeriksaan: ${dataTxt}. Pilihan jawaban: ${optsTxt}`, true);
  }

  function resetCaseActivity(speakIt = false) {
    state.caseAnswers = {};
    state.caseChecked = {};
    state.caseSolved.clear();
    state.guideTrack.caseSolvedNow.clear();
    saveCaseSolvedState();
    selectCase(0, false);
    updateSummaryUI();
    if (speakIt) narrate('Latihan studi kasus diulang. Keempat kasus dapat dikerjakan kembali, sedangkan skor terbaik tetap disimpan.');
  }


  // --------------------------------------------------
  // MODULE 5: ORDERING
  // --------------------------------------------------
  const orderCorrect = {
    remove: ['off', 'neg', 'pos'],
    install: ['check', 'pos', 'neg']
  };

  function getOrderState(group) {
    return group === 'remove' ? state.orderRemove : state.orderInstall;
  }
  function setOrderState(group, arr) {
    if (group === 'remove') state.orderRemove = arr;
    else state.orderInstall = arr;
  }

  function renderOrder(group) {
    const slotsId = group === 'remove' ? 'orderRemoveSlots' : 'orderInstallSlots';
    const poolId = group === 'remove' ? 'orderRemovePool' : 'orderInstallPool';
    const feedbackId = group === 'remove' ? 'orderRemoveFeedback' : 'orderInstallFeedback';
    const arr = getOrderState(group);
    const correct = orderCorrect[group];

    const slots = $$('#' + slotsId + ' .order-slot');
    slots.forEach((slot, i) => {
      const textEl = slot.querySelector('.slot-text');
      const step = arr[i];
      slot.classList.remove('filled', 'correct', 'wrong');
      if (step) {
        const chip = document.querySelector(`#${poolId} .order-chip[data-step="${step}"]`);
        textEl.textContent = chip ? chip.textContent : step;
        slot.classList.add('filled');
        // mark correct/wrong only when complete
        if (arr.length === correct.length) {
          slot.classList.add(step === correct[i] ? 'correct' : 'wrong');
        }
      } else {
        textEl.textContent = 'Pilih langkah...';
      }
    });

    // chips
    $$('#' + poolId + ' .order-chip').forEach((chip) => {
      const used = arr.includes(chip.dataset.step);
      chip.classList.toggle('used', used);
      chip.disabled = used || arr.length >= correct.length;
    });

    const done = arr.length === correct.length && arr.every((s, i) => s === correct[i]);
    const photos = $(group === 'remove' ? 'orderRemovePhotos' : 'orderInstallPhotos');
    photos.hidden = !done;
    if (done) {
      const F = window.BateraiFoto;
      const ids = group === 'remove' ? ['k3RemoveNeg', 'k3RemovePos'] : ['k3InstallPos', 'k3InstallNeg'];
      ids.forEach((id) => {
        const neg = id.endsWith('Neg');
        F.show($(id), neg ? 'm5-lepas-negatif.jpg' : 'm5-lepas-positif.jpg', neg ? 'Terminal negatif' : 'Terminal positif');
      });
    }

    // feedback
    const fb = $(feedbackId);
    fb.className = 'order-feedback';
    if (arr.length === 0) {
      fb.textContent = '';
    } else if (arr.length < correct.length) {
      fb.textContent = `Langkah ${arr.length} dari ${correct.length} dipilih.`;
    } else {
      const ok = arr.every((s, i) => s === correct[i]);
      if (ok) {
        fb.textContent = 'Benar! Urutan sudah tepat.';
        fb.classList.add('ok');
      } else {
        fb.textContent = 'Belum tepat. Coba perhatikan prinsip keselamatan lalu tekan Reset urutan.';
        fb.classList.add('bad');
      }
    }
    updateSummaryUI();
  }

  // --------------------------------------------------
  // MODULE 5: SIMULASI RISIKO K3
  // --------------------------------------------------
  function showK3Photos() {
    const F = window.BateraiFoto;
    F.show($('k3Photo'), 'm5-aki-terpasang.jpg', 'Aki terpasang dengan penyangga logam', { zoom: false });
    F.show($('k3Gloves'), 'm5-sarung-tangan.jpg', 'Sarung tangan pelindung');
    F.show($('k3Goggles'), 'm5-kacamata.jpg', 'Kacamata pelindung');
    F.show($('k3Tool'), 'm5-kunci-pas.jpg', 'Kunci pas');
    $$('#k3SimStage .k3-cut').forEach((el) => {
      if (el.childNodes.length) return;
      const img = new Image();
      img.alt = el.dataset.label;
      el.textContent = `${el.dataset.label}: ${el.dataset.file}`;
      img.onload = () => { el.textContent = ''; el.classList.add('has-photo'); el.appendChild(img); };
      img.src = `assets/foto/${el.dataset.file}`;
    });
  }

  function setK3Sim(key, speakIt = false) {
    const d = k3SimScenarios[key] || k3SimScenarios.safe;
    state.k3Sim = (key in k3SimScenarios) ? key : 'safe';
    const k = state.k3Sim;

    $$('#k3SimBar .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.k3sim === k));

    const badge = $('k3SimBadge');
    if (badge) { badge.textContent = d.badge; badge.className = 'part-tag ' + d.badgeClass; }

    showK3Photos();
    const stage = $('k3SimStage');
    stage.dataset.sim = k;
    stage.classList.toggle('key-on', !!d.keyOn);
    setText('k3KeyText', d.keyOn ? 'Kunci ON' : 'Kunci OFF');
    setText('k3BattStateText', d.battText);

    const dangerLabels = {
      posFirst: 'HUBUNG SINGKAT KE MASSA BODI!',
      toolBridge: 'KORSLETING LANGSUNG (+) KE (-)!',
      hydrogen: 'LETUSAN GAS HIDROGEN (H₂)!'
    };
    setText('k3DangerText', dangerLabels[k] || '');

    setText('k3SimTitle', d.title);
    const tag = $('k3SimTag');
    if (tag) { tag.className = 'part-tag ' + d.tagClass; tag.textContent = d.tag; }
    setText('k3SimText', d.text);
    setHTML('k3SimPrevent', `<span class="note-icon" aria-hidden="true">&#128737;&#65039;</span><p>${d.prevent}</p>`);

    stage.classList.remove('anim-play');
    void stage.offsetWidth;
    stage.classList.add('anim-play');

    if (speakIt) narrate(d.narr);
  }

  // --------------------------------------------------
  // MODULE 5: QUIZ (BANK SOAL 12 + ACAK SOAL/OPSI)
  // --------------------------------------------------
  function shuffleCopy(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  let quizTimerId = null;

  function stopQuizTimer() {
    if (quizTimerId) { window.clearInterval(quizTimerId); quizTimerId = null; }
  }

  function formatTimeMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function updateQuizTimerBadge() {
    const badge = $('quizTimerBadge');
    if (!badge) return;
    if (state.quizMode !== 'exam' || state.quizTimeLimit <= 0) {
      badge.style.display = 'none';
      return;
    }
    badge.style.display = '';
    if (state.quizChecked) {
      badge.classList.remove('urgent');
      badge.textContent = 'Tersisa ' + formatTimeMMSS(state.quizRemaining);
      return;
    }
    badge.textContent = formatTimeMMSS(state.quizRemaining);
    badge.classList.toggle('urgent', state.quizRemaining <= 60);
  }

  function startQuizTimer() {
    stopQuizTimer();
    updateQuizTimerBadge();
    if (state.quizMode !== 'exam' || state.quizTimeLimit <= 0 || state.quizChecked) return;
    quizTimerId = window.setInterval(() => {
      if (state.quizMode !== 'exam' || state.quizChecked) { stopQuizTimer(); return; }
      state.quizRemaining = Math.max(0, state.quizRemaining - 1);
      updateQuizTimerBadge();
      if (state.quizRemaining <= 0) {
        stopQuizTimer();
        checkQuiz(true);
      }
    }, 1000);
  }

  function examInProgress() {
    return state.quizMode === 'exam' && !state.quizChecked;
  }

  function syncQuizModeUI(startTimer = true) {
    const isExam = state.quizMode === 'exam';
    // Kunci pengaturan soal & waktu selama ujian belum dikumpulkan agar jawaban/waktu tidak ter-reset
    const locked = examInProgress();
    const lockMsg = locked ? 'Kumpulkan jawaban ujian terlebih dahulu sebelum mengubah pengaturan soal dan waktu.' : '';
    ['quizCountSel', 'quizShuffleChk', 'btnShuffleQuiz', 'quizTimeSel'].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.disabled = locked;
      el.title = lockMsg;
    });
    const modeSel = $('quizModeSel');
    if (modeSel) modeSel.value = state.quizMode;
    const timeField = $('quizTimeField');
    if (timeField) timeField.style.display = isExam ? 'inline-flex' : 'none';
    const timeSel = $('quizTimeSel');
    if (timeSel) timeSel.value = String(state.quizTimeLimit);

    const chkBtn = $('btnCheckQuiz');
    if (chkBtn) chkBtn.textContent = isExam ? 'Kumpulkan Jawaban' : 'Periksa Jawaban';

    const n = state.activeQuiz.length || state.quizCount || 5;
    if (!state.quizChecked) {
      setText('quizScoreBadge', isExam ? 'Belum dikumpulkan' : `Skor: 0/${n}`);
    }
    setText('quizSubLabel', isExam
      ? `${n} soal dari bank 12 soal • Mode Ujian: jawaban dapat diubah sebelum dikumpulkan (skala 100)`
      : `${n} soal dari bank 12 soal • Mode Latihan: pembahasan tampil setelah jawaban diperiksa`);

    if (startTimer) {
      if (isExam && !state.quizChecked) startQuizTimer();
      else { stopQuizTimer(); updateQuizTimerBadge(); }
    } else {
      updateQuizTimerBadge();
    }
  }

  function buildQuizSet(count, shuffle, speakIt = false, keepDetails = false) {
    stopQuizTimer();
    const n = clamp(Number(count) || 5, 1, quizBank.length);
    const doShuffle = !!shuffle;
    let pool = quizBank.map((q) => ({
      id: q.id, topic: q.topic, q: q.q,
      options: q.options.slice(), answer: q.answer, explain: q.explain
    }));

    if (doShuffle) pool = shuffleCopy(pool);
    let chosen = pool.slice(0, n);

    if (doShuffle) {
      chosen = chosen.map((q) => {
        const pairs = q.options.map((opt, i) => ({ opt, isAns: i === q.answer }));
        const mixed = shuffleCopy(pairs);
        return {
          id: q.id, topic: q.topic, q: q.q, explain: q.explain,
          options: mixed.map((p) => p.opt),
          answer: mixed.findIndex((p) => p.isAns)
        };
      });
    }

    state.quizCount = n;
    state.quizShuffle = doShuffle;
    state.activeQuiz = chosen;
    state.quizAnswers = {};
    state.quizChecked = false;
    state.quizRemaining = state.quizTimeLimit;
    if (!keepDetails) {
      state.quizDetails = [];
      state.quizDetailsMode = null;
      saveQuizDetailsState();
    }

    const countSel = $('quizCountSel');
    if (countSel) countSel.value = String(n);
    const shufChk = $('quizShuffleChk');
    if (shufChk) shufChk.checked = doShuffle;

    const result = $('quizResult');
    if (result) { result.className = 'quiz-result'; result.textContent = ''; }
    const chkBtn = $('btnCheckQuiz');
    if (chkBtn) chkBtn.disabled = false;

    renderQuiz();
    syncQuizModeUI(true);

    if (speakIt) {
      const prefix = doShuffle ? `Soal dan pilihan jawaban diacak, ${n} soal. ` : `Kuis diatur ${n} soal. `;
      narrate(prefix + (state.quizMode === 'exam'
        ? 'Mode ujian. Jawaban dapat kamu ubah sebelum dikumpulkan. Pembahasan baru muncul setelah tombol Kumpulkan Jawaban ditekan atau waktu habis.'
        : 'Mode latihan. Pembahasan langsung ditampilkan setelah kamu menekan tombol Periksa Jawaban.'));
    }
  }

  function renderQuiz() {
    const container = $('quizContainer');
    if (!container) return;
    const list = state.activeQuiz.length ? state.activeQuiz : quizBank.slice(0, state.quizCount || 5);

    container.innerHTML = list.map((q, qi) => {
      const options = q.options.map((opt, oi) => `
        <label class="quiz-option" data-q="${qi}" data-o="${oi}">
          <input type="radio" name="q${qi}" value="${oi}" ${state.quizAnswers[qi] === oi ? 'checked' : ''} ${state.quizChecked ? 'disabled' : ''} />
          <span class="quiz-option-label">${opt}</span>
        </label>
      `).join('');
      return `
        <div class="quiz-question" id="quizQ${qi}">
          <p class="quiz-q-text"><span class="quiz-q-num">${qi + 1}.</span>${q.q}</p>
          <div class="quiz-q-meta">
            <span class="quiz-topic-tag">${q.topic}</span>
            <button type="button" class="quiz-read-btn" data-read-q="${qi}" title="Bacakan soal dan pilihan jawaban">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>
              <span>Bacakan soal</span>
            </button>
          </div>
          <div class="quiz-options">${options}</div>
          <div class="quiz-explanation" id="quizExp${qi}"><strong>Pembahasan:</strong> ${q.explain}</div>
        </div>
      `;
    }).join('');

    $$('#quizContainer input[type="radio"]').forEach((input) => {
      input.addEventListener('change', (e) => {
        const name = e.target.name;
        const qi = Number(name.replace('q', ''));
        state.quizAnswers[qi] = Number(e.target.value);
      });
    });
    $$('#quizContainer .quiz-read-btn').forEach((btn) => {
      if (!narasi || !narasi.supported) {
        btn.disabled = true;
        btn.title = 'Browser ini tidak mendukung narasi suara';
        return;
      }
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.readQ);
        narasi.setEnabled(true);
        speakQuizQuestion(qi);
      });
    });
  }

  function checkQuiz(autoSubmitted = false) {
    if (state.quizChecked) return;
    const isAuto = autoSubmitted === true;
    const list = state.activeQuiz.length ? state.activeQuiz : quizBank.slice(0, 5);
    const total = list.length || 1;
    const isExam = state.quizMode === 'exam';
    let score = 0;
    let unanswered = 0;
    const details = [];

    list.forEach((q, qi) => {
      const selected = state.quizAnswers[qi];
      if (selected === undefined) unanswered++;
      const isCorrect = selected === q.answer;
      if (isCorrect) score++;

      const questionEl = $('quizQ' + qi);
      if (questionEl) {
        questionEl.querySelectorAll('input[type="radio"]').forEach((r) => { r.disabled = true; });
        questionEl.querySelectorAll('.quiz-option').forEach((optEl) => {
          optEl.classList.remove('correct', 'wrong', 'show-correct');
          const oi = Number(optEl.dataset.o);
          if (selected !== undefined && oi === selected) {
            optEl.classList.add(isCorrect ? 'correct' : 'wrong');
          }
          if (oi === q.answer) optEl.classList.add('show-correct');
        });
      }
      const exp = $('quizExp' + qi);
      if (exp) exp.classList.add('show');

      details.push({
        topic: q.topic,
        q: q.q,
        correct: isCorrect,
        rightText: q.options[q.answer],
        userText: selected !== undefined ? q.options[selected] : '(Belum dijawab)'
      });
    });

    state.quizChecked = true;
    state.quizDetails = details;
    state.quizDetailsMode = isExam ? 'exam' : 'practice';
    saveQuizDetailsState();

    const pct = Math.round((score / total) * 100);
    const result = $('quizResult');
    const chkBtn = $('btnCheckQuiz');

    if (isExam) {
      stopQuizTimer();
      updateQuizTimerBadge();
      state.lastExamScore = pct;
      state.guideFlags.m5_exam = true;
      state.bestExamScore = state.bestExamScore !== null ? Math.max(state.bestExamScore, pct) : pct;
      try {
        localStorage.setItem('bateraiExamLast', String(state.lastExamScore));
        localStorage.setItem('bateraiExamBest', String(state.bestExamScore));
      } catch (_) {}
      setText('quizScoreBadge', `Nilai: ${pct}/100`);

      if (result) {
        result.className = 'quiz-result';
        const head = isAuto ? 'Waktu ujian habis — jawaban dikumpulkan otomatis. ' : 'Jawaban ujian telah dikumpulkan. ';
        let msg;
        if (pct >= 85) {
          result.classList.add('ok');
          msg = `Nilai ujian kamu ${pct} (skala 100, jawaban benar ${score} dari ${total}). Sangat baik! Kamu menguasai materi baterai kendaraan ringan dengan sangat baik.`;
        } else if (pct >= 70) {
          result.classList.add('mid');
          msg = `Nilai ujian kamu ${pct} (skala 100, jawaban benar ${score} dari ${total}). Hasil yang baik — pelajari kembali pembahasan pada soal yang belum tepat.`;
        } else {
          result.classList.add('bad');
          msg = `Nilai ujian kamu ${pct} (skala 100, jawaban benar ${score} dari ${total}). Belum mencapai target ketuntasan — baca pembahasan di bawah, ulangi materi, lalu coba ujian lagi.`;
        }
        msg += ` Nilai terbaikmu: ${state.bestExamScore}.`;
        if (unanswered > 0) msg += ` Catatan: ada ${unanswered} soal yang belum terjawab.`;
        result.textContent = head + msg;
        narrate(head + msg);
      }
    } else {
      state.lastQuizScore = score;
      state.lastQuizTotal = total;
      state.guideFlags.m5_quiz = true;
      setText('quizScoreBadge', `Skor: ${score}/${total}`);
      try {
        localStorage.setItem('bateraiQuizScore', String(score));
        localStorage.setItem('bateraiQuizTotal', String(total));
      } catch (_) {}

      if (result) {
        result.className = 'quiz-result';
        let msg;
        if (score === total) {
          msg = `Bagus sekali! Semua jawaban benar (${score}/${total}, 100%). Kamu sudah memahami materi baterai kendaraan ringan dengan sangat baik.`;
          result.classList.add('ok');
        } else if (pct >= 70) {
          msg = `Cukup baik! Skor kamu ${score} dari ${total} (${pct}%). Baca kembali pembahasan pada soal yang belum tepat.`;
          result.classList.add('mid');
        } else {
          msg = `Skor kamu ${score} dari ${total} (${pct}%). Yuk pelajari ulang modul yang berkaitan lalu coba kuis lagi.`;
          result.classList.add('bad');
        }
        if (unanswered > 0) msg += ` Catatan: masih ada ${unanswered} soal yang belum dijawab.`;
        result.textContent = msg;
        narrate(msg);
      }
    }

    if (chkBtn) chkBtn.disabled = true;
    syncQuizModeUI(false);
    updateSummaryUI();
    evaluateGuideTasks();
  }

  function resetQuiz(speakIt = false) {
    stopQuizTimer();
    state.quizAnswers = {};
    state.quizChecked = false;
    state.quizRemaining = state.quizTimeLimit;
    state.quizDetails = [];
    state.quizDetailsMode = null;
    saveQuizDetailsState();
    const result = $('quizResult');
    if (result) { result.className = 'quiz-result'; result.textContent = ''; }
    const chkBtn = $('btnCheckQuiz');
    if (chkBtn) chkBtn.disabled = false;
    renderQuiz();
    syncQuizModeUI(true);
    if (speakIt) {
      narrate(state.quizMode === 'exam'
        ? 'Soal ujian diulang dari awal dan waktu pengerjaan diatur ulang penuh. Silakan kerjakan.'
        : 'Jawaban kuis direset untuk soal yang sama. Silakan kerjakan ulang.');
    }
  }

  // --------------------------------------------------
  // TOAST NOTIFIKASI VISUAL (tidak memotong narasi)
  // --------------------------------------------------
  let toastTimer = null;
  function showToast(title, msg, type = 'ok') {
    const box = $('appToast');
    if (!box) return;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    setText('appToastTitle', title);
    setText('appToastMsg', msg);
    box.className = 'app-toast ' + (type === 'warn' ? 'warn' : type === 'info' ? 'info' : 'ok');
    box.hidden = false;
    void box.getBoundingClientRect();
    box.classList.add('visible');
    toastTimer = setTimeout(() => {
      box.classList.remove('visible');
      toastTimer = setTimeout(() => {
        if (!box.classList.contains('visible')) box.hidden = true;
      }, 320);
    }, 4200);
  }

  // --------------------------------------------------
  // LOAD TEST (UJI BEBAN / CCA) — MODUL 4
  // --------------------------------------------------
  let ltRafId = null;
  let ltStartTs = 0;
  const LT_REAL_SECONDS = 4; // 10 detik simulasi dipercepat menjadi ±4 detik nyata

  const ltProfiles = {
    good: {
      label: 'Aki Baik', battSub: '600 CCA • SOH ±100%', v0: 12.66, drop0: 1.55, slope: 0.085, tau: 14,
      pass: true, verdict: 'LULUS',
      tagText: 'LULUS — Aki Kuat', tagClass: 'tag-green', color: '#16A34A',
      note: 'LULUS: Tegangan bertahan di atas batas 9,6 V.',
      explain: 'LULUS! Aki dalam kondisi baik (SOH ±100%). Saat dibebani arus besar 300 A, tegangan turun cepat dari 12,66 V ke sekitar 11,1 V lalu turun perlahan dan berakhir pada 10,26 V — masih di atas batas minimum 9,6 V. Kapasitas dan kondisi internal pelat aki mampu menyuplai arus starter yang besar.',
      narr: 'Hasil uji beban aki baik: LULUS. Tegangan minimum tercatat 10.26 volt, masih jauh di atas batas minimum 9.6 volt. Aki ini mampu menyuplai arus besar ke motor starter dengan baik.'
    },
    weak: {
      label: 'Aki Lemah / Sulfatasi', battSub: 'SOH ±55% • Sulfatasi', v0: 12.36, drop0: 1.95, slope: 0.22, tau: 14,
      pass: false, verdict: 'GAGAL (LEMAH)',
      tagText: 'Tidak Lulus — Aki Lemah', tagClass: 'tag-red', color: '#EA580C',
      note: 'GAGAL: Kurva menembus batas minimum 9,6 V.',
      explain: 'TIDAK LULUS (Aki Lemah / Sulfatasi). Pada 2 detik pertama tegangan masih sempat di atas 10 V, namun karena kristal timbal sulfat (PbSO₄) mengeras pada pelat, hambatan internal membesar dan kemampuan mengalirkan arus terus merosot. Kurva menembus batas 9,6 V sekitar detik ke-4 dan berakhir pada 8,21 V. Inilah mengapa aki lemah bisa membuat lampu tampak terang saat OFF tetapi starter tidak kuat berputar.',
      narr: 'Hasil uji beban aki lemah: TIDAK LULUS. Tegangan menembus batas aman 9.6 volt sekitar detik ke empat dan berakhir di 8.21 volt pada detik kesepuluh. Penyebab umumnya sulfatasi atau muatan rendah. Isi ulang aki lalu uji kembali; bila tetap menembus batas, aki perlu diganti.'
    },
    bad: {
      label: 'Rusak Berat', battSub: 'SOH <20% • Rusak', v0: 11.85, drop0: 4.6, slope: 0.11, tau: 14,
      pass: false, verdict: 'GAGAL BERAT',
      tagText: 'Gagal Berat — Aki Rusak', tagClass: 'tag-red', color: '#DC2626',
      note: 'GAGAL BERAT: Tegangan anjlok jauh di bawah batas.',
      explain: 'GAGAL BERAT! Baru diberi beban 300 A sepersekian detik, tegangan langsung anjlok drastis ke sekitar 7 V dan terus merosot hingga 6,15 V — jauh di bawah batas 9,6 V. Ini menandakan kerusakan internal berat seperti massa aktif pelat yang rontok, sambungan sel memiliki hambatan sangat tinggi, atau sulfatasi ekstrem. Gejala di kendaraan: starter hanya berbunyi klik atau tidak bergerak meskipun tegangan kosong sempat terbaca 11,85 V. Aki harus diganti.',
      narr: 'Hasil uji beban aki rusak berat: GAGAL BERAT. Tegangan langsung anjlok begitu beban 300 ampere dihubungkan dan hanya tersisa 6.15 volt di akhir pengujian. Aki tidak mampu lagi memutar motor starter dan harus diganti.'
    }
  };

  const LT_DEFAULT_EXPLAIN = 'Pengukuran tegangan istirahat saja tidak menjamin aki kuat. Load tester membebani aki dengan arus besar (umumnya setengah CCA atau ±3× kapasitas Ah, di sini disimulasikan 300 A) selama 10–15 detik. Aki baik mampu mempertahankan tegangan minimal di atas 9,6 V.';

  function fmtID(num, dec = 2) {
    return Number(num).toFixed(dec).replace('.', ',');
  }

  function ltVoltageAt(t, prof) {
    return prof.v0 - prof.drop0 * (1 - Math.exp(-t * prof.tau)) - prof.slope * t;
  }
  function ltX(t) { return 198 + t * 24.8; }
  function ltY(v) { return Math.max(82, Math.min(212, 212 - (v - 6) * 16.25)); }

  function renderLoadTestFrame(simT, v, isFinal, prof) {
    const setAttr = (id, name, val) => { const el = $(id); if (el) el.setAttribute(name, String(val)); };
    const steps = Math.max(2, Math.ceil(simT * 12));
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const ti = simT * (i / steps);
      const vi = ltVoltageAt(ti, prof);
      d += (i === 0 ? 'M' : 'L') + ltX(ti).toFixed(1) + ' ' + ltY(vi).toFixed(1) + ' ';
    }
    const lineColor = isFinal ? prof.color : '#2563EB';
    setAttr('ltChartPath', 'd', d.trim());
    setAttr('ltChartPath', 'stroke', lineColor);
    setAttr('ltChartDot', 'cx', ltX(simT).toFixed(1));
    setAttr('ltChartDot', 'cy', ltY(v).toFixed(1));
    setAttr('ltChartDot', 'fill', lineColor);
    setAttr('ltCursorLine', 'x1', ltX(simT).toFixed(1));
    setAttr('ltCursorLine', 'x2', ltX(simT).toFixed(1));
    setAttr('ltCursorLine', 'opacity', simT > 0.01 ? 1 : 0);

    setText('ltTimeVal', fmtID(simT, 1) + ' dtk');
    setText('ltVoltVal', fmtID(v, 2) + ' V');
    setColor('ltVoltVal', (simT > 0.05 && v < 9.6) ? '#FCA5A5' : '');
    setText('ltAmpLabel', simT > 0.01 ? 'Beban: 300 A' : 'Beban: 0 A');
    setColor('ltAmpLabel', simT > 0.01 ? '#FCA5A5' : '');

    const heat = Math.min(1, simT / 10);
    $('ltHeatGlow').style.opacity = (heat * 0.52).toFixed(2);
  }

  function setLoadTestBtnLabel(text) {
    const btn = $('btnLoadTestStart');
    if (!btn) return;
    const sp = btn.querySelector('span');
    if (sp) sp.textContent = text;
    else btn.textContent = text;
  }

  function stopLoadTestRaf() {
    if (ltRafId) { cancelAnimationFrame(ltRafId); ltRafId = null; }
    state.ltRunning = false;
  }

  function resetLoadTest() {
    stopLoadTestRaf();
    const prof = ltProfiles[state.ltCond] || ltProfiles.good;
    state.ltCond = prof === ltProfiles[state.ltCond] ? state.ltCond : 'good';
    $$('#ltCondBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.ltcond === state.ltCond));

    const tag = $('ltStatusTag');
    if (tag) { tag.className = 'part-tag tag-blue'; tag.textContent = 'Siap Menguji'; }
    setText('ltSvgBattSub', prof.battSub);
    $('ltHeatGlow').style.opacity = '0';
    window.BateraiFoto.show($('ltTool'), 'm4-load-tester.jpg', 'Load tester');
    setText('ltTimeVal', '0,0 dtk');
    setText('ltVoltVal', fmtID(prof.v0, 2) + ' V');
    setColor('ltVoltVal', '');
    setText('ltAmpLabel', 'Beban: 0 A');
    setColor('ltAmpLabel', '');
    setAttr2('ltChartPath', 'd', `M198 ${ltY(prof.v0).toFixed(1)}`);
    setAttr2('ltChartPath', 'stroke', '#2563EB');
    setAttr2('ltChartDot', 'cx', 198);
    setAttr2('ltChartDot', 'cy', ltY(prof.v0).toFixed(1));
    setAttr2('ltChartDot', 'fill', '#2563EB');
    setAttr2('ltCursorLine', 'opacity', 0);
    setText('ltChartNote', 'Tekan Mulai untuk beban 300 A selama 10 dtk.');
    setAttr2('ltChartNote', 'fill', '#64748B');
    setText('ltMinLabel', 'Tegangan minimum tercatat: —');
    setAttr2('ltMinLabel', 'fill', '#334155');
    setText('ltExplain', LT_DEFAULT_EXPLAIN);
    const btn = $('btnLoadTestStart');
    if (btn) btn.disabled = false;
    setLoadTestBtnLabel('Mulai Load Test (Beban 300 A)');

    state.ltLastResult = null;
    state.ltLastNarr = `Kondisi terpilih: ${prof.label}. Tegangan istirahat awal ${fmtID(prof.v0, 2)} volt. Load test belum dijalankan. Tekan tombol Mulai Load Test untuk menguji ketahanan tegangan aki terhadap beban 300 ampere selama 10 detik.`;
  }

  function setColor(id, color) {
    const el = $(id);
    if (el) el.style.color = color;
  }

  function setAttr2(id, name, val) {
    const el = $(id);
    if (el) el.setAttribute(name, String(val));
  }

  function finishLoadTest(prof, minV) {
    stopLoadTestRaf();
    renderLoadTestFrame(10, ltVoltageAt(10, prof), true, prof);
    const tag = $('ltStatusTag');
    if (tag) { tag.className = 'part-tag ' + prof.tagClass; tag.textContent = prof.tagText; }
    setText('ltChartNote', prof.note);
    setAttr2('ltChartNote', 'fill', prof.color);
    setText('ltMinLabel', `Tegangan minimum: ${fmtID(minV, 2)} V (batas 9,6 V)`);
    setAttr2('ltMinLabel', 'fill', prof.pass ? '#15803D' : '#B91C1C');
    setText('ltExplain', prof.explain);
    const btn = $('btnLoadTestStart');
    if (btn) btn.disabled = false;
    setLoadTestBtnLabel('Ulangi Load Test');

    state.ltLastResult = {
      cond: state.ltCond,
      label: prof.label,
      minV: Number(minV.toFixed(2)),
      pass: prof.pass,
      verdict: prof.verdict,
      short: `${prof.verdict} (min ${fmtID(minV, 2)} V)`
    };
    state.ltLastNarr = prof.narr + ` Tegangan minimum yang tercatat pada pengujian ini adalah ${minV.toFixed(2)} volt.`;
    state.guideFlags.m4_lt = true;
    evaluateGuideTasks();
    narrate(state.ltLastNarr);
  }

  function startLoadTest() {
    stopLoadTestRaf();
    const prof = ltProfiles[state.ltCond] || ltProfiles.good;
    const btn = $('btnLoadTestStart');
    if (btn) btn.disabled = true;
    setLoadTestBtnLabel('Menguji... (Beban 300 A)');
    state.ltRunning = true;
    state.ltLastResult = null;

    const tag = $('ltStatusTag');
    if (tag) { tag.className = 'part-tag tag-amber'; tag.textContent = 'Menguji Beban 300 A...'; }
    setText('ltChartNote', 'Pengujian berjalan... mempertahankan 300 A!');
    setAttr2('ltChartNote', 'fill', '#2563EB');
    setText('ltMinLabel', 'Tegangan minimum tercatat: menghitung...');
    setAttr2('ltMinLabel', 'fill', '#334155');
    setText('ltExplain', 'Beban resistor karbon 300 A sedang dihubungkan ke terminal aki. Perhatikan penurunan tegangan awal (drop) dan laju penurunan kurva dibandingkan garis putus-putus merah 9,6 V.');
    narrate('Load test dimulai. Beban tiga ratus ampere dihubungkan selama sepuluh detik simulasi. Perhatikan kurva tegangan.');

    ltStartTs = 0;
    let minV = prof.v0;
    const stepFn = (now) => {
      if (!state.ltRunning) return;
      if (!ltStartTs) ltStartTs = now;
      const realSec = Math.max(0, (now - ltStartTs) / 1000);
      const simT = Math.min(10, (realSec / LT_REAL_SECONDS) * 10);
      const v = ltVoltageAt(simT, prof);
      if (v < minV) minV = v;
      renderLoadTestFrame(simT, v, false, prof);
      setText('ltMinLabel', `Tegangan minimum sementara: ${fmtID(minV, 2)} V`);
      if (simT >= 10) { finishLoadTest(prof, minV); return; }
      ltRafId = requestAnimationFrame(stepFn);
    };
    ltRafId = requestAnimationFrame(stepFn);
  }

  // --------------------------------------------------
  // UJI ARUS BOCOR (PARASITIC DRAIN) — MODUL 4
  // --------------------------------------------------
  const PD_DEFAULT_PROC_NOTE = '<strong>Prosedur benar:</strong> Kunci OFF, semua pintu tertutup, pasang multimeter seri pada kabel negatif, tunggu modul tidur. Sebelum menghidupkan starter, <strong>wajib lepas multimeter</strong> dan pasang kembali kabel aki secara langsung!';
  const pdProfiles = {
    normal: {
      label: 'Standby Normal', loadLabel: 'Modul Tidur', loadSub: 'ECU + Alarm',
      offMa: 28, onMa: 1450,
      offExplain: 'Arus bocor 28 mA tergolong normal untuk kendaraan modern (batas aman umumnya < 50 mA setelah modul elektronik "tidur"). Arus kecil ini dipakai oleh memori ECU, jam, alarm, dan penerima remote. Aki tetap aman meski mobil diparkir berhari-hari.',
      onExplain: 'Kunci dalam posisi ON: modul ECU, instrumen, dan pompa bahan bakar ikut aktif sehingga arus naik menjadi sekitar 1,45 A (1450 mA). Karena itu, pengukuran arus bocor yang benar wajib dilakukan dalam posisi kunci OFF.',
      offNarr: 'Arus bocor normal. Multimeter menunjukkan 28 miliampere, masih di bawah batas aman 50 miliampere setelah modul kendaraan masuk mode tidur.'
    },
    lamp: {
      label: 'Lampu Kabin Menyala', loadLabel: 'Lampu Interior', loadSub: 'Lampu 5W aktif',
      offMa: 420, onMa: 1870,
      offExplain: 'Terdeteksi arus bocor 420 mA (0,42 A)! Penyebabnya lampu kabin, lampu bagasi, atau lampu laci yang tidak mati (saklar pintu rusak atau posisi lampu ON manual). Bohlam 5 Watt menarik arus ±0,42 A — setara membuang sekitar 5 Ah kapasitas aki setiap 12 jam parkir. Cepat atau lambat aki akan soak.',
      onExplain: 'Kunci ON dengan lampu interior menyala: arus naik ke sekitar 1,87 A. Pada kunci OFF pun lampu ini tetap mengambil 420 mA karena sakelarnya bermasalah.',
      offNarr: 'Arus bocor berlebih: 420 miliampere atau nol koma empat dua ampere! Penyebabnya lampu kabin atau bagasi yang tetap menyala. Periksa posisi sakelar lampu dan saklar pintu.'
    },
    radio: {
      label: 'Head Unit Tak Tidur', loadLabel: 'Head Unit ON', loadSub: 'Gagal sleep mode',
      offMa: 95, onMa: 1650,
      offExplain: 'Arus bocor 95 mA — melebihi batas aman 50 mA. Head unit (audio) tidak masuk mode tidur (sleep mode) setelah kunci dimatikan, sering terjadi karena kabel B+ dan ACC pada instalasi audio terpasang tertukar atau modul tambahan tidak pernah mati. Arus bocor menengah ini menguras aki setelah mobil diparkir 3–5 hari.',
      onExplain: 'Saat kunci ON, head unit bekerja normal dan total arus terukur sekitar 1,65 A. Masalah utamanya terlihat saat kunci OFF: arus tetap tinggi 95 mA karena head unit gagal masuk mode tidur.',
      offNarr: 'Arus bocor 95 miliampere. Nilai ini melebihi batas aman 50 miliampere karena head unit tidak masuk mode tidur. Periksa kabel ACC dan B+ pada instalasi audio.'
    },
    relay: {
      label: 'Relay Macet', loadLabel: 'Relay Terus ON', loadSub: 'Kontak lengket',
      offMa: 680, onMa: 2100,
      offExplain: 'Arus bocor sangat tinggi 680 mA (0,68 A)! Kontak relay (misal relay kipas radiator, fuel pump, atau lampu utama) lengket dalam posisi menutup sehingga beban terus diberi arus meskipun kunci OFF. Kondisi ini berbahaya: selain aki terkuras dalam beberapa jam, kabel dan beban yang dialiri arus terus-menerus dapat panas berlebih.',
      onExplain: 'Kunci ON dengan kontak relay yang lengket: total arus mencapai sekitar 2,10 A. Padahal pada kunci OFF saja arus bocornya sudah tinggi (680 mA). Segera ganti relay yang rusak.',
      offNarr: 'Bahaya, arus bocor tinggi! Tercatat 680 miliampere atau nol koma enam delapan ampere. Kemungkinan besar ada kontak relay yang lengket sehingga beban terus bekerja saat kunci mati.'
    }
  };

  function updateParasiticDrain(speakIt = false) {
    const prof = pdProfiles[state.pdCond] || pdProfiles.normal;
    state.pdCond = pdProfiles[state.pdCond] ? state.pdCond : 'normal';
    const key = state.pdKey === 'ON' ? 'ON' : 'OFF';
    state.pdKey = key;

    $$('#pdCondBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.pdcond === state.pdCond));
    $$('#pdKeyBtns .scenario-btn').forEach((b) => b.classList.toggle('active', b.dataset.pdkey === key));

    const tag = $('pdStatusTag');
    const flows = ['pdFlowWire1', 'pdFlowWire2'].map((id) => $(id)).filter(Boolean);
    const trapBtn = $('btnPdStartTrap');
    const fixBtn = $('btnPdFuseFix');

    const F = window.BateraiFoto;
    F.show($('pdBatt'), 'm4-kabel-negatif-lepas.jpg', 'Kabel negatif dilepas dari terminal', { zoom: false });
    F.show($('pdMeter'), 'm4-multimeter-ma-200m.jpg', 'Multimeter pada posisi 200m/10A', { zoom: false });
    F.show($('pdFuse'), state.pdBlown ? 'm4-sekring-putus-zoom.jpg' : 'm4-sekring-utuh.jpg', state.pdBlown ? 'Sekring 10A putus' : 'Sekring 10A utuh');
    $('pdSurgeSpark').classList.toggle('on', !!state.pdBlown);

    let narr = '';
    if (state.pdBlown) {
      // Sekring multimeter 10A putus -> jalur arus melalui alat terputus total
      $('pdLcdBg').style.background = '#FEE2E2';
      $('pdLcdBg').style.color = '#B91C1C';
      setText('pdScreenVal', '0.00');
      setText('pdScreenUnit', 'mA');
      if (tag) { tag.className = 'part-tag tag-red'; tag.textContent = 'Sekring Putus (10A)!'; }

      setText('pdFuseCapText', 'SEKRING 10A PUTUS');
      flows.forEach((el) => { el.classList.remove('flow-active'); el.setAttribute('opacity', '0'); });

      if (trapBtn) trapBtn.disabled = true;
      if (fixBtn) fixBtn.style.display = '';
      setColor('pdBattSub', '#B91C1C');
      setText('pdBattSub', `Kunci ${key} (Alat Putus)`);
      setText('pdLoadLabel', key === 'OFF' ? prof.loadLabel : 'Beban Kunci ON');
      setColor('pdLoadLabel', '#B91C1C');
      setText('pdLoadCurrent', 'Arus alat = 0');

      setText('pdExplain', 'SEKRING MULTIMETER 10A PUTUS! Arus starter yang besar (200–400 A) tidak boleh melewati jalur mA/A multimeter yang dipasang seri. Perhatikan jebakannya: layar kini menunjukkan 0,00 mA bukan karena mobil bebas arus bocor, melainkan karena jalur arus melalui multimeter sudah terputus! Mobil tidak boleh distarter dalam kondisi ini.');
      setHTML('pdProcedureNote', '<strong style="color:#B91C1C">Pemulihan wajib:</strong> Lepaskan kabel multimeter dari kabel negatif aki, sambungkan kembali kabel negatif aki ke terminalnya secara langsung, lalu ganti sekring multimeter 10A yang putus dengan sekring berukuran sama.');
      narr = 'Bahaya! Salah prosedur! Saat tombol start ditekan dengan multimeter terpasang seri pada mode ampere, arus starter yang mencapai ratusan ampere memaksa lewat multimeter dan langsung memutuskan sekring sepuluh ampere di dalamnya. Sekarang layar menunjukkan nol koma nol nol miliampere. Jangan tertipu! Angka nol ini muncul karena sekring multimeter putus dan jalur pengukuran terbuka, bukan karena mobil tidak memiliki arus bocor. Untuk memperbaikinya, lepas multimeter, sambung kembali kabel negatif aki secara langsung, dan ganti sekring multimeter.';
      state.pdLastShort = 'Sekring alat putus (salah START)';
    } else {
      setText('pdFuseCapText', 'SEKRING 10A');
      if (trapBtn) trapBtn.disabled = false;
      if (fixBtn) fixBtn.style.display = 'none';
      setHTML('pdProcedureNote', PD_DEFAULT_PROC_NOTE);

      const ma = key === 'OFF' ? prof.offMa : prof.onMa;
      let lcdBg, lcdFg, flowColor, tagText, tagClass;
      if (key === 'ON') {
        tagText = 'Kunci ON (Bukan Prosedur Uji)';
        tagClass = 'tag-amber';
        lcdBg = '#FEF3C7'; lcdFg = '#92400E'; flowColor = '#F59E0B';
      } else if (ma <= 50) {
        tagText = 'Normal (≤50 mA)';
        tagClass = 'tag-green';
        lcdBg = '#DCFCE7'; lcdFg = '#14532D'; flowColor = '#22C55E';
      } else if (ma <= 199) {
        tagText = 'Melebihi Batas (>50 mA)';
        tagClass = 'tag-amber';
        lcdBg = '#FEF3C7'; lcdFg = '#92400E'; flowColor = '#F59E0B';
      } else {
        tagText = 'Arus Bocor Berlebih!';
        tagClass = 'tag-red';
        lcdBg = '#FEE2E2'; lcdFg = '#991B1B'; flowColor = '#EF4444';
      }

      if (tag) { tag.className = 'part-tag ' + tagClass; tag.textContent = tagText; }
      $('pdLcdBg').style.background = lcdBg;
      $('pdLcdBg').style.color = lcdFg;
      if (ma >= 1000) {
        setText('pdScreenVal', (ma / 1000).toFixed(2));
        setText('pdScreenUnit', 'A');
      } else {
        setText('pdScreenVal', String(ma));
        setText('pdScreenUnit', 'mA');
      }

      flows.forEach((el) => {
        el.setAttribute('stroke', flowColor);
        el.setAttribute('opacity', '1');
        el.classList.add('flow-active');
      });

      setText('pdBattSub', key === 'OFF' ? 'Kunci OFF' : 'Kunci ON');
      setColor('pdBattSub', key === 'OFF' ? '#15803D' : '#B45309');
      setText('pdLoadLabel', key === 'OFF' ? prof.loadLabel : 'Beban Kunci ON');
      setColor('pdLoadLabel', lcdFg);
      setText('pdLoadCurrent', key === 'OFF' ? prof.loadSub : 'Modul aktif');

      const maText = ma >= 1000 ? `${fmtID(ma / 1000, 2)} A` : `${ma} mA`;
      state.pdLastShort = `${maText} (${tagText})`;
      setText('pdExplain', key === 'OFF' ? prof.offExplain : prof.onExplain);
      narr = key === 'OFF'
        ? prof.offNarr
        : `Kunci kontak dalam posisi O N. Arus terukur ${maText}. Pengukuran arus bocor yang benar dilakukan saat kunci O F F dan semua pintu tertutup. ${prof.onExplain}`;
    }

    state.pdLastNarr = narr;
    if (speakIt) narrate(narr);
  }

  // --------------------------------------------------
  // PANDUAN PRAKTIKUM TERPANDU (20 TUGAS OTOMATIS)
  // --------------------------------------------------
  const guideTasks = [
    {
      id: 'm1_parts', module: 1, title: 'Amati 3 komponen diagram kelistrikan',
      desc: 'Klik minimal 3 hotspot komponen (baterai, starter, alternator, lampu) pada diagram sistem Modul 1.',
      sel: '#m1Photo', check: () => state.guideTrack.m1parts.size >= 3
    },
    {
      id: 'm1_discharge', module: 1, title: 'Jalankan simulasi alur discharge',
      desc: 'Tekan tombol alur discharge / starter di Modul 1 dan perhatikan arus listrik dari baterai ke starter dan lampu.',
      sel: '#m1PlayFlow', check: () => !!state.guideFlags.m1_discharge
    },
    {
      id: 'm1_charge', module: 1, title: 'Jalankan simulasi alur charging',
      desc: 'Tekan tombol alur charging di Modul 1 untuk melihat alternator mengisi kembali aki saat mesin hidup.',
      sel: '#m1PlayCharge', check: () => !!state.guideFlags.m1_charge
    },
    {
      id: 'm2_parts', module: 2, title: 'Kenali 4 bagian konstruksi baterai',
      desc: 'Klik minimal 4 komponen pada gambar potongan atau tombol komponen baterai (kasing, terminal, sel, pelat, separator, atau elektrolit).',
      sel: '#m2Foto', check: () => state.guideTrack.m2parts.size >= 4
    },
    {
      id: 'm2_types', module: 2, title: 'Bandingkan 3 tipe aki (Basah, MF, AGM/EFB)',
      desc: 'Buka kartu perbandingan tipe aki di Modul 2 dan tampilkan ketiga tipe aki satu per satu.',
      sel: '#m2TypeCard', check: () => state.guideTrack.m2types.size >= 3
    },
    {
      id: 'm3_key', module: 3, title: 'Simulasikan posisi kunci START dan RUN',
      desc: 'Tekan tombol kunci START lalu RUN pada panel simulasi Modul 3 dan perhatikan perubahan tegangan.',
      sel: '#keyButtons', check: () => state.guideTrack.m3keys.has('START') && state.guideTrack.m3keys.has('RUN')
    },
    {
      id: 'm3_acc', module: 3, title: 'Uji posisi kunci ACC (aksesori)',
      desc: 'Tekan tombol kunci ACC dan amati beban aksesori yang menguras muatan aki secara perlahan.',
      sel: '#keyButtons', check: () => !!state.guideFlags.m3_acc
    },
    {
      id: 'm3_soc', module: 3, title: 'Atur kapasitas muatan (slider SOC)',
      desc: 'Geser slider SOC (State of Charge) lalu lepas, dan amati perubahan persentase muatan serta tegangan.',
      sel: '#socSlider', check: () => !!state.guideFlags.m3_soc
    },
    {
      id: 'm3_lowstart', module: 3, title: 'Uji START dengan SOC rendah (≤30%)',
      desc: 'Atur slider SOC maksimal 30%, lalu tekan kunci START (atau geser SOC saat kunci START) untuk melihat drop tegangan.',
      sel: '#socSlider', check: () => !!state.guideFlags.m3_lowstart
    },
    {
      id: 'm4_mm', module: 4, title: 'Ukur tegangan multimeter pada 3 posisi beban',
      desc: 'Pada kartu Multimeter Digital dengan probe benar, pilih beban OFF, START, dan RUN satu per satu.',
      sel: '#multimeterCard', check: () => state.guideTrack.mmload.size >= 3
    },
    {
      id: 'm4_hydro', module: 4, title: 'Uji hydrometer pada aki basah dan aki MF',
      desc: 'Pada kartu Hydrometer, klik tombol Aki Basah lalu klik Aki MF untuk melihat perbedaan pengukuran SG.',
      sel: '#hydrometerCard', check: () => state.guideTrack.hydrotype.has('wet') && state.guideTrack.hydrotype.has('mf')
    },
    {
      id: 'm4_lt', module: 4, title: 'Selesaikan satu kali Load Test (uji beban)',
      desc: 'Pada kartu Load Test, pilih kondisi aki lalu tekan Mulai Load Test sampai kurva 10 detik tampil lengkap.',
      sel: '#loadTestCard', check: () => !!state.guideFlags.m4_lt
    },
    {
      id: 'm4_drain', module: 4, title: 'Amati arus bocor pada 3 kondisi konsumsi arus',
      desc: 'Pada kartu Uji Arus Bocor dengan kunci OFF, klik minimal 3 pilihan sumber konsumsi arus yang berbeda.',
      sel: '#drainTestCard', check: () => state.guideTrack.pdcond.size >= 3
    },
    {
      id: 'm4_drain_start', module: 4, title: 'Simulasi bahaya salah prosedur (tekan START)',
      desc: 'Tekan tombol merah "Salah Prosedur: Tekan START!" pada kartu Arus Bocor untuk melihat sekring multimeter putus.',
      sel: '#btnPdStartTrap', check: () => !!state.guideFlags.m4_drain_start
    },
    {
      id: 'm4_case', module: 4, title: 'Tuntaskan minimal 2 studi kasus bengkel',
      desc: 'Pilih diagnosis yang tepat lalu tekan Periksa Diagnosis hingga minimal 2 kasus tuntas pada sesi checklist ini (tombol Ulangi Kasus membuka kasus yang sudah tuntas).',
      sel: '#caseStudyCard', check: () => state.guideTrack.caseSolvedNow.size >= 2
    },
    {
      id: 'm5_order', module: 5, title: 'Susun urutan lepas dan pasang terminal dengan benar',
      desc: 'Latih menyusun langkah melepas dan memasang terminal aki sesuai K3 hingga kedua urutan dinyatakan benar.',
      sel: '#orderRemoveSlots', check: () => !!(state.guideFlags.orderRemoveOk && state.guideFlags.orderInstallOk)
    },
    {
      id: 'm5_k3sim', module: 5, title: 'Amati 3 simulasi risiko kecelakaan K3',
      desc: 'Buka ketiga skenario berbahaya pada Simulasi Risiko K3: lepas (+) kunci ON, kunci pas korsleting, dan api dekat gas H₂.',
      sel: '#k3SimCard', check: () => ['posFirst', 'toolBridge', 'hydrogen'].every((k) => state.guideTrack.k3sim.has(k))
    },
    {
      id: 'm5_quiz', module: 5, title: 'Kerjakan kuis mode Latihan',
      desc: 'Pada mode Latihan, pilih jawaban kuis lalu tekan tombol Periksa Jawaban untuk melihat skor dan pembahasan.',
      sel: '#quizModeSel', check: () => !!state.guideFlags.m5_quiz
    },
    {
      id: 'm5_exam', module: 5, title: 'Kumpulkan nilai Ujian (skala 0–100)',
      desc: 'Ganti mode pengerjaan ke Ujian, kerjakan soal dengan memperhatikan waktu, lalu tekan Kumpulkan Jawaban.',
      sel: '#quizModeSel', check: () => !!state.guideFlags.m5_exam
    },
    {
      id: 'm5_identity', module: 5, title: 'Isi identitas siswa untuk laporan',
      desc: 'Isi minimal Nama Lengkap dan Kelas pada formulir identitas siswa di Modul 5 agar tersimpan otomatis.',
      sel: '#stuName', check: () => !!state.guideFlags.m5_identity
    }
  ];

  function saveGuideProgress() {
    try {
      localStorage.setItem('bateraiGuideDone', JSON.stringify(Array.from(state.guideDone)));
    } catch (_) {}
  }

  function evaluateGuideTasks() {
    const newly = [];
    guideTasks.forEach((t) => {
      if (!state.guideDone.has(t.id) && t.check()) {
        state.guideDone.add(t.id);
        newly.push(t);
      }
    });
    if (!newly.length) return;
    saveGuideProgress();
    renderGuideTasks();
    updateSummaryUI();
    if (newly.length === 1) {
      showToast('Tugas Praktikum Selesai!', `${newly[0].title} (${state.guideDone.size}/${guideTasks.length})`, 'ok');
    } else {
      showToast(`${newly.length} Tugas Praktikum Selesai!`, `${newly[0].title} dan ${newly.length - 1} tugas lainnya (${state.guideDone.size}/${guideTasks.length})`, 'ok');
    }
  }

  function renderGuideTasks() {
    const total = guideTasks.length;
    const doneCount = state.guideDone.size;
    setText('guideBtnBadge', `${doneCount}/${total}`);
    setText('guideProgressText', `${doneCount} dari ${total} tugas selesai`);
    const fill = $('guideProgressFill');
    if (fill) fill.style.width = (total ? Math.round((doneCount / total) * 100) : 0) + '%';

    const list = $('guideTaskList');
    if (!list) return;
    let html = '';
    for (let m = 1; m <= 5; m++) {
      const items = guideTasks.filter((t) => t.module === m);
      const mDone = items.filter((t) => state.guideDone.has(t.id)).length;
      html += `<div class="guide-group">
        <div class="guide-group-head"><span>${escapeHtml(moduleLabels[m])}</span><span class="guide-group-count">${mDone}/${items.length}</span></div>`;
      items.forEach((t) => {
        const done = state.guideDone.has(t.id);
        html += `
          <div class="guide-task${done ? ' done' : ''}" data-guide-id="${t.id}">
            <div class="guide-task-check" aria-hidden="true">${done ? '&#10003;' : ''}</div>
            <div class="guide-task-body">
              <p class="guide-task-title">${escapeHtml(t.title)}</p>
              <p class="guide-task-desc">${escapeHtml(t.desc)}</p>
              <div class="guide-task-foot">
                <span class="guide-task-status">${done ? 'Selesai' : 'Belum dikerjakan'}</span>
                <button type="button" class="btn btn-small ${done ? 'btn-ghost' : 'btn-secondary'} guide-open-btn" data-open-guide="${t.id}">${done ? 'Lihat Aktivitas' : 'Buka Aktivitas'}</button>
              </div>
            </div>
          </div>`;
      });
      html += '</div>';
    }
    list.innerHTML = html;
    $$('#guideTaskList [data-open-guide]').forEach((btn) => {
      btn.addEventListener('click', () => openGuideTask(btn.dataset.openGuide));
    });
  }

  function selectM4Tab(key, focus = false) {
    $$('#m4Tabs [role="tab"]').forEach((t) => {
      const on = t.dataset.tab === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(`panel-${t.dataset.tab}`).hidden = !on;
      if (on && focus) t.focus();
    });
  }

  function selectM5Tab(key, focus = false) {
    $$('#m5Tabs [role="tab"]').forEach((t) => {
      const on = t.dataset.tab === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(`m5panel-${t.dataset.tab}`).hidden = !on;
      if (on && focus) t.focus();
    });
  }

  function closeSheets() {
    $$('.bk-sheet.open').forEach((el) => el.classList.remove('open'));
  }

  function openGuideTask(id) {
    const t = guideTasks.find((x) => x.id === id);
    if (!t) return;
    closeGuide(false);
    goToModule(t.module, { silent: true });
    setTimeout(() => {
      const target = document.querySelector(t.sel);
      const tabPanel = target && target.closest('#module-4 [role="tabpanel"], #module-5 [role="tabpanel"]');
      if (tabPanel) {
        if (tabPanel.id.startsWith('m5panel-')) selectM5Tab(tabPanel.id.replace('m5panel-', ''));
        else selectM4Tab(tabPanel.id.replace('panel-', ''));
      }
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('guide-highlight');
        void target.getBoundingClientRect();
        target.classList.add('guide-highlight');
        setTimeout(() => target.classList.remove('guide-highlight'), 2400);
      }
      narrate(`Panduan praktikum. ${t.title}. ${t.desc}`);
    }, 120);
  }

  function focusWithoutScroll(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (_) { try { el.focus(); } catch (__) {} }
  }

  function getActiveModalOverlay() {
    const welcome = $('welcomeOverlay');
    if (welcome && welcome.style.display !== 'none' && !welcome.classList.contains('hidden')) return welcome;
    const guide = $('guideOverlay');
    if (guide && !guide.hidden) return guide;
    const glossary = $('glossaryOverlay');
    if (glossary && !glossary.hidden) return glossary;
    return null;
  }

  function focusableIn(dialog) {
    if (!dialog) return [];
    return Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter((el) => el.getClientRects().length > 0 && !el.closest('[hidden]'));
  }

  function syncOverlayTriggers() {
    const go = $('guideOverlay');
    const gl = $('glossaryOverlay');
    const bg = $('btnOpenGuide');
    const bgl = $('btnOpenGlossary');
    if (bg) bg.setAttribute('aria-expanded', String(!!(go && !go.hidden)));
    if (bgl) bgl.setAttribute('aria-expanded', String(!!(gl && !gl.hidden)));
  }

  function openGuide() {
    const ov = $('guideOverlay');
    if (!ov) return;
    closeGlossary(false);
    renderGuideTasks();
    ov.hidden = false;
    syncOverlayTriggers();
    focusWithoutScroll($('btnCloseGuide'));
  }
  function closeGuide(restoreFocus = true) {
    const ov = $('guideOverlay');
    const wasOpen = !!(ov && !ov.hidden);
    if (wasOpen) ov.hidden = true;
    syncOverlayTriggers();
    if (wasOpen && restoreFocus) focusWithoutScroll($('btnOpenGuide'));
  }
  function toggleGuide() {
    const ov = $('guideOverlay');
    if (ov && !ov.hidden) closeGuide();
    else openGuide();
  }

  function resetGuideProgress() {
    state.guideDone.clear();
    state.guideFlags = {};
    Object.keys(state.guideTrack).forEach((k) => {
      const v = state.guideTrack[k];
      if (v && typeof v.clear === 'function') v.clear();
    });
    saveGuideProgress();
    renderGuideTasks();
    updateSummaryUI();
    showToast('Checklist Direset', 'Checklist dan catatan aktivitas sesi ini dikosongkan (nilai kuis, ujian, dan identitas tetap tersimpan). Silakan kerjakan ulang tugasnya.', 'info');
  }

  // --------------------------------------------------
  // GLOSARIUM ISTILAH TEKNIS (28 ISTILAH)
  // --------------------------------------------------
  const glossaryCatLabels = {
    ukur: 'Pengukuran & Diagnosis',
    konstruksi: 'Konstruksi & Tipe',
    kimia: 'Reaksi Kimia',
    kelistrikan: 'Kelistrikan Mobil',
    k3: 'K3 & Perawatan'
  };

  const glossaryData = [
    { term: 'Ampere-Hour (Kapasitas Ah)', abbr: 'Ah', cat: 'ukur', keywords: 'ampere hour kapasitas muatan aki 45ah', def: 'Satuan kapasitas baterai yang menunjukkan jumlah muatan listrik yang dapat disimpan dan diberikan oleh aki. Angka Ah menunjukkan berapa ampere yang dapat dikeluarkan dalam waktu satu jam secara teoritis.', value: 'Contoh: aki 45 Ah idealnya dapat mengeluarkan arus 2,25 A selama 20 jam (uji laju C20) hingga tegangan batas akhir tercapai.', narr: 'Ah atau Ampere Hour adalah satuan kapasitas baterai. Misalnya aki empat puluh lima Ah secara teori mampu mengeluarkan arus dua koma dua lima ampere selama dua puluh jam.' },
    { term: 'Cold Cranking Amps (Arus Starter Dingin)', abbr: 'CCA', cat: 'ukur', keywords: 'cold cranking amps arus starter dingin cranking beban', def: 'Kemampuan baterai menyediakan arus listrik yang sangat besar dalam suhu dingin (0°F / -17,8°C selama 30 detik) sambil mempertahankan tegangan tetap di atas ambang minimum (7,2 V untuk sistem 12V). Semakin besar CCA, semakin kuat aki memutar starter.', value: 'Aki 45 Ah umumnya memiliki rating CCA sekitar 330–450 A. Angka 600 CCA pada simulasi Load Test adalah nilai contoh; pada aki asli, ikuti CCA yang tertera di label.', narr: 'C C A atau Cold Cranking Amps adalah kemampuan aki memberikan arus besar untuk memutar starter dalam kondisi dingin tanpa tegangan jatuh di bawah tujuh koma dua volt.' },
    { term: 'Open Circuit Voltage (Tegangan Istirahat)', abbr: 'OCV', cat: 'ukur', keywords: 'open circuit voltage tegangan istirahat kosong off', def: 'Tegangan terminal baterai yang diukur saat tidak ada beban listrik yang bekerja (kunci OFF, tanpa pengisian) setelah aki didiamkan beberapa saat. OCV menjadi indikator awal kondisi State of Charge (SOC).', value: 'Acuan aki penuh ±12,6–12,7 V; 12,4 V (±75%); 12,2 V (±50%); 12,0 V (±25%).', narr: 'O C V atau Open Circuit Voltage adalah tegangan istirahat aki saat tidak diberi beban. Aki penuh memiliki O C V sekitar dua belas koma enam sampai dua belas koma tujuh volt.' },
    { term: 'State of Charge (Keadaan Muatan)', abbr: 'SOC', cat: 'ukur', keywords: 'state of charge keadaan muatan kapasitas persen', def: 'Persentase sisa kapasitas muatan baterai saat ini dibandingkan kapasitas maksimumnya. SOC 100% berarti aki terisi penuh. SOC dapat diperkirakan dari OCV (multimeter) maupun SG elektrolit (hydrometer).', value: 'SOC 100% ≈ SG 1,265 & OCV 12,66 V; SOC 50% ≈ SG 1,195 & OCV 12,2 V.', narr: 'S O C atau State of Charge menunjukkan persentase muatan aki saat ini. Aki penuh berarti S O C seratus persen, dengan tegangan istirahat sekitar dua belas koma enam volt.' },
    { term: 'State of Health (Keadaan Kesehatan Aki)', abbr: 'SOH', cat: 'ukur', keywords: 'state of health kondisi kesehatan umur aki', def: 'Persentase kondisi kesehatan atau kemampuan internal baterai dibandingkan kondisi baterai baru. SOH dipengaruhi oleh usia, siklus discharge-charge, sulfatasi, dan suhu kerja. Aki bisa saja SOC-nya 100% setelah di-charge tetapi SOH-nya rendah sehingga cepat drop.', value: 'Aki dengan SOH di bawah 60% umumnya sudah sering gagal saat load test dan disarankan diganti.', narr: 'S O H atau State of Health adalah tingkat kesehatan baterai dibandingkan kondisi baru. Aki bisa terisi penuh tetapi S O H rendah, sehingga tegangannya tetap anjlok saat distarter.' },
    { term: 'Specific Gravity (Berat Jenis Elektrolit)', abbr: 'SG', cat: 'ukur', keywords: 'specific gravity berat jenis sg hidrometer timbangan jenis', def: 'Perbandingan massa jenis larutan elektrolit (asam sulfat + air) terhadap massa jenis air murni pada suhu tertentu. Semakin tinggi konsentrasi asam sulfat, semakin besar nilai SG. SG diukur dengan hydrometer khusus pada aki yang memiliki lubang pengisian (aki basah/konvensional).', value: 'Acuan SG aki penuh ±1,265 (1,260–1,280); setengah ±1,195; lemah 1,120–1,150.', narr: 'S G atau Specific Gravity adalah berat jenis elektrolit aki. Pada aki basah yang penuh muatan, nilai S G sekitar satu koma dua enam lima, dan dapat diukur dengan hidrometer.' },
    { term: 'Load Test (Uji Beban)', abbr: 'Load Test', cat: 'ukur', keywords: 'uji beban load tester carbon pile 9.6 volt cca test', def: 'Pengujian kemampuan baterai mempertahankan tegangan ketika diberi beban arus besar (umumnya ± setengah CCA atau 3× kapasitas Ah) selama 10–15 detik menggunakan load tester carbon pile.', value: 'Batas kelulusan umum untuk aki 12V pada suhu normal adalah tegangan minimal 9,6 V selama pengujian.', narr: 'Load test adalah uji beban aki dengan arus besar selama sepuluh sampai lima belas detik. Aki dinyatakan lulus bila tegangannya tetap di atas sembilan koma enam volt.' },
    { term: 'Parasitic Drain (Arus Bocor / Arus Menganggur)', abbr: 'Arus Bocor', cat: 'ukur', keywords: 'parasitic drain arus bocor konsumsi standby miliampere seri mA', def: 'Arus listrik kecil yang terus diserap oleh komponen kendaraan (ECU, alarm, jam, memori radio) meskipun kunci kontak OFF. Jika melebihi batas normal akibat lampu tidak mati, relay lengket, atau perangkat tambahan, baterai akan terkuras saat mobil parkir lama.', value: 'Batas aman umum kendaraan modern: ≤ 50 mA setelah semua modul masuk mode tidur.', narr: 'Parasitic drain atau arus bocor adalah arus listrik yang terus dipakai komponen mobil saat kunci kontak mati. Batas amannya umumnya tidak lebih dari lima puluh miliampere.' },
    { term: 'Voltage Drop (Penurunan Tegangan)', abbr: 'Voltage Drop', cat: 'ukur', keywords: 'voltage drop penurunan tegangan hambatan korosi kabel resistansi', def: 'Terjadinya penurunan tegangan pada penghantar, konektor, atau terminal akibat hambatan listrik (resistansi) ketika dialiri arus. Semakin besar arus dan semakin tinggi resistansi sambungan (misalnya terminal berkerak), semakin besar tegangan yang terbuang menjadi panas.', value: 'Pada sambungan kabel massa/baterai yang baik saat cranking, drop tegangan idealnya < 0,3–0,5 V.', narr: 'Voltage drop adalah penurunan tegangan akibat hambatan pada kabel atau terminal. Terminal yang berkorosi menyebabkan voltage drop besar sehingga starter kehilangan tenaga.' },
    { term: 'Hydrometer (Alat Ukur Berat Jenis)', abbr: 'Hydrometer', cat: 'ukur', keywords: 'hydrometer hidrometer timbangan jenis sg alat ukur cairan', def: 'Alat pengukur berat jenis (SG) cairan elektrolit baterai berdasarkan prinsip gaya apung Archimedes. Sampel elektrolit disedot ke dalam tabung kaca dan posisi pelampung menunjukkan nilai SG. Hanya dapat dipakai pada aki basah yang tutup selnya bisa dibuka.', value: 'Jangan gunakan pada aki MF/AGM yang tertutup rapat; jangan menghirup uap atau membiarkan elektrolit terpercik.', narr: 'Hydrometer atau hidrometer adalah alat untuk mengukur berat jenis cairan elektrolit aki basah. Alat ini tidak dapat digunakan pada aki M F yang tertutup rapat.' },
    { term: 'Sel Baterai (Cell) dan Susunan Seri 6 Sel', abbr: 'Sel 2V', cat: 'konstruksi', keywords: 'cell sel baterai dua volt enam sel seri 12 volt', def: 'Satu unit dasar baterai lead-acid yang terdiri atas pasangan pelat positif dan negatif yang dipisahkan separator di dalam elektrolit, menghasilkan tegangan nominal sekitar 2,1 V (2 V). Baterai kendaraan ringan 12 V tersusun dari 6 sel yang dihubungkan secara seri.', value: '6 sel × 2,1 V ≈ 12,6 V saat aki terisi penuh. Jika 1 sel mati/short, tegangan turun ke sekitar 10,5 V.', narr: 'Satu sel baterai menghasilkan tegangan sekitar dua Volt. Aki mobil dua belas Volt tersusun dari enam sel yang disusun secara seri.' },
    { term: 'Pelat Positif (PbO₂) dan Pelat Negatif (Pb)', abbr: 'PbO₂ / Pb', cat: 'konstruksi', keywords: 'pelat plate positif negatif timbal timbal dioksida grid active material', def: 'Pelat baterai terdiri atas kerangka timbal (grid) yang dilapisi bahan aktif. Pelat positif dilapisi timbal dioksida (PbO₂) berwarna cokelat tua saat penuh, sedangkan pelat negatif dilapisi timbal spons/porous (Pb) berwarna abu-abu kebiruan.', value: 'Semakin banyak lembar pelat tipis yang disusun paralel dalam satu sel, semakin besar luas permukaan reaksi dan semakin besar kemampuan arus starter (CCA).', narr: 'Pelat positif baterai terbuat dari timbal dioksida dan pelat negatif dari timbal murni berpori. Lapisan bahan aktif ini menjadi tempat terjadinya reaksi kimia penyimpanan energi.' },
    { term: 'Separator (Pemisah Pelat)', abbr: 'Separator', cat: 'konstruksi', keywords: 'separator pemisah pelat isolator mikropori short circuit', def: 'Lembaran tipis berpori-pori sangat kecil (mikropori) berbahan non-konduktor (mis. polietilen/mikrofiber kaca) yang ditempatkan di antara pelat positif dan negatif. Separator mencegah kedua pelat bersentuhan (korsleting internal) sekaligus memungkinkan ion elektrolit bergerak melewatinya.', value: 'Jika separator rusak/sobek karena sulfatasi parah atau pengisian berlebih, terjadi hubung singkat internal antar pelat.', narr: 'Separator adalah lembaran pemisah berpori di antara pelat positif dan negatif agar tidak terjadi korsleting internal, namun tetap melewatkan ion elektrolit.' },
    { term: 'Maintenance Free (Aki Bebas Perawatan)', abbr: 'MF', cat: 'konstruksi', keywords: 'mf maintenance free aki kering bebas perawatan kalsium calcium', def: 'Tipe baterai lead-acid dengan tutup sel tertutup rapat (semi-sealed) dan paduan grid kalsium (Pb-Ca) sehingga penguapan air sangat rendah. Tidak perlu penambahan air aki secara berkala. SG tidak bisa diukur dengan hydrometer karena tidak ada lubang sel terbuka.', value: 'Pemeriksaan utama aki MF dilakukan dengan multimeter, indikator mata aki (jika tersedia), dan load test.', narr: 'Aki M F atau Maintenance Free adalah aki bebas perawatan yang tidak memerlukan penambahan air aki. Pemeriksaannya menggunakan multimeter, mata aki, atau uji beban.' },
    { term: 'VRLA (Valve Regulated Lead-Acid)', abbr: 'VRLA', cat: 'konstruksi', keywords: 'vrla valve regulated lead acid gel valve tekanan katup', def: 'Kelompok baterai timbal-asam yang diregulasi oleh katup tekanan (one-way valve) untuk menahan dan mengatur pelepasan gas internal. Sistem ini memungkinkan rekombinasi gas menjadi air kembali (recombinant), meminimalkan penguapan air. Aki AGM dan Gel termasuk keluarga VRLA.', value: 'Tekanan gas berlebih (akibat overcharging) dilepaskan melalui katup pengaman kecil agar kasing tidak pecah/meledak.', narr: 'V R L A adalah baterai timbal asam dengan katup pengatur tekanan satu arah. Jenis ini termasuk aki A G M dan Gel yang hampir bebas perawatan.' },
    { term: 'AGM (Absorbent Glass Mat)', abbr: 'AGM', cat: 'konstruksi', keywords: 'agm absorbent glass mat start stop serat kaca aki vrla', def: 'Jenis baterai VRLA yang menggunakan tikar serat kaca tipis (absorbent glass mat) sebagai penyerap dan pemisah elektrolit sehingga elektrolit tidak berupa cairan bebas (terikat dalam mat). AGM memiliki ketahanan getaran tinggi, internal resistance rendah (CCA besar), dan cycle life panjang.', value: 'Wajib digunakan sebagai pengganti pada mobil dengan fitur Start-Stop yang mensyaratkan AGM (tidak boleh asal diturunkan ke aki basah biasa).', narr: 'A G M atau Absorbent Glass Mat adalah aki yang elektrolitnya diserap dalam lembaran serat kaca. Jenis ini banyak dipakai pada kendaraan dengan teknologi Start-Stop.' },
    { term: 'EFB (Enhanced Flooded Battery)', abbr: 'EFB', cat: 'konstruksi', keywords: 'efb enhanced flooded battery start stop aki basah improvement', def: 'Baterai timbal-asam tipe flooded (cairan bebas) yang disempurnakan dengan separator khusus (serat polyester tambahan) dan grid yang diperkuat. EFB memiliki ketahanan siklis dan daya cranking lebih baik daripada aki basah konvensional, namun lebih ekonomis dibanding AGM. Umum dipakai pada mobil Start-Stop entry level.', value: 'EFB pada beberapa desain tetap memiliki tutup sel ventilasi; selalu periksa label baterai sebelum membuka tutup.', narr: 'E F B adalah singkatan dari Enhanced Flooded Battery, yaitu aki basah yang ditingkatkan kualitasnya untuk kendaraan dengan sistem Start-Stop.' },
    { term: 'Indikator Mata Aki (Magic Eye)', abbr: 'Mata Aki', cat: 'konstruksi', keywords: 'mata aki indikator indicator eye warna hijau hitam putih merah hydrometer bola', def: 'Indikator berupa bola kecil berwarna di dalam pipa vertikal pada tutup aki (umum pada aki MF tertentu) yang bekerja berdasarkan berat jenis elektrolit dan level cairan. Warna bola yang naik ke puncak menunjukkan kondisi muatan atau level cairan.', value: 'Umum: Hijau = muatan baik; Hitam = kurang muatan (perlu charge); Putih/Merah/Jernih = level elektrolit rendah (aki sebaiknya diganti). Selalu cocokkan legenda pada label aki.', narr: 'Indikator mata aki menampilkan warna untuk memperkirakan kondisi aki. Hijau berarti muatan baik, hitam berarti kurang muatan, dan putih atau merah menandakan level cairan sudah sangat rendah.' },
    { term: 'Elektrolit (H₂SO₄ + Air Murni)', abbr: 'H₂SO₄', cat: 'kimia', keywords: 'elektrolit asam sulfat air aki h2so4 larutan kimia cairan', def: 'Larutan penghantar ion dalam sel baterai yang terdiri atas air murni (H₂O) dan asam sulfat pekat (H₂SO₄) dengan perbandingan tertentu. Elektrolit mengantarkan pergerakan ion sulfat (SO₄²⁻) dan hidrogen (H⁺) antara pelat positif dan negatif selama discharge dan charge.', value: 'Elektrolit aki bersifat korosif dan dapat merusak kulit, mata, pakaian, serta logam (berkarat). Bersifat asam kuat dengan pH sangat rendah.', narr: 'Elektrolit baterai adalah larutan asam sulfat dan air murni. Cairan ini bersifat korosif dan menghantarkan ion selama reaksi kimia baterai.' },
    { term: 'Sulfatasi (Kristal Timbal Sulfat)', abbr: 'PbSO₄', cat: 'kimia', keywords: 'sulfatasi sulfation pbso4 timbal sulfat kristal kerak pengerasan pelat', def: 'Proses terbentuknya kristal timbal sulfat (PbSO₄) pada pelat positif dan negatif saat baterai di-discharge. Pada discharge normal, kristal PbSO₄ bersifat lunak dan kembali larut saat charging. Namun jika aki dibiarkan kekurangan muatan dalam waktu lama (undercharge), kristal tumbuh besar, mengeras, dan tidak dapat larut lagi.', value: 'Dampak sulfatasi permanen: kapasitas dan CCA turun drastis, internal resistance naik (mudah panas saat charge, cepat overheat), serta penurunan tegangan cepat saat load test.', narr: 'Sulfatasi adalah pengerasan kristal timbal sulfat pada pelat aki akibat terlalu lama dalam keadaan kekurangan muatan. Sulfatasi yang parah membuat kapasitas dan arus starter menurun permanen.' },
    { term: 'Discharge (Pengosongan / Pelepasan Muatan)', abbr: 'Discharge', cat: 'kimia', keywords: 'discharge pengosongan pelepasan arus listrik starter beban reaksi kimia', def: 'Proses pelepasan energi listrik dari baterai ke beban (seperti starter, lampu, ECU) melalui reaksi kimia spontan. Pada discharge, pelat positif (PbO₂) dan pelat negatif (Pb) sama-sama bereaksi dengan asam sulfat membentuk timbal sulfat (PbSO₄) dan menghasilkan air (H₂O) sehingga SG elektrolit turun.', value: 'Tegangan terminal saat discharge lebih rendah daripada OCV akibat penurunan internal (hukum Ohm: V = E - I·r).', narr: 'Discharge adalah proses pelepasan muatan listrik aki ke beban. Saat discharge, asam sulfat terikat menjadi timbal sulfat dan air sehingga berat jenis elektrolit turun.' },
    { term: 'Self-Discharge (Pengurasan Sendiri)', abbr: 'Self-Discharge', cat: 'kimia', keywords: 'self discharge pengurasan sendiri simpan lama gudang storage reaksi internal', def: 'Penurunan muatan baterai secara alami meskipun tidak terhubung dengan beban listrik eksternal apa pun. Penyebabnya adalah reaksi kimia sekunder (lokal) yang terus berlangsung lambat di dalam sel dan konduksi ion melalui elektrolit. Laju self-discharge meningkat seiring suhu ruangan yang tinggi.', value: 'Aki timbal-asam baru bisa kehilangan sekitar 3–5% muatan per bulan pada suhu sejuk (25°C), dan jauh lebih cepat di tempat panas.', narr: 'Self discharge adalah kehilangan muatan aki secara alami saat disimpan tanpa beban. Semakin panas suhu penyimpanan, semakin cepat aki kehilangan muatannya.' },
    { term: 'IC Regulator (Pengatur Tegangan)', abbr: 'IC Regulator', cat: 'kelistrikan', keywords: 'ic regulator tegangan alternator charging overcharge 14 volt', def: 'Komponen elektronik pada alternator yang mengatur kuat medan magnet (arus rotor / field coil) agar tegangan pengisian ke baterai dan beban kendaraan tetap konstan pada rentang aman, tidak peduli apakah putaran mesin sedang idle atau RPM tinggi.', value: 'Tegangan pengisian normal sistem 12V umumnya 13,8–14,4 V (dapat naik hingga 14,7 V pada sistem pengisian hemat energi tertentu). Jika rusak, overcharge bisa >15 V dan merusak aki.', narr: 'IC regulator adalah pengatur tegangan keluaran alternator agar tetap stabil di sekitar tiga belas koma delapan sampai empat belas koma empat volt dan mencegah aki terisi berlebihan.' },
    { term: 'Dioda Rectifier (Penyearah Alternator)', abbr: 'Rectifier', cat: 'kelistrikan', keywords: 'dioda rectifier penyearah arus bolak balik dc ac jembatan dioda bridge', def: 'Susunan dioda (biasanya bridge rectifier 6 atau 8 dioda) di dalam alternator yang mengubah arus bolak-balik (AC) hasil induksi kumparan stator menjadi arus searah (DC) untuk mengisi baterai dan menyuplai kelistrikan mobil.', value: 'Jika salah satu dioda rectifier putus, terjadi ripple voltage (tegangan berdenyut tidak rata) dan kapasitas pengisian alternator menurun drastis.', narr: 'Dioda rectifier adalah penyearah arus pada alternator yang mengubah listrik bolak-balik menjadi arus searah untuk mengisi aki.' },
    { term: 'BMS (Battery Management System)', abbr: 'BMS', cat: 'kelistrikan', keywords: 'bms battery management system monitor sensor i-bbs kecerdasan pengisian start stop', def: 'Sistem elektronik (pada baterai atau sensor terminal negatif mobil modern) yang memantau tegangan, arus masuk/keluar, suhu baterai, SOC, dan SOH secara real time. BMS bekerja sama dengan ECU mesin untuk mengatur strategi pengisian hemat bahan bakar (intelligent charging).', value: 'Pada mobil dengan IBS/BMS, melepas terminal aki atau mengganti aki baru kerap memerlukan prosedur "battery registration / BMS reset" dengan scan tool.', narr: 'B M S adalah sistem manajemen baterai pada mobil modern yang memantau muatan, suhu, dan arus aki untuk mengoptimalkan pengisian oleh alternator.' },
    { term: 'Air Zuur vs Air Suling (Penambahan Elektrolit)', abbr: 'Air Zuur', cat: 'k3', keywords: 'air zuur air suling air aki demineralized distilled water battery tambah isi', def: 'Air zuur (air aki cair merk "Accu Zuur") adalah larutan asam sulfat pekat yang dipakai untuk pengisian pertama pada aki basah baru yang masih kering. Air suling / demineralized water adalah air murni tanpa mineral yang dipakai untuk menambah volume elektrolit saat air murni menguap akibat panas/charging normal.', value: 'Jangan menambah air zuur ke aki yang kekurangan cairan akibat penguapan! Menambah air zuur membuat elektrolit terlalu pekat (asam berlebih) dan merusak pelat. Gunakan air suling (aki) hingga garis batas atas (upper level).', narr: 'Air zuur mengandung asam sulfat pekat dan hanya dipakai untuk mengisi aki baru pertama kali. Untuk menambah level cairan yang berkurang karena penguapan, gunakan air suling atau air aki murni, bukan air zuur.' },
    { term: 'Gas Hidrogen (H₂) pada Baterai', abbr: 'H₂', cat: 'k3', keywords: 'gas hidrogen h2 ledakan meledak percikan api rokok hydrogen explosion k3', def: 'Saat baterai diisi (charging), terutama menjelang penuh atau saat overcharge, reaksi elektrolisis air menghasilkan gas hidrogen (H₂) pada kutub negatif dan oksigen (O₂) pada kutub positif. Gas hidrogen sangat ringan, mudah terbakar, dan sangat mudah meledak bila bercampur udara dalam ruang terbatas lalu terkena api atau percikan listrik.', value: 'Rasio ledak gas H₂ di udara sangat luas (4%–75% volume udara). Wajib menjauhkan korek api, rokok, dan percikan kunci pas saat melepas baterai yang baru di-charge.', narr: 'Baterai timbal asam menghasilkan gas hidrogen saat diisi daya. Gas hidrogen sangat mudah meledak jika terkena api atau percikan listrik. Oleh karena itu area pengisian harus berventilasi baik dan bebas rokok atau api terbuka.' },
    { term: 'Korsleting (Hubung Singkat)', abbr: 'Short Circuit', cat: 'k3', keywords: 'korsleting hubung singkat short circuit arus besar kunci pas percikan kebakaran', def: 'Kondisi terhubungnya dua titik bertegangan berbeda (misal terminal positif dengan terminal negatif atau massa bodi kendaraan) melalui penghantar beresistansi sangat kecil seperti kunci pas logam. Akibatnya arus listrik melonjak ekstrem dalam sepersekian detik.', value: 'Aki mobil dapat mengeluarkan ratusan hingga ribuan ampere saat short circuit — cukup untuk melelehkan mata kunci pas dan menyebabkan luka bakar berat.', narr: 'Korsleting atau hubung singkat terjadi ketika kutub positif dan negatif terhubung langsung dengan penghantar logam. Arus yang melonjak dapat melelehkan logam dan menyebabkan luka bakar serius.' }
  ];

  function updateGlossary() {
    const list = $('glossaryList');
    if (!list) return;
    const q = state.glossaryQuery.trim().toLowerCase();
    const cat = state.glossaryCat;

    $$('#glossaryCatBar .glossary-cat-btn').forEach((b) => b.classList.toggle('active', b.dataset.cat === cat));

    const filtered = glossaryData.filter((item) => {
      if (cat !== 'all' && item.cat !== cat) return false;
      if (!q) return true;
      const hay = `${item.term} ${item.abbr} ${item.keywords} ${item.def} ${item.value}`.toLowerCase();
      return q.split(/\s+/).every((token) => hay.includes(token));
    });

    setText('glossaryCount', `${filtered.length} dari ${glossaryData.length} istilah`);

    if (!filtered.length) {
      list.innerHTML = `<div class="glossary-empty">
        <p><strong>Istilah tidak ditemukan.</strong></p>
        <p>Coba kata kunci lain (misalnya: <em>tegangan</em>, <em>CCA</em>, <em>SG</em>, <em>kristal</em>, atau <em>hidrogen</em>).</p>
      </div>`;
      return;
    }

    list.innerHTML = filtered.map((item, idx) => `
      <article class="glossary-card">
        <div class="glossary-card-top">
          <span class="glossary-abbr">${escapeHtml(item.abbr)}</span>
          <span class="glossary-cat">${escapeHtml(glossaryCatLabels[item.cat] || item.cat)}</span>
        </div>
        <h3 class="glossary-term">${escapeHtml(item.term)}</h3>
        <p class="glossary-def">${escapeHtml(item.def)}</p>
        <div class="glossary-value"><strong>Acuan / Contoh:</strong> ${escapeHtml(item.value)}</div>
        <div class="glossary-card-foot">
          <button type="button" class="btn btn-ghost btn-small glossary-speak-btn" data-gidx="${glossaryData.indexOf(item)}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>
            <span>Bacakan Istilah</span>
          </button>
        </div>
      </article>
    `).join('');

    $$('#glossaryList .glossary-speak-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = glossaryData[Number(btn.dataset.gidx)];
        if (!item) return;
        narrate(`Istilah ${item.term}. ${item.narr || (item.def + ' ' + item.value)}`, true);
      });
    });
  }

  function openGlossary() {
    const ov = $('glossaryOverlay');
    if (!ov) return;
    closeGuide(false);
    updateGlossary();
    ov.hidden = false;
    syncOverlayTriggers();
    focusWithoutScroll($('glossarySearch'));
  }
  function closeGlossary(restoreFocus = true) {
    const ov = $('glossaryOverlay');
    const wasOpen = !!(ov && !ov.hidden);
    if (wasOpen) ov.hidden = true;
    syncOverlayTriggers();
    if (wasOpen && restoreFocus) focusWithoutScroll($('btnOpenGlossary'));
  }
  function toggleGlossary() {
    const ov = $('glossaryOverlay');
    if (ov && !ov.hidden) closeGlossary();
    else openGlossary();
  }

  // --------------------------------------------------
  // IDENTITAS SISWA, RINGKASAN & LAPORAN CETAK
  // --------------------------------------------------
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isOrderCorrect(group) {
    const arr = getOrderState(group);
    const correct = orderCorrect[group];
    return arr.length === correct.length && arr.every((s, i) => s === correct[i]);
  }

  function computePredikat() {
    const parts = [];
    if (state.lastExamScore !== null) {
      parts.push(state.lastExamScore);
    } else if (state.lastQuizScore !== null && state.lastQuizTotal > 0) {
      parts.push((state.lastQuizScore / state.lastQuizTotal) * 100);
    }
    if (Object.keys(state.caseChecked).length > 0 || state.caseSolved.size > 0) {
      parts.push((state.caseSolved.size / diagnosisCases.length) * 100);
    }
    const orderDoneCount = (getOrderState('remove').length === 3 ? 1 : 0) + (getOrderState('install').length === 3 ? 1 : 0);
    if (orderDoneCount > 0) {
      parts.push(((isOrderCorrect('remove') ? 1 : 0) + (isOrderCorrect('install') ? 1 : 0)) / 2 * 100);
    }
    if (!parts.length) {
      return { label: 'Dalam Proses (Belum Ada Nilai)', cls: 'tag-blue', avg: null };
    }
    const avg = Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
    if (avg >= 85) return { label: 'Sangat Baik', cls: 'tag-green', avg };
    if (avg >= 70) return { label: 'Baik', cls: 'tag-blue', avg };
    if (avg >= 55) return { label: 'Cukup', cls: 'tag-amber', avg };
    return { label: 'Perlu Bimbingan', cls: 'tag-red', avg };
  }

  function updateSummaryUI() {
    const visitedPct = Math.round((state.visited.size / state.totalModules) * 100);
    setText('sumModules', `${state.visited.size} dari ${state.totalModules} modul (${visitedPct}%)`);
    const bar = $('sumModulesBar');
    if (bar) bar.style.width = visitedPct + '%';

    if (state.lastQuizScore !== null) {
      const pct = state.lastQuizTotal ? Math.round((state.lastQuizScore / state.lastQuizTotal) * 100) : 0;
      setText('sumQuiz', `${state.lastQuizScore} dari ${state.lastQuizTotal} benar (${pct}%)`);
    } else {
      setText('sumQuiz', 'Belum dikerjakan');
    }

    if (state.lastExamScore !== null) {
      setText('sumExam', `${state.lastExamScore} dari 100` + (state.bestExamScore !== null ? ` (terbaik ${state.bestExamScore})` : ''));
    } else {
      setText('sumExam', 'Belum mengikuti ujian');
    }
    setText('sumGuide', `${state.guideDone.size} dari ${guideTasks.length} tugas selesai`);

    const best = Math.max(state.caseBest, state.caseSolved.size);
    setText('sumCases', `${state.caseSolved.size} dari 4 kasus tuntas` + (best > 0 ? ` (terbaik ${best}/4)` : ''));

    const rOk = isOrderCorrect('remove'), iOk = isOrderCorrect('install');
    setText('sumOrder', `Melepas: ${rOk ? 'benar' : 'belum'} • Memasang: ${iOk ? 'benar' : 'belum'}`);

    const pred = computePredikat();
    const predEl = $('sumPredikat');
    if (predEl) {
      predEl.textContent = pred.avg !== null ? `${pred.label} (rata-rata ${pred.avg}%)` : pred.label;
      predEl.className = 'part-tag ' + pred.cls;
    }
  }

  function saveStudentInfo(editedId) {
    const nameEl = $('stuName'), clsEl = $('stuClass'), noEl = $('stuNo');
    if (nameEl) state.student.name = nameEl.value;
    if (clsEl) state.student.kelas = clsEl.value;
    if (noEl) state.student.no = noEl.value;
    try { localStorage.setItem('bateraiStudentInfo', JSON.stringify(state.student)); } catch (_) {}
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setText('stuSaveStatus', `Tersimpan otomatis di browser ini (terakhir ${hh}:${mm}).`);
    if ((editedId === 'stuName' || editedId === 'stuClass') && state.student.name.trim() && state.student.kelas.trim()) {
      state.guideFlags.m5_identity = true;
    }
    evaluateGuideTasks();
  }

  function loadStudentIntoForm() {
    if ($('stuName')) $('stuName').value = state.student.name || '';
    if ($('stuClass')) $('stuClass').value = state.student.kelas || '';
    if ($('stuNo')) $('stuNo').value = state.student.no || '';
  }

  function buildPrintReport() {
    const target = $('printReport');
    if (!target) return;

    const st = state.student;
    const now = new Date();
    const tanggal = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const visitedPct = Math.round((state.visited.size / state.totalModules) * 100);

    const moduleNotes = {
      1: `Hotspot terakhir diamati: ${(m1Parts[state.m1Selected] || {}).title || '-'}`,
      2: `Komponen: ${(m2Parts[state.m2Selected] || {}).title || '-'}; Perbandingan tipe: ${(m2BatteryTypes[state.m2BatteryType] || {}).short || '-'}`,
      3: `Posisi kunci terakhir: ${state.m3Key}; SOC simulasi: ${Math.round(state.m3Soc)}%`,
      4: `Skenario: ${(m4Scenarios[state.m4Scenario] || {}).title || '-'}; Multimeter: ${($('mmResultBadge') || {}).textContent || '-'}; SG: ${($('hydroSg') || {}).textContent || '-'}; Load test: ${state.ltLastResult ? state.ltLastResult.short : 'belum dijalankan'}; Arus bocor: ${state.pdLastShort || '-'}`,
      5: `K3 lepas/pasang: ${isOrderCorrect('remove') ? 'Benar' : 'Belum'}/${isOrderCorrect('install') ? 'Benar' : 'Belum'}; Simulasi K3: ${(k3SimScenarios[state.k3Sim] || {}).title || '-'}; Kuis mode ${state.quizMode === 'exam' ? 'Ujian' : 'Latihan'}`
    };

    const moduleRows = [1, 2, 3, 4, 5].map((m) => {
      const seen = state.visited.has(m);
      return `<tr><td style="text-align:center">Modul ${m}</td><td>${escapeHtml(moduleTitles[m])}</td><td>${seen ? 'Dikunjungi' : 'Belum dibuka'}</td><td>${escapeHtml(moduleNotes[m])}</td></tr>`;
    }).join('');

    const quizPct = state.lastQuizScore !== null && state.lastQuizTotal
      ? Math.round((state.lastQuizScore / state.lastQuizTotal) * 100) : null;
    const quizStr = state.lastQuizScore !== null
      ? `${state.lastQuizScore} dari ${state.lastQuizTotal} soal benar (${quizPct}%)`
      : 'Belum diperiksa / belum dikerjakan';

    const pred = computePredikat();
    const predStr = pred.avg !== null ? `${pred.label} (rata-rata capaian ${pred.avg}%)` : pred.label;

    let quizDetailHtml = '';
    if (state.quizDetails.length) {
      const rows = state.quizDetails.map((d, i) => `
        <tr>
          <td style="text-align:center">${i + 1}</td>
          <td>${escapeHtml(d.topic)}</td>
          <td style="text-align:center;font-weight:700;color:${d.correct ? '#15803D' : '#B91C1C'}">${d.correct ? 'Benar' : 'Salah'}</td>
          <td>${escapeHtml(d.correct ? d.rightText : ('Benar: ' + d.rightText + ' — Jawaban siswa: ' + d.userText))}</td>
        </tr>`).join('');
      quizDetailHtml = `
        <h3 class="pr-h2">D. Rincian Jawaban Evaluasi Terakhir yang Diperiksa (${state.quizDetailsMode === 'exam' ? 'Ujian' : 'Latihan'})</h3>
        <table class="pr-table pr-table-small">
          <thead><tr><th style="width:8mm">No</th><th style="width:38mm">Topik</th><th style="width:18mm">Hasil</th><th>Keterangan Jawaban</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    }

    const advice = [];
    if (state.visited.size < 5) {
      advice.push('Beberapa modul belum dibuka; selesaikan seluruh modul 1 sampai 5 agar materi tuntas.');
    }
    if (quizPct === null) {
      advice.push('Kerjakan dan periksa kuis pada Modul 5 agar nilai evaluasi terisi pada laporan.');
    } else if (state.quizDetails.some((d) => !d.correct)) {
      const topics = Array.from(new Set(state.quizDetails.filter((d) => !d.correct).map((d) => d.topic)));
      advice.push('Perkuat kembali topik yang masih salah pada kuis: ' + topics.join(', ') + '.');
    }
    if (state.lastExamScore !== null && state.lastExamScore < 70) {
      advice.push(`Nilai ujian terakhir ${state.lastExamScore} (skala 100) masih di bawah target ketuntasan umum 70. Pelajari kembali pembahasan soal dan ulangi ujian.`);
    }
    if (state.guideDone.size < guideTasks.length) {
      advice.push(`Tugas praktikum terpandu baru selesai ${state.guideDone.size} dari ${guideTasks.length} tugas. Gunakan tombol Panduan (tombol P) dan fitur Buka Aktivitas untuk menyelesaikan tugas yang tersisa.`);
    }
    if (state.caseSolved.size < diagnosisCases.length) {
      advice.push(`Latihan studi kasus diagnosis baru tuntas ${state.caseSolved.size} dari 4 kasus; ulangi analisis data pemeriksaan pada kasus yang belum tuntas.`);
    }
    if (!isOrderCorrect('remove') || !isOrderCorrect('install')) {
      advice.push('Latih kembali urutan pelepasan dan pemasangan terminal sesuai prosedur K3.');
    }
    if (!advice.length) {
      advice.push('Seluruh aktivitas modul, studi kasus, praktik urutan K3, dan kuis telah diselesaikan dengan sangat baik. Pertahankan!');
    }

    const safeName = escapeHtml(st.name || '-');
    const safeKelas = escapeHtml(st.kelas || '-');
    const safeNo = escapeHtml(st.no || '-');

    target.innerHTML = `
      <div class="pr-header">
        <div class="pr-kicker">MEDIA PEMBELAJARAN INTERAKTIF</div>
        <h1 class="pr-title">Laporan Hasil Belajar Baterai (Aki) Kendaraan Ringan</h1>
        <p class="pr-sub">Mata Pelajaran / Topik: Teknologi dan Rekayasa Otomotif — Baterai Lead-Acid 12V ("Aki dalam Aksi")</p>
      </div>

      <h2 class="pr-h2">A. Identitas Peserta Didik</h2>
      <table class="pr-table">
        <tbody>
          <tr><th>Nama Lengkap</th><td>${safeName}</td><th>Tanggal Cetak</th><td>${escapeHtml(tanggal)}</td></tr>
          <tr><th>Kelas</th><td>${safeKelas}</td><th>Nomor Absen</th><td>${safeNo}</td></tr>
        </tbody>
      </table>

      <h2 class="pr-h2">B. Rekapitulasi Aktivitas Modul</h2>
      <p class="pr-note">Modul dikunjungi: ${state.visited.size} dari 5 modul (${visitedPct}%).</p>
      <table class="pr-table pr-table-small">
        <thead><tr><th style="width:20mm">Modul</th><th style="width:48mm">Materi</th><th style="width:26mm">Status</th><th>Aktivitas / Kondisi Terakhir</th></tr></thead>
        <tbody>${moduleRows}</tbody>
      </table>

      <h2 class="pr-h2">C. Hasil Evaluasi</h2>
      <table class="pr-table">
        <tbody>
          <tr><th>Skor Kuis Latihan</th><td>${escapeHtml(quizStr)}</td></tr>
          <tr><th>Nilai Ujian (Skala 100)</th><td>${state.lastExamScore !== null ? `<strong>${state.lastExamScore}</strong> dari 100 (nilai terbaik ${state.bestExamScore})` : 'Belum mengikuti ujian'}</td></tr>
          <tr><th>Tugas Praktikum Terpandu</th><td>${state.guideDone.size} dari ${guideTasks.length} tugas selesai (${Math.round((state.guideDone.size / guideTasks.length) * 100)}%)</td></tr>
          <tr><th>Studi Kasus Diagnosis</th><td>${state.caseSolved.size} dari 4 kasus tuntas (skor terbaik ${Math.max(state.caseBest, state.caseSolved.size)}/4)</td></tr>
          <tr><th>Praktik Urutan Terminal K3</th><td>Melepas: ${isOrderCorrect('remove') ? 'Benar' : 'Belum benar / belum selesai'} &bull; Memasang: ${isOrderCorrect('install') ? 'Benar' : 'Belum benar / belum selesai'}</td></tr>
          <tr><th>Predikat Pembelajaran</th><td><strong>${escapeHtml(predStr)}</strong></td></tr>
        </tbody>
      </table>

      ${quizDetailHtml}

      <h2 class="pr-h2">${quizDetailHtml ? 'E' : 'D'}. Saran Tindak Lanjut</h2>
      <ul class="pr-advice">${advice.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>

      <div class="pr-signatures">
        <div class="pr-sign-box">
          <p>Mengetahui,<br/>Guru Pembimbing</p>
          <div class="pr-sign-space"></div>
          <p class="pr-sign-line">( ................................................ )</p>
        </div>
        <div class="pr-sign-box">
          <p>${escapeHtml(tanggal)}<br/>Peserta Didik</p>
          <div class="pr-sign-space"></div>
          <p class="pr-sign-line">( ${st.name ? safeName : '................................................'} )</p>
        </div>
      </div>

      <p class="pr-footer">Gambar komponen dan alat pada media ini dibuat dengan AI (ChatGPT) sebagai ilustrasi pembelajaran; bentuk dan detailnya dapat berbeda dari benda asli. Dokumen ini dibuat otomatis oleh media pembelajaran interaktif "Aki dalam Aksi". Nilai tegangan, arus, dan berat jenis yang digunakan adalah acuan pembelajaran untuk aki lead-acid 12V.</p>
    `;
  }

  function handleOrderChipClick(chip) {
    const group = chip.dataset.group;
    const step = chip.dataset.step;
    const arr = getOrderState(group);
    const correct = orderCorrect[group];
    if (arr.includes(step) || arr.length >= correct.length) return;
    arr.push(step);
    setOrderState(group, arr);
    saveOrderStoredState();
    renderOrder(group);
    if (isOrderCorrect('remove')) state.guideFlags.orderRemoveOk = true;
    if (isOrderCorrect('install')) state.guideFlags.orderInstallOk = true;
    const fb = $(group === 'remove' ? 'orderRemoveFeedback' : 'orderInstallFeedback');
    if (arr.length === correct.length && fb) {
      narrate(`${chip.textContent}. ${fb.textContent}`);
    } else {
      narrate(chip.textContent);
    }
  }

  function resetOrder(speakIt = false) {
    state.orderRemove = [];
    state.orderInstall = [];
    saveOrderStoredState();
    renderOrder('remove');
    renderOrder('install');
    updateSummaryUI();
    if (speakIt) narrate('Urutan latihan terminal direset. Silakan susun ulang langkah yang benar.');
  }

  function restoreOrderState() {
    renderOrder('remove');
    renderOrder('install');
    updateSummaryUI();
  }


  // --------------------------------------------------
  // RESET PER MODULE
  // --------------------------------------------------
  function resetCurrentModule() {
    if (narasi) narasi.stop();
    const m = state.currentModule;
    if (m === 1) {
      clearM1Flows();
      selectM1Part('battery');
      setText('m1StatusPill', 'Mode: Siap');
      $('m1StatusPill').className = 'pill pill-live';
      $('m1StatusPill').style.background = '';
      $('m1StatusPill').style.color = '';
      $('m1StatusPill').style.borderColor = '';
    } else if (m === 2) {
      selectM2Part('case');
      selectM2BatteryType('wet', false);
    } else if (m === 3) {
      state.m3Key = 'OFF';
      state.m3Soc = 80;
      if (m3TickId) { cancelAnimationFrame(m3TickId); m3TickId = null; }
      updateM3UI();
    } else if (m === 4) {
      applyM4Scenario('normal');
      state.mmCond = 'normal'; state.mmLoad = 'OFF'; state.mmProbe = 'correct';
      updateMultimeter(false);
      state.hydroType = 'wet'; state.hydroCond = 'full';
      updateHydrometer(false);
      state.ltCond = 'good';
      resetLoadTest();
      state.pdCond = 'normal'; state.pdKey = 'OFF'; state.pdBlown = false;
      updateParasiticDrain(false);
      resetCaseActivity(false);
    } else if (m === 5) {
      resetOrder();
      setK3Sim('safe', false);
      buildQuizSet(state.quizCount || 5, state.quizShuffle, false);
    }
  }

  // --------------------------------------------------
  // EVENT WIRING
  // --------------------------------------------------
  function bindEvents() {
    // Stepper
    $$('.step-item').forEach((btn) => {
      btn.addEventListener('click', () => goToModule(Number(btn.dataset.module)));
    });

    // Nav buttons
    $('btnPrev').addEventListener('click', prevModule);
    $('btnNext').addEventListener('click', nextModule);
    $('btnResetModule').addEventListener('click', resetCurrentModule);

    // Mobile menu
    $('mobileMenuBtn').addEventListener('click', toggleSidebar);
    // Menu alat di kepala halaman (layar sempit)
    const topbar = document.querySelector('.topbar');
    const setTopMenu = (open) => {
      topbar.classList.toggle('menu-open', open);
      $('topMoreBtn').setAttribute('aria-expanded', String(open));
    };
    $('topMoreBtn').addEventListener('click', () => setTopMenu(!topbar.classList.contains('menu-open')));
    document.addEventListener('click', (e) => { if (e.target.closest('.content, .footer-nav, .sidebar')) setTopMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setTopMenu(false); });

    // Module 1 hotspots
    $$('#module-1 [data-part]').forEach((el) => {
      el.addEventListener('click', () => {
        selectM1Part(el.dataset.part, true);
        state.guideTrack.m1parts.add(el.dataset.part);
        evaluateGuideTasks();
      });
    });
    $('m1PlayFlow').addEventListener('click', () => {
      playM1Discharge();
      state.guideFlags.m1_discharge = true;
      evaluateGuideTasks();
    });
    $('m1PlayCharge').addEventListener('click', () => {
      playM1Charge();
      state.guideFlags.m1_charge = true;
      evaluateGuideTasks();
    });

    // Module 2 hotspots
    // Delegasi: berlaku untuk tombol komponen dan hotspot di atas foto.
    const pickM2 = (e) => {
      const el = e.target.closest('[data-bpart]');
      if (!el) return false;
      selectM2Part(el.dataset.bpart, true);
      state.guideTrack.m2parts.add(el.dataset.bpart);
      evaluateGuideTasks();
      return true;
    };
    $('m2Foto').addEventListener('click', pickM2);
    $('m2Foto').addEventListener('keydown', (e) => {
      // Tombol HTML sudah memicu click sendiri; hotspot SVG tidak.
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.bk-spot')) { e.preventDefault(); pickM2(e); }
    });
    window.BateraiFoto.show($('m2Main'), 'm2-potongan.jpg', 'Aki peraga yang dipotong', {
      hotspots: true,
      labels: Object.fromEntries(Object.entries(m2Parts).map(([k, v]) => [k, v.title]))
    });
    $$('#m2ViewBar [data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.m2View = btn.dataset.view;
        $$('#m2ViewBar [data-view]').forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        showM2TypePhoto();
      });
    });
    $('m2Reset').addEventListener('click', () => selectM2Part('case'));

    // Module 2: Perbandingan tipe aki
    $$('#batteryTypeBar .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectM2BatteryType(btn.dataset.btype, true);
        state.guideTrack.m2types.add(btn.dataset.btype);
        evaluateGuideTasks();
      });
    });

    // Module 3
    $$('#keyButtons .key-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setM3Key(btn.dataset.key, true);
        const k = btn.dataset.key;
        if (k === 'START' || k === 'RUN') state.guideTrack.m3keys.add(k);
        if (k === 'ACC') state.guideFlags.m3_acc = true;
        if (k === 'START' && state.m3Soc <= 30) state.guideFlags.m3_lowstart = true;
        evaluateGuideTasks();
      });
    });
    $('socSlider').addEventListener('input', (e) => {
      state.m3Soc = Number(e.target.value);
      // If running, keep simulation but update base
      updateM3UI();
      if (state.m3Key === 'START' && state.m3Soc <= 30 && !state.guideFlags.m3_lowstart) {
        state.guideFlags.m3_lowstart = true;
        evaluateGuideTasks();
      }
    });
    $('socSlider').addEventListener('change', () => {
      state.guideFlags.m3_soc = true;
      if (state.m3Key === 'START' && state.m3Soc <= 30) state.guideFlags.m3_lowstart = true;
      evaluateGuideTasks();
      narrate(`Kapasitas muatan diatur ke ${Math.round(state.m3Soc)} persen. Tegangan saat ini sekitar ${getM3Voltage().toFixed(1)} Volt.`);
    });

    // Module 4
    $$('#scenarioBar .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyM4Scenario(btn.dataset.scenario, true));
    });

    // Module 4: Multimeter
    $$('#mmCondBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => { state.mmCond = btn.dataset.mmcond; updateMultimeter(true); });
    });
    $$('#mmLoadBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mmLoad = btn.dataset.mmload;
        updateMultimeter(true);
        if (state.mmProbe === 'correct') state.guideTrack.mmload.add(btn.dataset.mmload);
        evaluateGuideTasks();
      });
    });
    $$('#mmProbeBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => { state.mmProbe = btn.dataset.mmprobe; updateMultimeter(true); });
    });
    const btnMmNarr = $('btnMmNarr');
    if (btnMmNarr) btnMmNarr.addEventListener('click', () => narrate(state.mmLastNarr, true));

    // Module 4: tab alat
    const m4Tabs = $$('#m4Tabs [role="tab"]');
    m4Tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectM4Tab(tab.dataset.tab));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        e.stopPropagation();
        selectM4Tab(m4Tabs[(i + step + m4Tabs.length) % m4Tabs.length].dataset.tab, true);
      });
    });
    const m5Tabs = $$('#m5Tabs [role="tab"]');
    m5Tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectM5Tab(tab.dataset.tab));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        e.stopPropagation();
        selectM5Tab(m5Tabs[(i + step + m5Tabs.length) % m5Tabs.length].dataset.tab, true);
      });
    });

    // Lembar penjelasan di HP (Modul 1 & 2): muncul saat bagian dipilih pengguna
    document.addEventListener('click', (e) => {
      if (e.target.closest('.bk-sheet-close')) { closeSheets(); return; }
      const m1 = e.target.closest('#module-1 [data-part]');
      const m2 = e.target.closest('#m2Foto [data-bpart]');
      if (m1) $('m1InfoCard').classList.add('open');
      if (m2) $('m2InfoCard').classList.add('open');
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheets(); });

    window.BateraiRig.init((probe) => {
      state.mmProbe = probe;
      updateMultimeter(true);
    });

    // Module 4: Hydrometer
    $$('#hydroTypeBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.hydroType = btn.dataset.hydrotype;
        updateHydrometer(true);
        state.guideTrack.hydrotype.add(btn.dataset.hydrotype);
        evaluateGuideTasks();
      });
    });
    $$('#hydroCondBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => { state.hydroCond = btn.dataset.hydrocond; updateHydrometer(true); });
    });
    const btnHydroNarr = $('btnHydroNarr');
    if (btnHydroNarr) btnHydroNarr.addEventListener('click', () => narrate(state.hydroLastNarr, true));

    // Module 4: Load Test (Uji Beban)
    $$('#ltCondBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ltCond = btn.dataset.ltcond;
        resetLoadTest();
        narrate(`Kondisi aki untuk load test diatur ke ${(ltProfiles[state.ltCond] || {}).label || ''}. Tegangan istirahat awal ${($('ltVoltVal') || {}).textContent || ''}. Tekan Mulai Load Test untuk menguji.`);
      });
    });
    const btnLtStart = $('btnLoadTestStart');
    if (btnLtStart) btnLtStart.addEventListener('click', startLoadTest);
    const btnLtReset = $('btnLoadTestReset');
    if (btnLtReset) btnLtReset.addEventListener('click', () => { resetLoadTest(); });
    const btnLtNarr = $('btnLtNarr');
    if (btnLtNarr) btnLtNarr.addEventListener('click', () => narrate(state.ltLastNarr, true));

    // Module 4: Uji Arus Bocor (Parasitic Drain)
    $$('#pdCondBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pdCond = btn.dataset.pdcond;
        updateParasiticDrain(true);
        if (state.pdKey === 'OFF' && !state.pdBlown) {
          state.guideTrack.pdcond.add(btn.dataset.pdcond);
        }
        evaluateGuideTasks();
      });
    });
    $$('#pdKeyBtns .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pdKey = btn.dataset.pdkey;
        updateParasiticDrain(true);
      });
    });
    const btnPdTrap = $('btnPdStartTrap');
    if (btnPdTrap) {
      btnPdTrap.addEventListener('click', () => {
        if (state.pdBlown) return;
        state.pdBlown = true;
        updateParasiticDrain(false);
        state.guideFlags.m4_drain_start = true;
        evaluateGuideTasks();
        narrate(state.pdLastNarr);
        showToast('Sekring Multimeter Putus!', 'Multimeter terpasang seri tidak boleh dilewati arus starter. Klik Ganti Sekring & Lepas Alat untuk memulihkan.', 'warn');
      });
    }
    const btnPdFix = $('btnPdFuseFix');
    if (btnPdFix) {
      btnPdFix.addEventListener('click', () => {
        state.pdBlown = false;
        state.pdKey = 'OFF';
        updateParasiticDrain(false);
        narrate('Sekring multimeter 10 ampere telah diganti. Kabel negatif aki dipasang kembali secara langsung dan kunci kontak dikembalikan ke O F F. Sekarang alat sudah aman digunakan kembali sesuai prosedur.', true);
        showToast('Alat Berhasil Dipulihkan', 'Sekring 10A baru terpasang, kabel negatif aki tersambung langsung, kunci OFF.', 'ok');
      });
    }
    const btnPdNarr = $('btnPdNarr');
    if (btnPdNarr) btnPdNarr.addEventListener('click', () => narrate(state.pdLastNarr, true));

    // Module 4: Studi kasus
    const btnCaseCheck = $('btnCaseCheck');
    if (btnCaseCheck) btnCaseCheck.addEventListener('click', checkCase);
    const btnCasePrev = $('btnCasePrev');
    if (btnCasePrev) btnCasePrev.addEventListener('click', () => selectCase(state.caseIndex - 1, true));
    const btnCaseNext = $('btnCaseNext');
    if (btnCaseNext) btnCaseNext.addEventListener('click', () => selectCase(state.caseIndex + 1, true));
    const btnCaseNarr = $('btnCaseNarr');
    if (btnCaseNarr) btnCaseNarr.addEventListener('click', narrateCurrentCase);
    const btnCaseReset = $('btnCaseReset');
    if (btnCaseReset) btnCaseReset.addEventListener('click', () => resetCaseActivity(true));

    // Module 5: Simulasi risiko K3
    $$('#k3SimBar .scenario-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setK3Sim(btn.dataset.k3sim, true);
        state.guideTrack.k3sim.add(btn.dataset.k3sim);
        evaluateGuideTasks();
      });
    });

    // Module 5 ordering
    $$('.order-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        handleOrderChipClick(chip);
        evaluateGuideTasks();
      });
    });
    $('m5ResetOrder').addEventListener('click', () => resetOrder(true));

    // Quiz
    $('btnCheckQuiz').addEventListener('click', () => checkQuiz(false));
    $('btnResetQuiz').addEventListener('click', () => resetQuiz(true));
    const quizModeSel = $('quizModeSel');
    if (quizModeSel) {
      quizModeSel.addEventListener('change', (e) => {
        state.quizMode = e.target.value === 'exam' ? 'exam' : 'practice';
        buildQuizSet(state.quizCount, state.quizShuffle, true);
      });
    }
    const quizTimeSel = $('quizTimeSel');
    if (quizTimeSel) {
      quizTimeSel.addEventListener('change', (e) => {
        if (examInProgress()) return;
        state.quizTimeLimit = Math.max(0, Number(e.target.value) || 0);
        if (state.quizMode === 'exam') buildQuizSet(state.quizCount, state.quizShuffle, false);
      });
    }
    const quizCountSel = $('quizCountSel');
    if (quizCountSel) {
      quizCountSel.addEventListener('change', (e) => {
        if (examInProgress()) return;
        buildQuizSet(Number(e.target.value), state.quizShuffle, true);
      });
    }
    const quizShuffleChk = $('quizShuffleChk');
    if (quizShuffleChk) {
      quizShuffleChk.addEventListener('change', (e) => {
        if (examInProgress()) return;
        buildQuizSet(state.quizCount, e.target.checked, true);
      });
    }
    const btnShuffleQuiz = $('btnShuffleQuiz');
    if (btnShuffleQuiz) {
      btnShuffleQuiz.addEventListener('click', () => {
        if (examInProgress()) return;
        buildQuizSet(state.quizCount, true, true);
      });
    }

    // Identitas siswa & cetak laporan
    ['stuName', 'stuClass', 'stuNo'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('input', () => saveStudentInfo(id));
    });
    const btnPrint = $('btnPrintReport');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        saveStudentInfo();
        buildPrintReport();
        window.print();
      });
    }
    window.addEventListener('beforeprint', buildPrintReport);

    // Panduan Praktikum (drawer) & Glosarium (modal)
    const btnOpenGuide = $('btnOpenGuide');
    if (btnOpenGuide) btnOpenGuide.addEventListener('click', toggleGuide);
    const btnCloseGuide = $('btnCloseGuide');
    if (btnCloseGuide) btnCloseGuide.addEventListener('click', () => closeGuide());
    const guideOverlay = $('guideOverlay');
    if (guideOverlay) guideOverlay.addEventListener('click', (e) => { if (e.target === guideOverlay) closeGuide(); });
    const btnResetGuide = $('btnResetGuide');
    if (btnResetGuide) btnResetGuide.addEventListener('click', resetGuideProgress);

    const btnOpenGlossary = $('btnOpenGlossary');
    if (btnOpenGlossary) btnOpenGlossary.addEventListener('click', toggleGlossary);
    const btnCloseGlossary = $('btnCloseGlossary');
    if (btnCloseGlossary) btnCloseGlossary.addEventListener('click', () => closeGlossary());
    const glossaryOverlay = $('glossaryOverlay');
    if (glossaryOverlay) glossaryOverlay.addEventListener('click', (e) => { if (e.target === glossaryOverlay) closeGlossary(); });
    const glossarySearch = $('glossarySearch');
    if (glossarySearch) {
      glossarySearch.addEventListener('input', (e) => {
        state.glossaryQuery = e.target.value || '';
        updateGlossary();
      });
    }
    $$('#glossaryCatBar .glossary-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.glossaryCat = btn.dataset.cat || 'all';
        updateGlossary();
      });
    });

    // Keyboard: Tab melingkar di dialog aktif, ESC menutup overlay, P = Panduan, L = Glosarium
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const dialog = getActiveModalOverlay();
        if (dialog) {
          const items = focusableIn(dialog);
          if (!items.length) { e.preventDefault(); return; }
          const first = items[0], last = items[items.length - 1];
          const active = document.activeElement;
          if (!dialog.contains(active)) {
            e.preventDefault();
            focusWithoutScroll(e.shiftKey ? last : first);
          } else if (e.shiftKey && active === first) {
            e.preventDefault();
            focusWithoutScroll(last);
          } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            focusWithoutScroll(first);
          }
        }
        return;
      }
      if (e.key === 'Escape') {
        const ovEsc = $('welcomeOverlay');
        if (ovEsc && ovEsc.style.display !== 'none' && !ovEsc.classList.contains('hidden')) {
          closeWelcome();
        }
        closeSidebar();
        closeGuide();
        closeGlossary();
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const ov = $('welcomeOverlay');
      if (ov && ov.style.display !== 'none' && !ov.classList.contains('hidden')) return;
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        toggleGuide();
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        toggleGlossary();
      }
    });

    // Handle resize: remove overlay when desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeSidebar();
    });
  }

  // --------------------------------------------------
  // INIT
  // --------------------------------------------------
  function saveCaseSolvedState() {
    try {
      localStorage.setItem('bateraiCaseSolved', JSON.stringify(Array.from(state.caseSolved)));
    } catch (_) {}
  }

  function saveOrderStoredState() {
    try {
      localStorage.setItem('bateraiOrderState', JSON.stringify({ remove: state.orderRemove, install: state.orderInstall }));
    } catch (_) {}
  }

  function saveQuizDetailsState() {
    try {
      localStorage.setItem('bateraiQuizDetails', JSON.stringify(state.quizDetails.slice(0, quizBank.length)));
      localStorage.setItem('bateraiQuizDetailsMode', state.quizDetailsMode || '');
    } catch (_) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem('bateraiVisitedModules', JSON.stringify(Array.from(state.visited)));
    } catch (_) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem('bateraiVisitedModules');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) arr.forEach((n) => { if (n >= 1 && n <= 5) state.visited.add(n); });
      }
      const qs = localStorage.getItem('bateraiQuizScore');
      const qt = localStorage.getItem('bateraiQuizTotal');
      if (qs !== null) {
        const s = Number(qs), t = Number(qt || 5);
        if (!Number.isNaN(s) && t > 0) {
          state.lastQuizScore = s;
          state.lastQuizTotal = t;
        }
      }
      const stuRaw = localStorage.getItem('bateraiStudentInfo');
      if (stuRaw) {
        const stu = JSON.parse(stuRaw);
        if (stu && typeof stu === 'object') {
          state.student = {
            name: typeof stu.name === 'string' ? stu.name : '',
            kelas: typeof stu.kelas === 'string' ? stu.kelas : '',
            no: typeof stu.no === 'string' ? stu.no : ''
          };
        }
      }
      const cb = Number(localStorage.getItem('bateraiCaseBest'));
      if (!Number.isNaN(cb) && cb > 0) state.caseBest = Math.min(4, cb);

      const csRaw = localStorage.getItem('bateraiCaseSolved');
      if (csRaw) {
        const csArr = JSON.parse(csRaw);
        if (Array.isArray(csArr)) {
          csArr.forEach((idx) => {
            if (Number.isInteger(idx) && idx >= 0 && idx < diagnosisCases.length) state.caseSolved.add(idx);
          });
        }
      }
      state.caseBest = Math.max(state.caseBest, state.caseSolved.size);

      const ordRaw = localStorage.getItem('bateraiOrderState');
      if (ordRaw) {
        const ord = JSON.parse(ordRaw);
        if (ord && typeof ord === 'object') {
          ['remove', 'install'].forEach((group) => {
            const valid = orderCorrect[group];
            const arr = Array.isArray(ord[group]) ? ord[group] : [];
            const clean = [];
            arr.forEach((step) => {
              if (valid.includes(step) && !clean.includes(step) && clean.length < valid.length) clean.push(step);
            });
            setOrderState(group, clean);
          });
        }
      }

      const qdRaw = localStorage.getItem('bateraiQuizDetails');
      if (qdRaw) {
        const qdArr = JSON.parse(qdRaw);
        if (Array.isArray(qdArr)) {
          state.quizDetails = qdArr.slice(0, quizBank.length)
            .filter((d) => d && typeof d === 'object' && typeof d.topic === 'string' && typeof d.q === 'string')
            .map((d) => ({
              topic: d.topic,
              q: d.q,
              correct: !!d.correct,
              rightText: typeof d.rightText === 'string' ? d.rightText : '',
              userText: typeof d.userText === 'string' ? d.userText : ''
            }));
        }
      }
      const qdm = localStorage.getItem('bateraiQuizDetailsMode');
      if (qdm === 'exam' || qdm === 'practice') state.quizDetailsMode = qdm;
      else if (state.quizDetails.length) state.quizDetailsMode = 'practice';

      const gRaw = localStorage.getItem('bateraiGuideDone');
      if (gRaw) {
        const gArr = JSON.parse(gRaw);
        if (Array.isArray(gArr)) {
          const validIds = new Set(guideTasks.map((t) => t.id));
          gArr.forEach((id) => { if (validIds.has(id)) state.guideDone.add(id); });
        }
      }
      const exLast = localStorage.getItem('bateraiExamLast');
      const exBest = localStorage.getItem('bateraiExamBest');
      if (exLast !== null) {
        const v = Number(exLast);
        if (!Number.isNaN(v) && v >= 0 && v <= 100) state.lastExamScore = v;
      }
      if (exBest !== null) {
        const v = Number(exBest);
        if (!Number.isNaN(v) && v >= 0 && v <= 100) state.bestExamScore = v;
      } else if (state.lastExamScore !== null) {
        state.bestExamScore = state.lastExamScore;
      }
    } catch (_) {}
  }

  function init() {
    loadProgress();
    initNarrationUI();
    bindEvents();
    selectM1Part('battery');
    selectM2Part('case');
    selectM2BatteryType('wet', false);
    updateM3UI();
    applyM4Scenario('normal');
    state.mmCond = 'normal'; state.mmLoad = 'OFF'; state.mmProbe = 'correct';
    updateMultimeter(false);
    state.hydroType = 'wet'; state.hydroCond = 'full';
    updateHydrometer(false);
    resetLoadTest();
    updateParasiticDrain(false);
    selectCase(0, false);
    setK3Sim('safe', false);
    restoreOrderState();
    loadStudentIntoForm();
    buildQuizSet(5, false, false, true);
    renderGuideTasks();
    updateGlossary();
    if (state.lastQuizScore !== null) {
      setText('quizScoreBadge', `Skor terakhir: ${state.lastQuizScore}/${state.lastQuizTotal}`);
    }
    updateSummaryUI();
    goToModule(1, { silent: true });

    // Welcome modal (shown once per browser session)
    const overlay = $('welcomeOverlay');
    const closeWelcome = () => {
      if (!overlay) return;
      overlay.classList.add('hidden');
      try { sessionStorage.setItem('bateraiWelcomeSeen', '1'); } catch (_) {}
      setTimeout(() => { overlay.style.display = 'none'; }, 240);
    };
    let seen = false;
    try { seen = sessionStorage.getItem('bateraiWelcomeSeen') === '1'; } catch (_) {}
    if (seen && overlay) {
      overlay.style.display = 'none';
      overlay.classList.add('hidden');
    } else if (overlay) {
      focusWithoutScroll($('welcomeStart2D'));
    }
    const startBtn = $('welcomeStart2D');
    if (startBtn) startBtn.addEventListener('click', closeWelcome);
    if (overlay) {
      overlay.addEventListener('click', (e) => { if (e.target === overlay) closeWelcome(); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

