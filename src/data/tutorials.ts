import type { LevelTutorial } from '@/types/game';

/**
 * Tutorial pra-level dengan STUDI KASUS BERBEDA dari soal utama
 * agar pemain memahami konsep SQL sebelum masuk ruangan tanpa bocoran jawaban.
 */
export const LEVEL_TUTORIALS: Record<string, LevelTutorial> = {
  'lvl-1-1': {
    levelId: 'lvl-1-1',
    conceptTag: 'SELECT & WHERE',
    title: 'Menyaring Data dengan WHERE',
    intro:
      'Perintah SELECT memilih kolom yang ingin ditampilkan, sedangkan WHERE menyaring baris mana saja yang memenuhi syarat tertentu.',
    caseTitle: 'Contoh Kasus Lain: Toko Buah Segar',
    inputTable: {
      title: 'Tabel: fruits',
      columns: ['fruit_name', 'price'],
      rows: [
        ['Apel', 12000],
        ['Pisang', 8000],
        ['Mangga', 15000],
      ],
    },
    exampleSql: 'SELECT fruit_name\nFROM fruits\nWHERE price > 10000;',
    outputTable: {
      title: 'Hasil Query (Harga > 10000)',
      columns: ['fruit_name'],
      rows: [['Apel'], ['Mangga']],
    },
    takeaways: [
      'Gunakan SELECT diikuti nama kolom yang diminta.',
      'Tambahkan WHERE diikuti kondisi perbandingan seperti >, <, >=, <=, atau =.',
    ],
  },
  'lvl-1-2': {
    levelId: 'lvl-1-2',
    conceptTag: 'WHERE IN / OR',
    title: 'Memilih Beberapa Nilai Sekaligus',
    intro:
      'Jika kamu ingin memilih baris yang cocok dengan salah satu dari beberapa nilai teks, gunakan operator IN (...) agar query lebih ringkas daripada banyak OR.',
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
      "Nilai teks wajib diapit tanda kutip tunggal, misalnya 'Kucing'.",
      'Huruf besar dan kecil di PostgreSQL berpengaruh (case-sensitive).',
    ],
  },
  'lvl-1-3': {
    levelId: 'lvl-1-3',
    conceptTag: 'WHERE ... AND',
    title: 'Menggabungkan Dua Syarat Wajib',
    intro:
      'Operator AND mengharuskan SEMUA syarat bernilai benar secara bersamaan agar sebuah baris ikut terpilih.',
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
      title: 'Hasil Query (Lolos Kedua Syarat)',
      columns: ['visitor_name'],
      rows: [['Rafi'], ['Salsa']],
    },
    takeaways: [
      'Gunakan >= untuk arti "minimal" (lebih besar atau sama dengan).',
      'Nia tidak lolos karena walau tingginya 145, umurnya masih 10 (< 12).',
    ],
  },
  'lvl-1-4': {
    levelId: 'lvl-1-4',
    conceptTag: 'ORDER BY & LIMIT',
    title: 'Mengurutkan Data & Mengambil Top-N',
    intro:
      'ORDER BY mengurutkan baris dari terbesar (DESC) atau terkecil (ASC), lalu LIMIT membatasi berapa baris teratas yang ingin diambil.',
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
      'DESC berarti urut dari besar ke kecil (tertinggi di atas).',
      'LIMIT selalu ditulis di paling akhir query.',
    ],
  },
  'lvl-1-5': {
    levelId: 'lvl-1-5',
    conceptTag: 'LIKE & Wildcard %',
    title: 'Mencari Pola Awalan Teks',
    intro:
      'Operator LIKE digunakan untuk mencocokkan sebagian pola teks. Tanda persen (%) mewakili nol atau banyak karakter apa saja.',
    caseTitle: 'Contoh Kasus Lain: Katalog Perpustakaan',
    inputTable: {
      title: 'Tabel: books',
      columns: ['title'],
      rows: [['Pagi di Bandung'], ['Sejarah Data'], ['Panduan Python']],
    },
    exampleSql: "SELECT title\nFROM books\nWHERE title LIKE 'P%';",
    outputTable: {
      title: 'Hasil Query (Diawali Huruf P)',
      columns: ['title'],
      rows: [['Pagi di Bandung'], ['Panduan Python']],
    },
    takeaways: [
      "'P%' artinya dimulai huruf P dan diikuti huruf apa saja.",
      'Bisa digabung dengan OR jika ingin mencari dua awalan huruf berbeda.',
    ],
  },
  'lvl-2-1': {
    levelId: 'lvl-2-1',
    conceptTag: 'SUM() Agregasi',
    title: 'Menjumlahkan Seluruh Angka dengan SUM',
    intro:
      'Fungsi agregasi SUM() merangkum seluruh angka dalam satu kolom menjadi satu total keseluruhan.',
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
      'AS dipakai untuk memberi nama alias kolom hasil perhitungan agar rapi.',
      'SUM() menghasilkan 1 baris ringkasan jika tidak memakai GROUP BY.',
    ],
  },
  'lvl-2-2': {
    levelId: 'lvl-2-2',
    conceptTag: 'COUNT & GROUP BY',
    title: 'Menghitung Jumlah Baris per Kelompok',
    intro:
      'GROUP BY mengelompokkan baris yang punya nilai sama, lalu COUNT(*) menghitung berapa banyak baris di masing-masing kelompok.',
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
      title: 'Hasil Query per Jenis',
      columns: ['vehicle_type', 'total'],
      rows: [
        ['Motor', 2],
        ['Mobil', 1],
      ],
    },
    takeaways: [
      'Setiap kolom non-agregasi di SELECT (seperti vehicle_type) wajib masuk ke GROUP BY.',
      'COUNT(*) menghitung jumlah baris dalam tiap kelompok.',
    ],
  },
  'lvl-2-3': {
    levelId: 'lvl-2-3',
    conceptTag: 'GROUP BY + ORDER BY + LIMIT',
    title: 'Mencari Top-N Produk Terlaris',
    intro:
      'Data Analyst sering menggabungkan GROUP BY, SUM(), ORDER BY DESC, dan LIMIT untuk menemukan produk atau kategori paling laris.',
    caseTitle: 'Contoh Kasus Lain: Penjualan Kaos Event',
    inputTable: {
      title: 'Tabel: shirt_sales',
      columns: ['size', 'sold_qty'],
      rows: [
        ['M', 4],
        ['L', 6],
        ['M', 5],
        ['S', 2],
      ],
    },
    exampleSql:
      'SELECT size, SUM(sold_qty) AS total_sold\nFROM shirt_sales\nGROUP BY size\nORDER BY total_sold DESC\nLIMIT 2;',
    outputTable: {
      title: 'Hasil Query (Top 2 Ukuran)',
      columns: ['size', 'total_sold'],
      rows: [
        ['M', 9],
        ['L', 6],
      ],
    },
    takeaways: [
      'Urutan klausa SQL selalu: SELECT → FROM → GROUP BY → ORDER BY → LIMIT.',
      'Kamu bisa mengurutkan langsung memakai alias seperti total_sold.',
    ],
  },
  'lvl-2-4': {
    levelId: 'lvl-2-4',
    conceptTag: 'AVG & ROUND',
    title: 'Menghitung Rata-Rata per Kategori',
    intro:
      'AVG() menghitung nilai rata-rata suatu kolom numerik, dan ROUND(angka, 2) membulatkannya menjadi 2 angka di belakang koma.',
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
      'Pastikan memilih tabel sumber yang tepat (perhatikan perbedaan tabel master vs transaksi).',
      'ROUND(AVG(kolom), 2) membuat angka desimal panjang lebih mudah dibaca.',
    ],
  },
  'lvl-2-5': {
    levelId: 'lvl-2-5',
    conceptTag: 'HAVING vs WHERE',
    title: 'Menyaring Hasil Agregasi dengan HAVING',
    intro:
      'WHERE menyaring baris mentah SEBELUM dikelompokkan, sedangkan HAVING menyaring kelompok SETELAH dihitung oleh GROUP BY dan SUM/COUNT.',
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
      title: 'Hasil Query (Total Gol > 5)',
      columns: ['player'],
      rows: [['Aji']],
    },
    takeaways: [
      'Jangan menaruh SUM(...) di dalam WHERE — PostgreSQL akan menolak dan meminta HAVING.',
      'HAVING selalu diletakkan setelah GROUP BY.',
    ],
  },
  'lvl-3-1': {
    levelId: 'lvl-3-1',
    conceptTag: 'INNER JOIN',
    title: 'Menggabungkan Dua Tabel Berelasi',
    intro:
      'Di database dunia nyata, data dipisah ke beberapa tabel agar rapi. INNER JOIN menggabungkan dua tabel berdasarkan kolom kunci yang cocok (Primary Key & Foreign Key).',
    caseTitle: 'Contoh Kasus Lain: Peminjaman Buku',
    inputTable: {
      title: 'Tabel: loans & members (join di member_id = id)',
      columns: ['loans.book', 'loans.member_id', 'members.name'],
      rows: [
        ['SQL 101', 1, 'Rina'],
        ['Data Viz', 2, 'Tono'],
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
      'Alias singkat seperti m dan l membuat query JOIN jauh lebih bersih.',
      'Tuliskan kondisi penghubung yang tepat di klausa ON.',
    ],
  },
  'lvl-3-2': {
    levelId: 'lvl-3-2',
    conceptTag: 'JOIN + WHERE + GROUP BY',
    title: 'Agregasi Lintas Tabel dengan Filter Status',
    intro:
      'Saat menjumlahkan transaksi lintas tabel, pastikan menyaring status transaksi yang valid dengan WHERE sebelum melakukan GROUP BY.',
    caseTitle: 'Contoh Kasus Lain: Donasi Komunitas',
    inputTable: {
      title: 'Tabel: donors JOIN donations',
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
      title: 'Hasil Query (Hanya Verified)',
      columns: ['donor_name', 'total'],
      rows: [
        ['Omar', 700000],
        ['Lia', 500000],
      ],
    },
    takeaways: [
      'Filter status di WHERE mencegah data batal/gagal ikut terhitung.',
      'Urutan: FROM → JOIN → WHERE → GROUP BY → ORDER BY → LIMIT.',
    ],
  },
  'lvl-3-3': {
    levelId: 'lvl-3-3',
    conceptTag: 'CTE (WITH) & Subquery',
    title: 'Memecah Analisis Bertahap dengan CTE',
    intro:
      'Common Table Expression (WITH nama_cte AS (...)) membuat tabel sementara yang mudah dibaca, lalu hasilnya bisa dipakai lagi untuk dibandingkan dengan rata-rata (AVG).',
    caseTitle: 'Contoh Kasus Lain: Penjualan Cabang Toko',
    inputTable: {
      title: 'Hasil CTE: branch_sales (rata-rata = 200)',
      columns: ['branch', 'total_sales'],
      rows: [
        ['Cabang Barat', 150],
        ['Cabang Timur', 250],
      ],
    },
    exampleSql:
      'WITH branch_sales AS (\n  SELECT branch, SUM(rev) AS total_sales\n  FROM sales GROUP BY branch\n)\nSELECT branch\nFROM branch_sales\nWHERE total_sales > (SELECT AVG(total_sales) FROM branch_sales);',
    outputTable: {
      title: 'Hasil Query (Di Atas Rata-Rata)',
      columns: ['branch'],
      rows: [['Cabang Timur']],
    },
    takeaways: [
      'CTE membuat analisis multi-tahap jauh lebih rapi dibanding subquery bersarang.',
      'Subquery (SELECT AVG(...) FROM nama_cte) mengembalikan 1 angka pembanding.',
    ],
  },
  'lvl-3-4': {
    levelId: 'lvl-3-4',
    conceptTag: 'Window Function RANK()',
    title: 'Memberi Nomor Peringkat dengan RANK() OVER',
    intro:
      'Window Function menghitung peringkat atau agregasi melintasi baris TANPA menggabungkan baris seperti GROUP BY.',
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
      'OVER (ORDER BY kolom DESC) menentukan dasar pengurutan peringkat.',
      'Sangat sering muncul di tes teknikal Data Analyst!',
    ],
  },
  'lvl-3-5': {
    levelId: 'lvl-3-5',
    conceptTag: 'Self JOIN & COUNT DISTINCT',
    title: 'Analisis Funnel Konversi Pengguna',
    intro:
      'Untuk mengecek berapa user unik yang melewati Tahap A lalu Tahap B pada tabel log event yang sama, gabungkan tabel ke dirinya sendiri (Self JOIN) lalu gunakan COUNT(DISTINCT user_id).',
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
      'COUNT(DISTINCT ...) wajib dipakai agar user yang membeli berkali-kali tidak terhitung ganda!',
      'Alias berbeda (a dan b) membedakan dua sisi tabel yang sama.',
    ],
  },
};
