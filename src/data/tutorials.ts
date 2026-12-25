import type { LevelTutorial } from '@/types/game';

/**
 * 36 Tutorial Pra-Level dengan STUDI KASUS BERBEDA dari soal utama
 * agar pemain paham tiap operator SQL sebelum masuk ruangan tanpa bocoran jawaban.
 */
export const LEVEL_TUTORIALS: Record<string, LevelTutorial> = {
  // ==================== CHAPTER 1 (12 TUTORIAL) ====================
  'lvl-1-1': {
    levelId: 'lvl-1-1',
    conceptTag: 'SELECT & FROM',
    title: 'Mengambil Kolom dengan SELECT',
    intro:
      'Perintah paling dasar di SQL adalah SELECT untuk memilih kolom yang ingin dilihat, diikuti FROM untuk menentukan nama tabelnya.',
    caseTitle: 'Contoh Kasus Lain: Daftar Planet',
    inputTable: {
      title: 'Tabel: planets',
      columns: ['planet_name', 'moons'],
      rows: [
        ['Bumi', 1],
        ['Mars', 2],
        ['Jupiter', 95],
      ],
    },
    exampleSql: 'SELECT planet_name\nFROM planets;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['planet_name'],
      rows: [['Bumi'], ['Mars'], ['Jupiter']],
    },
    takeaways: [
      'Tulis nama kolom persis setelah SELECT (tanpa tanda kutip).',
      'Akhiri perintah SQL dengan titik koma (;) agar rapi.',
    ],
  },
  'lvl-1-2': {
    levelId: 'lvl-1-2',
    conceptTag: 'WHERE =',
    title: 'Menyaring Nilai Persis dengan =',
    intro:
      'Klausa WHERE dengan operator = memilih hanya baris yang nilainya persis sama dengan target yang dicari.',
    caseTitle: 'Contoh Kasus Lain: Tim Esports',
    inputTable: {
      title: 'Tabel: roster',
      columns: ['player', 'division'],
      rows: [
        ['Reno', 'Alpha'],
        ['Lina', 'Beta'],
        ['Bima', 'Beta'],
      ],
    },
    exampleSql: "SELECT player\nFROM roster\nWHERE division = 'Beta';",
    outputTable: {
      title: 'Hasil Query',
      columns: ['player'],
      rows: [['Lina'], ['Bima']],
    },
    takeaways: [
      "Teks wajib diapit tanda kutip tunggal, misalnya 'Beta'.",
      'Huruf besar dan kecil di PostgreSQL bersifat sensitif (case-sensitive).',
    ],
  },
  'lvl-1-3': {
    levelId: 'lvl-1-3',
    conceptTag: 'WHERE != / <>',
    title: 'Mengecualikan Data dengan !=',
    intro:
      'Kadang kita ingin menampilkan semua data KECUALI satu nilai tertentu. Gunakan operator != atau <> (tidak sama dengan).',
    caseTitle: 'Contoh Kasus Lain: Stok Sepatu',
    inputTable: {
      title: 'Tabel: shoes',
      columns: ['model', 'color'],
      rows: [
        ['Runner X', 'Hitam'],
        ['Cloud Pro', 'Putih'],
        ['Street 99', 'Merah'],
      ],
    },
    exampleSql: "SELECT model\nFROM shoes\nWHERE color != 'Hitam';",
    outputTable: {
      title: 'Hasil Query (Bukan Hitam)',
      columns: ['model'],
      rows: [['Cloud Pro'], ['Street 99']],
    },
    takeaways: [
      'Operator != dan <> memiliki arti yang persis sama di PostgreSQL.',
      'Sering dipakai Data Analyst untuk membuang status dibatalkan atau akun test.',
    ],
  },
  'lvl-1-4': {
    levelId: 'lvl-1-4',
    conceptTag: 'WHERE >',
    title: 'Perbandingan Lebih Dari (>)',
    intro:
      'Operator > menyaring angka yang ketat lebih besar dari nilai batas (angka batasnya sendiri tidak ikut terpilih).',
    caseTitle: 'Contoh Kasus Lain: Toko Buah Segar',
    inputTable: {
      title: 'Tabel: fruits',
      columns: ['fruit_name', 'price'],
      rows: [
        ['Apel', 12000],
        ['Pisang', 10000],
        ['Mangga', 15000],
      ],
    },
    exampleSql: 'SELECT fruit_name\nFROM fruits\nWHERE price > 10000;',
    outputTable: {
      title: 'Hasil Query (> 10000)',
      columns: ['fruit_name'],
      rows: [['Apel'], ['Mangga']],
    },
    takeaways: [
      'Angka TIDAK perlu diberi tanda kutip tunggal.',
      'Pisang (10000) tidak lolos karena 10000 tidak lebih besar dari 10000.',
    ],
  },
  'lvl-1-5': {
    levelId: 'lvl-1-5',
    conceptTag: 'WHERE <=',
    title: 'Batas Maksimal dengan <=',
    intro:
      'Operator <= berarti "kurang dari atau sama dengan", sehingga data yang nilainya tepat menyentuh batas tetap ikut terpilih.',
    caseTitle: 'Contoh Kasus Lain: Bagasi Kabin Pesawat',
    inputTable: {
      title: 'Tabel: bags',
      columns: ['owner', 'weight_kg'],
      rows: [
        ['Dito', 7],
        ['Sari', 5],
        ['Yoga', 9],
      ],
    },
    exampleSql: 'SELECT owner\nFROM bags\nWHERE weight_kg <= 7;',
    outputTable: {
      title: 'Hasil Query (<= 7 kg)',
      columns: ['owner'],
      rows: [['Dito'], ['Sari']],
    },
    takeaways: [
      'Dito (tepat 7 kg) ikut masuk karena kita memakai <=, bukan <.',
      'Cermati kata "maksimal" (<=) vs "di bawah" (<) saat membaca soal bisnis.',
    ],
  },
  'lvl-1-6': {
    levelId: 'lvl-1-6',
    conceptTag: 'WHERE BETWEEN',
    title: 'Menyaring Rentang dengan BETWEEN',
    intro:
      'Operator BETWEEN batas_bawah AND batas_atas menyaring nilai yang berada di dalam rentang secara inklusif (batas bawah dan atas ikut masuk).',
    caseTitle: 'Contoh Kasus Lain: Suhu Ideal Tanaman',
    inputTable: {
      title: 'Tabel: plants',
      columns: ['plant', 'ideal_temp'],
      rows: [
        ['Kaktus', 34],
        ['Monstera', 24],
        ['Anggrek', 20],
      ],
    },
    exampleSql: 'SELECT plant\nFROM plants\nWHERE ideal_temp BETWEEN 20 AND 26;',
    outputTable: {
      title: 'Hasil Query (20 s/d 26)',
      columns: ['plant'],
      rows: [['Monstera'], ['Anggrek']],
    },
    takeaways: [
      'Selalu tulis angka yang lebih kecil dulu sebelum AND.',
      'BETWEEN 20 AND 26 setara dengan ideal_temp >= 20 AND ideal_temp <= 26.',
    ],
  },
  'lvl-1-7': {
    levelId: 'lvl-1-7',
    conceptTag: 'WHERE IN',
    title: 'Memilih Beberapa Nilai dengan IN',
    intro:
      'Gunakan operator IN (...) untuk mencocokkan kolom dengan salah satu nilai di dalam daftar — jauh lebih rapi dibanding menulis banyak OR.',
    caseTitle: 'Contoh Kasus Lain: Klinik Hewan',
    inputTable: {
      title: 'Tabel: pets',
      columns: ['pet_name', 'species'],
      rows: [
        ['Mochi', 'Kucing'],
        ['Bruno', 'Anjing'],
        ['Bubu', 'Kelinci'],
      ],
    },
    exampleSql: "SELECT pet_name\nFROM pets\nWHERE species IN ('Kucing', 'Kelinci');",
    outputTable: {
      title: 'Hasil Query',
      columns: ['pet_name'],
      rows: [['Mochi'], ['Bubu']],
    },
    takeaways: [
      'Daftar nilai di dalam IN wajib diapit tanda kurung (...) dan dipisah koma.',
      'Bisa juga dipakai untuk daftar angka seperti IN (1, 3, 5).',
    ],
  },
  'lvl-1-8': {
    levelId: 'lvl-1-8',
    conceptTag: 'WHERE ... AND',
    title: 'Dua Syarat Wajib dengan AND',
    intro:
      'Operator AND menggabungkan dua kondisi atau lebih: sebuah baris hanya lolos jika SEMUA kondisi bernilai benar.',
    caseTitle: 'Contoh Kasus Lain: Wahana Roller Coaster',
    inputTable: {
      title: 'Tabel: visitors',
      columns: ['visitor_name', 'height_cm', 'age'],
      rows: [
        ['Rafi', 150, 14],
        ['Nia', 145, 10],
        ['Salsa', 160, 16],
      ],
    },
    exampleSql: 'SELECT visitor_name\nFROM visitors\nWHERE height_cm >= 140 AND age >= 12;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['visitor_name'],
      rows: [['Rafi'], ['Salsa']],
    },
    takeaways: [
      'Gunakan >= untuk arti "minimal".',
      'Nia gugur karena walau tingginya cukup, umurnya belum memenuhi syarat kedua.',
    ],
  },
  'lvl-1-9': {
    levelId: 'lvl-1-9',
    conceptTag: 'ORDER BY ASC',
    title: 'Mengurutkan dari Terkecil (ASC)',
    intro:
      'ORDER BY kolom ASC menyusun hasil query dari angka terkecil ke terbesar (atau abjad A ke Z).',
    caseTitle: 'Contoh Kasus Lain: Waktu Lari 100m',
    inputTable: {
      title: 'Tabel: sprinters',
      columns: ['athlete', 'seconds'],
      rows: [
        ['Galih', 13],
        ['Bayu', 11],
        ['Rama', 12],
      ],
    },
    exampleSql: 'SELECT athlete, seconds\nFROM sprinters\nORDER BY seconds ASC;',
    outputTable: {
      title: 'Hasil Query (Tercepat → Lambat)',
      columns: ['athlete', 'seconds'],
      rows: [
        ['Bayu', 11],
        ['Rama', 12],
        ['Galih', 13],
      ],
    },
    takeaways: [
      'Pisahkan beberapa kolom di SELECT dengan tanda koma.',
      'ASC adalah urutan menaik (kecil ke besar).',
    ],
  },
  'lvl-1-10': {
    levelId: 'lvl-1-10',
    conceptTag: 'ORDER BY DESC + LIMIT',
    title: 'Mengambil Top-N dengan DESC & LIMIT',
    intro:
      'Gabungkan ORDER BY ... DESC (terbesar ke terkecil) dengan LIMIT N untuk mengambil N baris teratas saja.',
    caseTitle: 'Contoh Kasus Lain: Papan Skor Arcade',
    inputTable: {
      title: 'Tabel: players',
      columns: ['nickname', 'points'],
      rows: [
        ['Nova', 320],
        ['Pixel', 540],
        ['Aero', 410],
      ],
    },
    exampleSql: 'SELECT nickname, points\nFROM players\nORDER BY points DESC\nLIMIT 2;',
    outputTable: {
      title: 'Hasil Query (Top 2)',
      columns: ['nickname', 'points'],
      rows: [
        ['Pixel', 540],
        ['Aero', 410],
      ],
    },
    takeaways: [
      'DESC berarti menurun (tertinggi berada di baris pertama).',
      'LIMIT selalu ditulis di bagian paling akhir query.',
    ],
  },
  'lvl-1-11': {
    levelId: 'lvl-1-11',
    conceptTag: 'LIMIT + OFFSET',
    title: 'Melewati Baris Teratas dengan OFFSET',
    intro:
      'OFFSET melewatkan sejumlah baris pertama setelah diurutkan, lalu LIMIT mengambil baris berikutnya. Berguna untuk pagination atau mengambil runner-up.',
    caseTitle: 'Contoh Kasus Lain: Ranking Film',
    inputTable: {
      title: 'Tabel: movies',
      columns: ['title', 'rating'],
      rows: [
        ['Orbit', 95],
        ['Senja', 90],
        ['Langit', 86],
      ],
    },
    exampleSql: 'SELECT title, rating\nFROM movies\nORDER BY rating DESC\nLIMIT 2 OFFSET 1;',
    outputTable: {
      title: 'Hasil Query (Peringkat #2 & #3)',
      columns: ['title', 'rating'],
      rows: [
        ['Senja', 90],
        ['Langit', 86],
      ],
    },
    takeaways: [
      'OFFSET 1 artinya lewati 1 baris pertama (peringkat #1).',
      'LIMIT 2 mengambil 2 baris setelahnya (#2 dan #3).',
    ],
  },
  'lvl-1-12': {
    levelId: 'lvl-1-12',
    conceptTag: 'WHERE LIKE',
    title: 'Pencarian Pola Teks dengan LIKE',
    intro:
      'Operator LIKE mencocokkan potongan pola teks menggunakan wildcard % (mewakili 0 atau banyak karakter apa saja).',
    caseTitle: 'Contoh Kasus Lain: Katalog Perpustakaan',
    inputTable: {
      title: 'Tabel: books',
      columns: ['title'],
      rows: [['Pagi di Bandung'], ['Sejarah Data'], ['Panduan Python']],
    },
    exampleSql: "SELECT title\nFROM books\nWHERE title LIKE 'P%';",
    outputTable: {
      title: 'Hasil Query (Awalan P)',
      columns: ['title'],
      rows: [['Pagi di Bandung'], ['Panduan Python']],
    },
    takeaways: [
      "'P%' mencocokkan semua teks yang dimulai dengan huruf P.",
      'Gabungkan dengan OR jika ingin mencari dua huruf awalan berbeda.',
    ],
  },

  // ==================== CHAPTER 2 (12 TUTORIAL) ====================
  'lvl-2-1': {
    levelId: 'lvl-2-1',
    conceptTag: 'SELECT DISTINCT',
    title: 'Menghilangkan Duplikat dengan DISTINCT',
    intro:
      'SELECT DISTINCT menyaring nilai ganda sehingga setiap nilai unik hanya muncul satu kali.',
    caseTitle: 'Contoh Kasus Lain: Kota Pengiriman',
    inputTable: {
      title: 'Tabel: shipments',
      columns: ['id', 'city'],
      rows: [
        [1, 'Bandung'],
        [2, 'Surabaya'],
        [3, 'Bandung'],
      ],
    },
    exampleSql: 'SELECT DISTINCT city\nFROM shipments;',
    outputTable: {
      title: 'Hasil Query (Unik)',
      columns: ['city'],
      rows: [['Bandung'], ['Surabaya']],
    },
    takeaways: [
      'DISTINCT ditulis tepat setelah kata kunci SELECT.',
      'Berguna untuk melihat kategori apa saja yang ada di dataset baru.',
    ],
  },
  'lvl-2-2': {
    levelId: 'lvl-2-2',
    conceptTag: 'COUNT(*)',
    title: 'Menghitung Jumlah Baris dengan COUNT',
    intro:
      'Fungsi COUNT(*) menghitung berapa banyak baris data yang ada di dalam sebuah tabel.',
    caseTitle: 'Contoh Kasus Lain: Tiket Konser Terjual',
    inputTable: {
      title: 'Tabel: tickets',
      columns: ['ticket_id', 'seat'],
      rows: [
        [1, 'A1'],
        [2, 'A2'],
        [3, 'B1'],
      ],
    },
    exampleSql: 'SELECT COUNT(*) AS total_tiket\nFROM tickets;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['total_tiket'],
      rows: [[3]],
    },
    takeaways: [
      'COUNT(*) selalu mengembalikan jumlah total baris.',
      'Kata kunci AS memberi nama alias kolom hasil hitungan.',
    ],
  },
  'lvl-2-3': {
    levelId: 'lvl-2-3',
    conceptTag: 'SUM()',
    title: 'Menjumlahkan Nilai dengan SUM',
    intro:
      'SUM(kolom) menjumlahkan seluruh angka di kolom numerik menjadi satu total keseluruhan.',
    caseTitle: 'Contoh Kasus Lain: Catatan Tabungan',
    inputTable: {
      title: 'Tabel: savings',
      columns: ['day', 'amount'],
      rows: [
        ['Senin', 15000],
        ['Selasa', 20000],
        ['Rabu', 10000],
      ],
    },
    exampleSql: 'SELECT SUM(amount) AS total_tabungan\nFROM savings;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['total_tabungan'],
      rows: [[45000]],
    },
    takeaways: [
      'Masukkan nama kolom numerik ke dalam kurung SUM(...).',
      'Tanpa GROUP BY, hasil SUM selalu 1 baris ringkasan.',
    ],
  },
  'lvl-2-4': {
    levelId: 'lvl-2-4',
    conceptTag: 'SUM() + WHERE',
    title: 'Menjumlahkan Data Terfilter',
    intro:
      'Kamu bisa menambahkan klausa WHERE bersama SUM() agar hanya baris yang memenuhi syarat saja yang ikut dijumlahkan.',
    caseTitle: 'Contoh Kasus Lain: Pengeluaran Bulanan',
    inputTable: {
      title: 'Tabel: expenses',
      columns: ['kind', 'cost'],
      rows: [
        ['Makan', 30000],
        ['Transport', 15000],
        ['Makan', 25000],
      ],
    },
    exampleSql: "SELECT SUM(cost) AS total_makan\nFROM expenses\nWHERE kind = 'Makan';",
    outputTable: {
      title: 'Hasil Query (Khusus Makan)',
      columns: ['total_makan'],
      rows: [[55000]],
    },
    takeaways: [
      'WHERE dieksekusi lebih dulu sebelum SUM() menjumlahkan angkanya.',
      'Pastikan ejaan teks pada WHERE sesuai isi tabel.',
    ],
  },
  'lvl-2-5': {
    levelId: 'lvl-2-5',
    conceptTag: 'MIN() & MAX()',
    title: 'Mencari Nilai Terendah & Tertinggi',
    intro:
      'MIN() mencari nilai terkecil dan MAX() mencari nilai terbesar dari suatu kolom — keduanya bisa dipanggil bersamaan dalam satu SELECT.',
    caseTitle: 'Contoh Kasus Lain: Berat Paket',
    inputTable: {
      title: 'Tabel: parcels',
      columns: ['code', 'grams'],
      rows: [
        ['P1', 250],
        ['P2', 900],
        ['P3', 500],
      ],
    },
    exampleSql: 'SELECT MIN(grams) AS ringan, MAX(grams) AS berat\nFROM parcels;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['ringan', 'berat'],
      rows: [[250, 900]],
    },
    takeaways: [
      'Pisahkan MIN(...) dan MAX(...) dengan tanda koma.',
      'Sangat berguna untuk profiling rentang data mentah.',
    ],
  },
  'lvl-2-6': {
    levelId: 'lvl-2-6',
    conceptTag: 'AVG() & ROUND()',
    title: 'Menghitung Rata-Rata & Membulatkan',
    intro:
      'AVG(kolom) menghitung nilai rata-rata, dan ROUND(nilai, 2) membulatkannya ke 2 angka di belakang koma.',
    caseTitle: 'Contoh Kasus Lain: Durasi Lagu',
    inputTable: {
      title: 'Tabel: songs',
      columns: ['title', 'minutes'],
      rows: [
        ['Intro', 2],
        ['Chorus', 4],
        ['Outro', 3],
      ],
    },
    exampleSql: 'SELECT ROUND(AVG(minutes), 2) AS avg_min\nFROM songs;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['avg_min'],
      rows: [['3.00']],
    },
    takeaways: [
      'Bungkus AVG(...) di dalam ROUND(..., 2).',
      'Perhatikan nama tabel sumber yang diminta misi.',
    ],
  },
  'lvl-2-7': {
    levelId: 'lvl-2-7',
    conceptTag: 'COUNT + GROUP BY',
    title: 'Menghitung Baris per Kelompok',
    intro:
      'GROUP BY mengelompokkan baris berdasarkan kategori yang sama, lalu COUNT(*) menghitung jumlah baris di tiap kelompok.',
    caseTitle: 'Contoh Kasus Lain: Parkiran Mall',
    inputTable: {
      title: 'Tabel: vehicles',
      columns: ['plate', 'vehicle_type'],
      rows: [
        ['B1234', 'Motor'],
        ['D5678', 'Mobil'],
        ['F9999', 'Motor'],
      ],
    },
    exampleSql: 'SELECT vehicle_type, COUNT(*) AS total\nFROM vehicles\nGROUP BY vehicle_type;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['vehicle_type', 'total'],
      rows: [
        ['Motor', 2],
        ['Mobil', 1],
      ],
    },
    takeaways: [
      'Setiap kolom biasa yang ditulis di SELECT wajib ditulis pula di GROUP BY.',
      'COUNT(*) menghitung berapa baris milik tiap kelompok.',
    ],
  },
  'lvl-2-8': {
    levelId: 'lvl-2-8',
    conceptTag: 'GROUP BY + SUM + ORDER BY',
    title: 'Total per Grup & Urutkan Terbesar',
    intro:
      'Gabungkan GROUP BY + SUM() + ORDER BY ... DESC untuk melihat kelompok mana yang menyumbang total nilai terbesar.',
    caseTitle: 'Contoh Kasus Lain: Penjualan per Cabang',
    inputTable: {
      title: 'Tabel: receipts',
      columns: ['branch', 'total'],
      rows: [
        ['Timur', 50],
        ['Barat', 90],
        ['Timur', 70],
      ],
    },
    exampleSql:
      'SELECT branch, SUM(total) AS omzet\nFROM receipts\nGROUP BY branch\nORDER BY omzet DESC;',
    outputTable: {
      title: 'Hasil Query (Terurut)',
      columns: ['branch', 'omzet'],
      rows: [
        ['Timur', 120],
        ['Barat', 90],
      ],
    },
    takeaways: [
      'Urutan wajib: SELECT → FROM → GROUP BY → ORDER BY.',
      'Kamu dapat mengurutkan memakai nama alias seperti omzet.',
    ],
  },
  'lvl-2-9': {
    levelId: 'lvl-2-9',
    conceptTag: 'AVG + GROUP BY',
    title: 'Rata-Rata per Kategori',
    intro:
      'Gabungkan ROUND(AVG(...), 2) dengan GROUP BY untuk membandingkan rata-rata antar kategori secara langsung.',
    caseTitle: 'Contoh Kasus Lain: Suhu Harian Kota',
    inputTable: {
      title: 'Tabel: weather_logs',
      columns: ['city', 'temp_c'],
      rows: [
        ['Bandung', 23],
        ['Bandung', 25],
        ['Jakarta', 31],
        ['Jakarta', 33],
      ],
    },
    exampleSql: 'SELECT city, ROUND(AVG(temp_c), 2) AS avg_temp\nFROM weather_logs\nGROUP BY city;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['city', 'avg_temp'],
      rows: [
        ['Bandung', '24.00'],
        ['Jakarta', '32.00'],
      ],
    },
    takeaways: [
      'Cek tabel yang memiliki kolom harga master (menu_items).',
      'GROUP BY selalu mencantumkan kolom kategorinya.',
    ],
  },
  'lvl-2-10': {
    levelId: 'lvl-2-10',
    conceptTag: 'GROUP BY + Multi ORDER BY + LIMIT',
    title: 'Top-N dengan Tie-Breaker',
    intro:
      'Saat dua grup punya total yang sama persis, tambahkan kolom kedua di ORDER BY (misal nama ASC) agar urutan podium konsisten.',
    caseTitle: 'Contoh Kasus Lain: Penjualan Kaos Event',
    inputTable: {
      title: 'Tabel: shirt_sales',
      columns: ['size', 'sold_qty'],
      rows: [
        ['M', 5],
        ['L', 5],
        ['S', 2],
      ],
    },
    exampleSql:
      'SELECT size, SUM(sold_qty) AS total_sold\nFROM shirt_sales\nGROUP BY size\nORDER BY total_sold DESC, size ASC\nLIMIT 2;',
    outputTable: {
      title: 'Hasil Query (Top 2)',
      columns: ['size', 'total_sold'],
      rows: [
        ['L', 5],
        ['M', 5],
      ],
    },
    takeaways: [
      'Pisahkan aturan urut utama dan tie-breaker dengan koma di ORDER BY.',
      'LIMIT selalu ditulis di paling akhir.',
    ],
  },
  'lvl-2-11': {
    levelId: 'lvl-2-11',
    conceptTag: 'HAVING SUM',
    title: 'Menyaring Total Grup dengan HAVING',
    intro:
      'WHERE menyaring baris mentah SEBELUM dikelompokkan, sedangkan HAVING menyaring kelompok SETELAH dijumlahkan oleh SUM().',
    caseTitle: 'Contoh Kasus Lain: Pencetak Gol Futsal',
    inputTable: {
      title: 'Tabel: match_goals',
      columns: ['player', 'goals'],
      rows: [
        ['Aji', 3],
        ['Aji', 4],
        ['Bima', 2],
      ],
    },
    exampleSql: 'SELECT player\nFROM match_goals\nGROUP BY player\nHAVING SUM(goals) > 5;',
    outputTable: {
      title: 'Hasil Query (Total > 5)',
      columns: ['player'],
      rows: [['Aji']],
    },
    takeaways: [
      'PostgreSQL melarang SUM(...) di dalam WHERE — wajib gunakan HAVING.',
      'HAVING selalu muncul setelah GROUP BY.',
    ],
  },
  'lvl-2-12': {
    levelId: 'lvl-2-12',
    conceptTag: 'HAVING COUNT',
    title: 'Mendeteksi Repeat / Duplikat dengan HAVING COUNT',
    intro:
      'HAVING COUNT(*) > 1 menyaring hanya kelompok yang muncul lebih dari satu kali transaksi.',
    caseTitle: 'Contoh Kasus Lain: Pelanggan Setia Laundry',
    inputTable: {
      title: 'Tabel: laundry_logs',
      columns: ['customer'],
      rows: [['Riko'], ['Tina'], ['Riko']],
    },
    exampleSql: 'SELECT customer\nFROM laundry_logs\nGROUP BY customer\nHAVING COUNT(*) > 1;',
    outputTable: {
      title: 'Hasil Query (> 1 Kali)',
      columns: ['customer'],
      rows: [['Riko']],
    },
    takeaways: [
      'COUNT(*) di HAVING menghitung jumlah baris/transaksi milik tiap grup.',
      'Pola favorit Data Analyst untuk analisis repeat customer dan cek duplikat.',
    ],
  },

  // ==================== CHAPTER 3 (12 TUTORIAL) ====================
  'lvl-3-1': {
    levelId: 'lvl-3-1',
    conceptTag: 'INNER JOIN',
    title: 'Menggabungkan Dua Tabel Berelasi',
    intro:
      'INNER JOIN menghubungkan dua tabel berdasarkan kolom kunci yang cocok (Foreign Key = Primary Key).',
    caseTitle: 'Contoh Kasus Lain: Peminjaman Buku',
    inputTable: {
      title: 'loans JOIN members (member_id = id)',
      columns: ['loans.book', 'members.name'],
      rows: [
        ['SQL 101', 'Rina'],
        ['Data Viz', 'Tono'],
      ],
    },
    exampleSql:
      "SELECT m.name\nFROM members m\nINNER JOIN loans l ON m.id = l.member_id\nWHERE l.book = 'SQL 101';",
    outputTable: {
      title: 'Hasil Query',
      columns: ['name'],
      rows: [['Rina']],
    },
    takeaways: [
      'Gunakan alias singkat seperti m dan l agar query lebih ringkas.',
      'Pastikan kondisi penghubung di ON memakai kolom kunci yang tepat.',
    ],
  },
  'lvl-3-2': {
    levelId: 'lvl-3-2',
    conceptTag: 'JOIN + ORDER BY',
    title: 'Menampilkan Kolom Lintas Tabel Terurut',
    intro:
      'Setelah JOIN dua tabel, kamu dapat mengambil kolom dari tabel kiri maupun kanan secara bersamaan lalu mengurutkannya dengan ORDER BY.',
    caseTitle: 'Contoh Kasus Lain: Jadwal Dokter',
    inputTable: {
      title: 'doctors JOIN clinics',
      columns: ['d.doc_name', 'c.clinic_name'],
      rows: [
        ['Dr. Zaki', 'Gigi'],
        ['Dr. Maya', 'Gigi'],
      ],
    },
    exampleSql:
      "SELECT d.doc_name, c.clinic_name\nFROM doctors d\nINNER JOIN clinics c ON d.clinic_id = c.id\nWHERE c.clinic_name = 'Gigi'\nORDER BY d.doc_name ASC;",
    outputTable: {
      title: 'Hasil Query (Urut A-Z)',
      columns: ['doc_name', 'clinic_name'],
      rows: [
        ['Dr. Maya', 'Gigi'],
        ['Dr. Zaki', 'Gigi'],
      ],
    },
    takeaways: [
      'Sertakan prefix alias (d.kolom, c.kolom) agar tidak ambigu.',
      'ORDER BY ditulis paling akhir setelah WHERE.',
    ],
  },
  'lvl-3-3': {
    levelId: 'lvl-3-3',
    conceptTag: 'LEFT JOIN + IS NULL',
    title: 'Mencari Data yang Tidak Punya Pasangan (Anti-Join)',
    intro:
      'LEFT JOIN mempertahankan semua baris dari tabel kiri meskipun tidak ada kecocokan di tabel kanan (kolom kanan menjadi NULL). Memfilter WHERE kanan.id IS NULL menemukan entitas yang TIDAK memiliki catatan tertentu.',
    caseTitle: 'Contoh Kasus Lain: Siswa Tanpa Pelanggaran',
    inputTable: {
      title: 'pupils LEFT JOIN warnings (status = telat)',
      columns: ['p.name', 'w.id'],
      rows: [
        ['Aldi', 'NULL'],
        ['Sinta', 401],
      ],
    },
    exampleSql:
      "SELECT p.name\nFROM pupils p\nLEFT JOIN warnings w\n  ON p.id = w.pupil_id AND w.kind = 'telat'\nWHERE w.id IS NULL;",
    outputTable: {
      title: 'Hasil Query (Tanpa Telat)',
      columns: ['name'],
      rows: [['Aldi']],
    },
    takeaways: [
      "PENTING: Taruh syarat AND w.kind = 'telat' di dalam klausa ON, bukan di WHERE!",
      'Lalu saring yang tidak cocok dengan WHERE w.id IS NULL.',
    ],
  },
  'lvl-3-4': {
    levelId: 'lvl-3-4',
    conceptTag: 'JOIN + GROUP BY + HAVING',
    title: 'Menghitung Grup Lintas Tabel',
    intro:
      'Gabungkan JOIN untuk menyatukan nama & transaksi, WHERE untuk menyaring status valid, lalu GROUP BY + HAVING COUNT(*) untuk memilih yang memenuhi target jumlah.',
    caseTitle: 'Contoh Kasus Lain: Driver Rajin',
    inputTable: {
      title: 'drivers JOIN rides (completed)',
      columns: ['driver', 'status'],
      rows: [
        ['Hadi', 'completed'],
        ['Hadi', 'completed'],
        ['Rudi', 'completed'],
      ],
    },
    exampleSql:
      "SELECT d.name\nFROM drivers d\nINNER JOIN rides r ON d.id = r.driver_id\nWHERE r.status = 'completed'\nGROUP BY d.name\nHAVING COUNT(*) >= 2;",
    outputTable: {
      title: 'Hasil Query (>= 2 Trip)',
      columns: ['name'],
      rows: [['Hadi']],
    },
    takeaways: [
      'Urutan eksekusi: FROM/JOIN → WHERE → GROUP BY → HAVING.',
      'Filter status di WHERE mencegah transaksi batal ikut terhitung.',
    ],
  },
  'lvl-3-5': {
    levelId: 'lvl-3-5',
    conceptTag: 'JOIN + SUM + LIMIT',
    title: 'Top-N Revenue Lintas Tabel',
    intro:
      'Pola standar pelaporan bisnis: JOIN tabel master dengan tabel transaksi, filter status berhasil, SUM nilai transaksi, lalu ambil Top-N.',
    caseTitle: 'Contoh Kasus Lain: Donasi Komunitas',
    inputTable: {
      title: 'donors JOIN donations',
      columns: ['donor_name', 'amount', 'status'],
      rows: [
        ['Lia', 500000, 'verified'],
        ['Lia', 300000, 'cancelled'],
        ['Omar', 700000, 'verified'],
      ],
    },
    exampleSql:
      "SELECT d.donor_name, SUM(n.amount) AS total\nFROM donors d\nINNER JOIN donations n ON d.id = n.donor_id\nWHERE n.status = 'verified'\nGROUP BY d.donor_name\nORDER BY total DESC\nLIMIT 2;",
    outputTable: {
      title: 'Hasil Query (Top 2)',
      columns: ['donor_name', 'total'],
      rows: [
        ['Omar', 700000],
        ['Lia', 500000],
      ],
    },
    takeaways: [
      'Selalu cek kolom status sebelum menjumlahkan uang/revenue.',
      'Gunakan ORDER BY total DESC LIMIT N untuk podium.',
    ],
  },
  'lvl-3-6': {
    levelId: 'lvl-3-6',
    conceptTag: '3-Table JOIN',
    title: 'Menggabungkan 3 Tabel Berantai',
    intro:
      'Kamu bisa menyambungkan lebih dari dua tabel dengan menulis beberapa INNER JOIN berurutan (Tabel A → Tabel B → Tabel C).',
    caseTitle: 'Contoh Kasus Lain: Omzet per Kategori Toko',
    inputTable: {
      title: 'categories → products → orders',
      columns: ['cat_name', 'order_total'],
      rows: [
        ['Elektronik', 800],
        ['Fashion', 350],
      ],
    },
    exampleSql:
      'SELECT c.cat_name, SUM(o.total) AS rev\nFROM categories c\nINNER JOIN products p ON c.id = p.cat_id\nINNER JOIN orders o ON p.id = o.product_id\nGROUP BY c.cat_name\nORDER BY rev DESC;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['cat_name', 'rev'],
      rows: [
        ['Elektronik', 800],
        ['Fashion', 350],
      ],
    },
    takeaways: [
      'Ikuti rantai Foreign Key dari tabel paling atas sampai tabel transaksi.',
      'Beri alias berbeda untuk ketiga tabel agar jelas (misal dep, e, d).',
    ],
  },
  'lvl-3-7': {
    levelId: 'lvl-3-7',
    conceptTag: 'CASE WHEN',
    title: 'Membuat Kategori dengan CASE WHEN',
    intro:
      'CASE WHEN ... THEN ... ELSE ... END berfungsi seperti if-else di SQL untuk mengelompokkan angka menjadi label segmen bisnis.',
    caseTitle: 'Contoh Kasus Lain: Tier Pesanan',
    inputTable: {
      title: 'Tabel: invoices',
      columns: ['id', 'amount'],
      rows: [
        [1, 120],
        [2, 50],
        [3, 150],
      ],
    },
    exampleSql:
      "SELECT\n  CASE WHEN amount >= 100 THEN 'Big' ELSE 'Small' END AS tier,\n  COUNT(*) AS cnt\nFROM invoices\nGROUP BY tier;",
    outputTable: {
      title: 'Hasil Query',
      columns: ['tier', 'cnt'],
      rows: [
        ['Big', 2],
        ['Small', 1],
      ],
    },
    takeaways: [
      'Jangan lupa menutup CASE WHEN dengan kata kunci END AS nama_kolom.',
      'Di PostgreSQL kamu bisa langsung menulis GROUP BY alias_kolom.',
    ],
  },
  'lvl-3-8': {
    levelId: 'lvl-3-8',
    conceptTag: 'Subquery MAX()',
    title: 'Membandingkan dengan Nilai Maksimum (Subquery)',
    intro:
      'Subquery di dalam WHERE — seperti WHERE price = (SELECT MAX(price) FROM ...) — mencari baris yang memegang rekor tertinggi secara dinamis.',
    caseTitle: 'Contoh Kasus Lain: Lelang Lukisan',
    inputTable: {
      title: 'Tabel: bids',
      columns: ['bidder', 'bid_amount'],
      rows: [
        ['Rara', 400],
        ['Fajar', 950],
        ['Nando', 600],
      ],
    },
    exampleSql:
      'SELECT bidder\nFROM bids\nWHERE bid_amount = (SELECT MAX(bid_amount) FROM bids);',
    outputTable: {
      title: 'Hasil Query (Penawar Tertinggi)',
      columns: ['bidder'],
      rows: [['Fajar']],
    },
    takeaways: [
      'Subquery wajib diapit tanda kurung (...).',
      'Lebih aman daripada hardcode angka karena otomatis mengikuti perubahan data.',
    ],
  },
  'lvl-3-9': {
    levelId: 'lvl-3-9',
    conceptTag: 'CTE (WITH) + AVG',
    title: 'Analisis Multi-Tahap dengan CTE',
    intro:
      'CTE (WITH nama_cte AS (...)) membuat tabel sementara yang mudah dibaca, sehingga kita bisa membandingkan total per orang dengan rata-rata seluruh tim.',
    caseTitle: 'Contoh Kasus Lain: Penjualan Cabang Toko',
    inputTable: {
      title: 'CTE branch_sales (rata-rata = 200)',
      columns: ['branch', 'total_sales'],
      rows: [
        ['Barat', 150],
        ['Timur', 250],
      ],
    },
    exampleSql:
      'WITH branch_sales AS (\n  SELECT branch, SUM(rev) AS total_sales\n  FROM sales GROUP BY branch\n)\nSELECT branch\nFROM branch_sales\nWHERE total_sales > (SELECT AVG(total_sales) FROM branch_sales);',
    outputTable: {
      title: 'Hasil Query (> Rata-Rata)',
      columns: ['branch'],
      rows: [['Timur']],
    },
    takeaways: [
      'CTE selalu dimulai dengan WITH nama AS (query) tanpa titik koma sebelum SELECT utama.',
      'Kamu bisa me-referensi nama CTE berkali-kali di query utamanya.',
    ],
  },
  'lvl-3-10': {
    levelId: 'lvl-3-10',
    conceptTag: 'Window Function RANK()',
    title: 'Nomor Peringkat dengan RANK() OVER',
    intro:
      'Window Function menghitung peringkat melintasi baris tanpa menggabungkan baris seperti GROUP BY.',
    caseTitle: 'Contoh Kasus Lain: Klasemen Lomba Lari',
    inputTable: {
      title: 'Tabel: runners',
      columns: ['runner', 'points'],
      rows: [
        ['Bagas', 98],
        ['Kiki', 91],
        ['Tia', 85],
      ],
    },
    exampleSql:
      'SELECT\n  runner,\n  points,\n  RANK() OVER (ORDER BY points DESC) AS rank_num\nFROM runners\nLIMIT 2;',
    outputTable: {
      title: 'Hasil Query',
      columns: ['runner', 'points', 'rank_num'],
      rows: [
        ['Bagas', 98, 1],
        ['Kiki', 91, 2],
      ],
    },
    takeaways: [
      'OVER (ORDER BY kolom DESC) menentukan urutan peringkat.',
      'Kombinasikan dengan CTE jika angkanya berasal dari SUM() per grup.',
    ],
  },
  'lvl-3-11': {
    levelId: 'lvl-3-11',
    conceptTag: 'ROW_NUMBER() + PARTITION BY',
    title: 'Juara #1 di Tiap Kategori (PARTITION BY)',
    intro:
      'PARTITION BY membagi jendela penomoran per kelompok sehingga nomor 1 selalu dimulai ulang di setiap kategori — teknik utama untuk mengambil Top-1 per grup!',
    caseTitle: 'Contoh Kasus Lain: Nilai Tertinggi per Kelas',
    inputTable: {
      title: 'Tabel: exam_scores',
      columns: ['room', 'student', 'pts'],
      rows: [
        ['X1', 'Ayu', 90],
        ['X1', 'Beno', 80],
        ['X2', 'Cici', 94],
      ],
    },
    exampleSql:
      'WITH ranked AS (\n  SELECT room, student,\n    ROW_NUMBER() OVER (PARTITION BY room ORDER BY pts DESC) AS rn\n  FROM exam_scores\n)\nSELECT student FROM ranked WHERE rn = 1;',
    outputTable: {
      title: 'Hasil Query (Juara Tiap Ruang)',
      columns: ['student'],
      rows: [['Ayu'], ['Cici']],
    },
    takeaways: [
      'Window Function tidak bisa langsung dipakai di WHERE — bungkus dulu di CTE lalu filter WHERE rn = 1.',
      'PARTITION BY dept_name me-reset penomoran untuk setiap divisi.',
    ],
  },
  'lvl-3-12': {
    levelId: 'lvl-3-12',
    conceptTag: 'Self JOIN & COUNT DISTINCT',
    title: 'Analisis Funnel Konversi Pengguna',
    intro:
      'Untuk menghitung berapa user unik yang melewati Tahap A lalu Tahap B di tabel event yang sama, lakukan Self JOIN lalu bungkus user_id dengan COUNT(DISTINCT ...).',
    caseTitle: 'Contoh Kasus Lain: Funnel Aplikasi Musik',
    inputTable: {
      title: 'Tabel: app_logs',
      columns: ['user_id', 'action'],
      rows: [
        [10, 'install'],
        [10, 'subscribe'],
        [10, 'subscribe'],
        [11, 'install'],
      ],
    },
    exampleSql:
      "SELECT COUNT(DISTINCT a.user_id) AS converted\nFROM app_logs a\nINNER JOIN app_logs b ON a.user_id = b.user_id\nWHERE a.action = 'install' AND b.action = 'subscribe';",
    outputTable: {
      title: 'Hasil Query (User Unik)',
      columns: ['converted'],
      rows: [[1]],
    },
    takeaways: [
      'COUNT(DISTINCT ...) mencegah user yang membeli berulang kali terhitung ganda.',
      'Gunakan dua alias berbeda (s dan p) saat men-JOIN tabel ke dirinya sendiri.',
    ],
  },
};
