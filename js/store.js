// Centralized localStorage data store with realistic Pesantren seed data

const Store = (() => {
  const STORAGE_KEY = 'simpondok_db_v1';

  const todayISO = () => new Date().toISOString().slice(0, 10);

  function createSeedData() {
    return {
      meta: {
        version: 1,
        pondokName: 'Pondok Pesantren Darul Hikmah',
        tahunAjaran: '2026/2027',
        updatedAt: new Date().toISOString()
      },
      announcements: [
        {
          id: 'ANN-1',
          judul: 'Persiapan Imtihan Akhir Semester Gasal Madin',
          isi: 'Seluruh santri wajib melunasi hafalan nadzom dan menyelesaikan absensi minimal 85% sebelum pelaksanaan imtihan tanggal 15 Januari.',
          target: 'Semua Peran',
          author: 'KH. Ahmad Fauzan (Kepala Pondok)',
          tanggal: '2026-12-28',
          prioritas: 'Tinggi'
        },
        {
          id: 'ANN-2',
          judul: 'Kerja Bakti Massal (Roan Kubro) Hari Ahad',
          isi: 'Seluruh kamar putra & putri melaksanakan roan menyeluruh mulai pukul 06.30 WIB. Biro Kebersihan dan Sarpras akan melakukan inspeksi langsung.',
          target: 'Semua Biro',
          author: 'Ust. Ridwan Kamil (Biro Kebersihan)',
          tanggal: '2026-12-27',
          prioritas: 'Normal'
        }
      ],
      approvals: [
        {
          id: 'APR-1',
          judul: 'Pengadaan 2 Unit Pompa Air Asrama Putri',
          biro: 'Biro Sarpras',
          kategori: 'Pengadaan',
          nominal: 3400000,
          keterangan: 'Pompa lama di Komplek Khadijah sering mati saat jam mandi pagi.',
          status: 'Menunggu',
          tanggal: '2026-12-28',
          pengaju: 'Biro Sarpras',
          catatanKepala: ''
        },
        {
          id: 'APR-2',
          judul: 'Restock Obat UKS & Perlengkapan P3K Bulan Januari',
          biro: 'Biro Kesehatan',
          kategori: 'Anggaran',
          nominal: 1250000,
          keterangan: 'Penambahan stok paracetamol, oralit, salep kulit, dan betadine.',
          status: 'Menunggu',
          tanggal: '2026-12-29',
          pengaju: 'Biro Kesehatan',
          catatanKepala: ''
        },
        {
          id: 'APR-3',
          judul: 'Izin Pulang Darurat (Sakit Keluarga) - Muhammad Zaki',
          biro: 'Biro Keamanan',
          kategori: 'Perizinan Khusus',
          nominal: 0,
          keterangan: 'Permohonan izin pulang 4 hari ke Lamongan karena orang tua rawat inap.',
          status: 'Disetujui',
          tanggal: '2026-12-27',
          pengaju: 'Biro Keamanan',
          catatanKepala: 'Disetujui maksimal 4 hari, wajib lapor saat kembali.'
        }
      ],
      santri: [
        { id: 'S001', nis: '2024001', nama: 'Ahmad Rifqi Maulana', jk: 'Putra', kamar: 'Al-Ghazali 01', marhalah: 'Wustha', kelas: '2 Wustha A', wali: 'Bpk. H. Sulaiman', hpWali: '081234567801', asal: 'Jombang', status: 'Aktif', poinPelanggaran: 5 },
        { id: 'S002', nis: '2024002', nama: 'Muhammad Zaki Al-Farisi', jk: 'Putra', kamar: 'Al-Ghazali 01', marhalah: 'Wustha', kelas: '2 Wustha A', wali: 'Bpk. Ridho', hpWali: '081234567802', asal: 'Lamongan', status: 'Izin Pulang', poinPelanggaran: 0 },
        { id: 'S003', nis: '2024003', nama: 'Bagus Pratama Putra', jk: 'Putra', kamar: 'Al-Ghazali 02', marhalah: 'Ula', kelas: '1 Ula A', wali: 'Bpk. Hendra', hpWali: '081234567803', asal: 'Sidoarjo', status: 'Aktif', poinPelanggaran: 15 },
        { id: 'S004', nis: '2024004', nama: 'Fajar Shodiq', jk: 'Putra', kamar: 'Al-Ghazali 02', marhalah: 'Ulya', kelas: '3 Ulya', wali: 'Bpk. Mansur', hpWali: '081234567804', asal: 'Gresik', status: 'Aktif', poinPelanggaran: 0 },
        { id: 'S005', nis: '2024005', nama: 'Ilham Akbar Hidayat', jk: 'Putra', kamar: 'Al-Kindi 01', marhalah: 'Wustha', kelas: '2 Wustha B', wali: 'Ibu Hj. Aminah', hpWali: '081234567805', asal: 'Mojokerto', status: 'Sakit', poinPelanggaran: 0 },
        { id: 'S006', nis: '2024006', nama: 'Rizky Ramadhan', jk: 'Putra', kamar: 'Al-Kindi 01', marhalah: 'Ula', kelas: '1 Ula A', wali: 'Bpk. Wahyudi', hpWali: '081234567806', asal: 'Surabaya', status: 'Aktif', poinPelanggaran: 10 },
        { id: 'S007', nis: '2024007', nama: 'Siti Aisyah Nurhaliza', jk: 'Putri', kamar: 'Khadijah 01', marhalah: 'Wustha', kelas: '2 Wustha A', wali: 'Bpk. Abdul Karim', hpWali: '081234567807', asal: 'Kediri', status: 'Aktif', poinPelanggaran: 0 },
        { id: 'S008', nis: '2024008', nama: 'Fatimatuz Zahro', jk: 'Putri', kamar: 'Khadijah 01', marhalah: 'Ulya', kelas: '3 Ulya', wali: 'Bpk. Mustofa', hpWali: '081234567808', asal: 'Tuban', status: 'Aktif', poinPelanggaran: 0 },
        { id: 'S009', nis: '2024009', nama: 'Nadia Safira Putri', jk: 'Putri', kamar: 'Khadijah 02', marhalah: 'Ula', kelas: '1 Ula B', wali: 'Ibu Dewi Sartika', hpWali: '081234567809', asal: 'Malang', status: 'Aktif', poinPelanggaran: 5 },
        { id: 'S010', nis: '2024010', nama: 'Hana Humaira', jk: 'Putri', kamar: 'Aisyah 01', marhalah: 'Wustha', kelas: '2 Wustha B', wali: 'Bpk. Syafi’i', hpWali: '081234567810', asal: 'Pasuruan', status: 'Aktif', poinPelanggaran: 0 },
        { id: 'S011', nis: '2024011', nama: 'Daffa Alifiansyah', jk: 'Putra', kamar: 'Al-Kindi 02', marhalah: 'Ulya', kelas: '3 Ulya', wali: 'Bpk. Taufiq', hpWali: '081234567811', asal: 'Blitar', status: 'Aktif', poinPelanggaran: 20 },
        { id: 'S012', nis: '2024012', nama: 'Kholifatul Mardiyah', jk: 'Putri', kamar: 'Aisyah 01', marhalah: 'Ula', kelas: '1 Ula B', wali: 'Bpk. Rohman', hpWali: '081234567812', asal: 'Nganjuk', status: 'Aktif', poinPelanggaran: 0 }
      ],
      kamar: [
        { id: 'K1', nama: 'Al-Ghazali 01', komplek: 'Putra Utara', kapasitas: 12, ketua: 'Ahmad Rifqi Maulana', kondisi: 'Baik' },
        { id: 'K2', nama: 'Al-Ghazali 02', komplek: 'Putra Utara', kapasitas: 12, ketua: 'Fajar Shodiq', kondisi: 'Baik' },
        { id: 'K3', nama: 'Al-Kindi 01', komplek: 'Putra Selatan', kapasitas: 10, ketua: 'Ilham Akbar Hidayat', kondisi: 'Perlu Perbaikan Lampu' },
        { id: 'K4', nama: 'Al-Kindi 02', komplek: 'Putra Selatan', kapasitas: 10, ketua: 'Daffa Alifiansyah', kondisi: 'Baik' },
        { id: 'K5', nama: 'Khadijah 01', komplek: 'Putri Barat', kapasitas: 12, ketua: 'Fatimatuz Zahro', kondisi: 'Sangat Baik' },
        { id: 'K6', nama: 'Khadijah 02', komplek: 'Putri Barat', kapasitas: 12, ketua: 'Nadia Safira Putri', kondisi: 'Baik' },
        { id: 'K7', nama: 'Aisyah 01', komplek: 'Putri Timur', kapasitas: 10, ketua: 'Hana Humaira', kondisi: 'Baik' }
      ],
      pengurus: [
        { id: 'P1', nama: 'KH. Ahmad Fauzan, M.Pd', jabatan: 'Kepala Pondok', divisi: 'Pimpinan', hp: '081122334401', status: 'Aktif' },
        { id: 'P2', nama: 'Ust. Abdullah Hakim', jabatan: 'Sekretaris Umum', divisi: 'Kesekretariatan', hp: '081122334402', status: 'Aktif' },
        { id: 'P3', nama: 'Ustzh. Siti Maryam, S.E', jabatan: 'Bendahara Pondok', divisi: 'Keuangan', hp: '081122334403', status: 'Aktif' },
        { id: 'P4', nama: 'Ust. M. Sholehuddin', jabatan: 'Kepala Madin', divisi: 'Madrasah Diniyah', hp: '081122334404', status: 'Aktif' },
        { id: 'P5', nama: 'Ust. Hasan Basri', jabatan: 'Koordinator Biro Keamanan', divisi: 'Biro Keamanan', hp: '081122334405', status: 'Aktif' },
        { id: 'P6', nama: 'Ns. Luthfiyah, S.Kep', jabatan: 'Koordinator Poskestren', divisi: 'Biro Kesehatan', hp: '081122334406', status: 'Aktif' },
        { id: 'P7', nama: 'Ust. Farhan Nafis, S.Psi', jabatan: 'Koordinator BK Santri', divisi: 'Biro Konseling', hp: '081122334407', status: 'Aktif' },
        { id: 'P8', nama: 'Ust. Ridwan Kamil', jabatan: 'Koordinator Kebersihan', divisi: 'Biro Kebersihan', hp: '081122334408', status: 'Aktif' },
        { id: 'P9', nama: 'Mbak Rahma Aulia', jabatan: 'Koordinator Laundry', divisi: 'Biro Laundry', hp: '081122334409', status: 'Aktif' },
        { id: 'P10', nama: 'Mas Teguh Santoso', jabatan: 'Koordinator Sarpras', divisi: 'Biro Sarpras', hp: '081122334410', status: 'Aktif' }
      ],
      surat: [
        { id: 'SRT-1', nomor: '045/PP-DH/XII/2026', jenis: 'Keluar', perihal: 'Edaran Libur Maulid & Jadwal Kembali Santri', pihak: 'Wali Santri', tanggal: '2026-12-20', status: 'Terkirim' },
        { id: 'SRT-2', nomor: '112/KEMENAG/XII/2026', jenis: 'Masuk', perihal: 'Undangan Rakor Madrasah Diniyah Kabupaten', pihak: 'Kemenag Kab.', tanggal: '2026-12-24', status: 'Diarsipkan' },
        { id: 'SRT-3', nomor: '046/PP-DH/XII/2026', jenis: 'Keluar', perihal: 'Permohonan Bakti Sosial Kesehatan Puskesmas', pihak: 'Puskesmas Kec.', tanggal: '2026-12-28', status: 'Diproses' }
      ],
      agenda: [
        { id: 'AG-1', kegiatan: 'Kajian Kitab Kuning Rutin Ba’da Maghrib', tanggal: '2026-12-29', waktu: '18:15 - 19:15', tempat: 'Masjid Utama', pj: 'Kepala Madin' },
        { id: 'AG-2', kegiatan: 'Rapat Koordinasi Bulanan Kepala & Seluruh Biro', tanggal: '2026-12-30', waktu: '20:00 - 21:30', tempat: 'Aula Ndalem', pj: 'Sekretaris Umum' },
        { id: 'AG-3', kegiatan: 'Roan Kubro & Penilaian Kamar Terbersih', tanggal: '2027-01-03', waktu: '06:30 - 08:30', tempat: 'Seluruh Komplek', pj: 'Biro Kebersihan' }
      ],
      syahriah: [
        { id: 'SYH-1', santriId: 'S001', namaSantri: 'Ahmad Rifqi Maulana', bulan: 'Desember 2026', nominal: 450000, status: 'Lunas', tanggalBayar: '2026-12-05', metode: 'Transfer' },
        { id: 'SYH-2', santriId: 'S002', namaSantri: 'Muhammad Zaki Al-Farisi', bulan: 'Desember 2026', nominal: 450000, status: 'Lunas', tanggalBayar: '2026-12-07', metode: 'Tunai' },
        { id: 'SYH-3', santriId: 'S003', namaSantri: 'Bagus Pratama Putra', bulan: 'Desember 2026', nominal: 450000, status: 'Belum Lunas', tanggalBayar: '-', metode: '-' },
        { id: 'SYH-4', santriId: 'S004', namaSantri: 'Fajar Shodiq', bulan: 'Desember 2026', nominal: 450000, status: 'Lunas', tanggalBayar: '2026-12-03', metode: 'Transfer' },
        { id: 'SYH-5', santriId: 'S005', namaSantri: 'Ilham Akbar Hidayat', bulan: 'Desember 2026', nominal: 450000, status: 'Cicilan', tanggalBayar: '2026-12-10', metode: 'Tunai' },
        { id: 'SYH-6', santriId: 'S007', namaSantri: 'Siti Aisyah Nurhaliza', bulan: 'Desember 2026', nominal: 450000, status: 'Lunas', tanggalBayar: '2026-12-04', metode: 'Transfer' },
        { id: 'SYH-7', santriId: 'S008', namaSantri: 'Fatimatuz Zahro', bulan: 'Desember 2026', nominal: 450000, status: 'Lunas', tanggalBayar: '2026-12-06', metode: 'Transfer' },
        { id: 'SYH-8', santriId: 'S011', namaSantri: 'Daffa Alifiansyah', bulan: 'Desember 2026', nominal: 450000, status: 'Belum Lunas', tanggalBayar: '-', metode: '-' }
      ],
      transaksiKas: [
        { id: 'KAS-1', tanggal: '2026-12-05', jenis: 'Pemasukan', kategori: 'Syahriah Santri', uraian: 'Setoran Syahriah Gelombang 1 Desember', nominal: 18500000 },
        { id: 'KAS-2', tanggal: '2026-12-08', jenis: 'Pengeluaran', kategori: 'Dapur & Konsumsi', uraian: 'Belanja beras & lauk pauk mingguan', nominal: 6200000 },
        { id: 'KAS-3', tanggal: '2026-12-14', jenis: 'Pengeluaran', kategori: 'Operasional Biro', uraian: 'Tagihan listrik & air komplek putra-putri', nominal: 3150000 },
        { id: 'KAS-4', tanggal: '2026-12-18', jenis: 'Pemasukan', kategori: 'Infaq / Donatur', uraian: 'Infaq tetap alumni untuk beasiswa santri', nominal: 4000000 },
        { id: 'KAS-5', tanggal: '2026-12-22', jenis: 'Pengeluaran', kategori: 'Madin & Pengajar', uraian: 'Bisyarah Ustadz Madin bulan Desember', nominal: 5400000 }
      ],
      madinKelas: [
        { id: 'MK-1', nama: '1 Ula A', marhalah: 'Ula', waliKelas: 'Ust. Zaini', ruang: 'Madin R.01', jumlahSantri: 24 },
        { id: 'MK-2', nama: '1 Ula B', marhalah: 'Ula', waliKelas: 'Ustzh. Halimah', ruang: 'Madin R.02', jumlahSantri: 22 },
        { id: 'MK-3', nama: '2 Wustha A', marhalah: 'Wustha', waliKelas: 'Ust. M. Sholehuddin', ruang: 'Madin R.03', jumlahSantri: 26 },
        { id: 'MK-4', nama: '2 Wustha B', marhalah: 'Wustha', waliKelas: 'Ust. Mansyur', ruang: 'Madin R.04', jumlahSantri: 23 },
        { id: 'MK-5', nama: '3 Ulya', marhalah: 'Ulya', waliKelas: 'KH. Ahmad Fauzan', ruang: 'Aula Kitab', jumlahSantri: 19 }
      ],
      madinJadwal: [
        { id: 'MJ-1', hari: 'Sabtu', jam: '15:30 - 16:45', kelas: '1 Ula A', kitab: 'Safinatun Najah (Fiqih)', pengajar: 'Ust. Zaini' },
        { id: 'MJ-2', hari: 'Ahad', jam: '15:30 - 16:45', kelas: '2 Wustha A', kitab: 'Alfiyah Ibnu Malik (Nahwu)', pengajar: 'Ust. M. Sholehuddin' },
        { id: 'MJ-3', hari: 'Senin', jam: '19:30 - 20:45', kelas: '3 Ulya', kitab: 'Fathul Mu’in (Fiqih Lanjut)', pengajar: 'KH. Ahmad Fauzan' },
        { id: 'MJ-4', hari: 'Selasa', jam: '15:30 - 16:45', kelas: '2 Wustha B', kitab: 'Ta’limul Muta’allim (Akhlak)', pengajar: 'Ust. Mansyur' },
        { id: 'MJ-5', hari: 'Rabu', jam: '15:30 - 16:45', kelas: '1 Ula B', kitab: 'Aqidatul Awam (Tauhid)', pengajar: 'Ustzh. Halimah' }
      ],
      madinAbsensi: [
        { id: 'MA-1', tanggal: '2026-12-28', santriId: 'S001', namaSantri: 'Ahmad Rifqi Maulana', kelas: '2 Wustha A', status: 'Hadir', keterangan: '-' },
        { id: 'MA-2', tanggal: '2026-12-28', santriId: 'S002', namaSantri: 'Muhammad Zaki Al-Farisi', kelas: '2 Wustha A', status: 'Izin', keterangan: 'Izin pulang darurat' },
        { id: 'MA-3', tanggal: '2026-12-28', santriId: 'S005', namaSantri: 'Ilham Akbar Hidayat', kelas: '2 Wustha B', status: 'Sakit', keterangan: 'Istirahat di UKS' },
        { id: 'MA-4', tanggal: '2026-12-28', santriId: 'S003', namaSantri: 'Bagus Pratama Putra', kelas: '1 Ula A', status: 'Alfa', keterangan: 'Terlambat bangun jamaah ashar' }
      ],
      madinNilai: [
        { id: 'MN-1', santriId: 'S001', namaSantri: 'Ahmad Rifqi Maulana', kelas: '2 Wustha A', kitab: 'Alfiyah Ibnu Malik', nilaiUjian: 88, hafalanBait: '320 Bait', predikat: 'Mumtaz' },
        { id: 'MN-2', santriId: 'S004', namaSantri: 'Fajar Shodiq', kelas: '3 Ulya', kitab: 'Fathul Mu’in', nilaiUjian: 92, hafalanBait: 'Tuntas Juz 1-5', predikat: 'Mumtaz' },
        { id: 'MN-3', santriId: 'S007', namaSantri: 'Siti Aisyah Nurhaliza', kelas: '2 Wustha A', kitab: 'Alfiyah Ibnu Malik', nilaiUjian: 85, hafalanBait: '295 Bait', predikat: 'Jayyid Jiddan' },
        { id: 'MN-4', santriId: 'S003', namaSantri: 'Bagus Pratama Putra', kelas: '1 Ula A', kitab: 'Safinatun Najah', nilaiUjian: 72, hafalanBait: '45 Fashl', predikat: 'Jayyid' }
      ],
      keamananIzin: [
        { id: 'IZ-1', santriId: 'S002', namaSantri: 'Muhammad Zaki Al-Farisi', jenis: 'Izin Pulang', alasan: 'Orang tua dirawat di RS', tglKeluar: '2026-12-27', tglKembali: '2026-12-31', penjemput: 'Paman (Bpk. Hasyim)', status: 'Sedang Di Luar' },
        { id: 'IZ-2', santriId: 'S008', namaSantri: 'Fatimatuz Zahro', jenis: 'Izin Keluar', alasan: 'Periksa gigi di Klinik', tglKeluar: '2026-12-29', tglKembali: '2026-12-29', penjemput: 'Pendamping Putri', status: 'Kembali' },
        { id: 'IZ-3', santriId: 'S011', namaSantri: 'Daffa Alifiansyah', jenis: 'Izin Pulang', alasan: 'Acara pernikahan kakak', tglKeluar: '2026-12-30', tglKembali: '2027-01-01', penjemput: 'Ayah Kandung', status: 'Menunggu' }
      ],
      keamananPelanggaran: [
        { id: 'PL-1', santriId: 'S003', namaSantri: 'Bagus Pratama Putra', tanggal: '2026-12-26', kategori: 'Kedisiplinan', pelanggaran: 'Tidak mengikuti jamaah Subuh tanpa uzur', poin: 10, takzir: 'Membaca Yasin & membersihkan serambi masjid', status: 'Selesai' },
        { id: 'PL-2', santriId: 'S011', namaSantri: 'Daffa Alifiansyah', tanggal: '2026-12-28', kategori: 'Barang Terlarang', pelanggaran: 'Membawa HP tanpa izin pengurus', poin: 20, takzir: 'Penyitaan HP 1 bulan & pemanggilan wali', status: 'Proses' },
        { id: 'PL-3', santriId: 'S006', namaSantri: 'Rizky Ramadhan', tanggal: '2026-12-28', kategori: 'Jam Malam', pelanggaran: 'Keluar komplek melewati pukul 21.00 WIB', poin: 10, takzir: 'Piket gerbang pagi 3 hari', status: 'Proses' }
      ],
      keamananPiket: [
        { id: 'PK-1', shift: 'Malam (22:00 - 04:00)', pos: 'Gerbang Utama Putra', petugas: 'Ust. Hasan Basri & Ahmad Rifqi', tanggal: '2026-12-29', status: 'Bertugas' },
        { id: 'PK-2', shift: 'Siang (13:00 - 18:00)', pos: 'Pos Tamu Putri', petugas: 'Mbak Zahra & Mbak Nisa', tanggal: '2026-12-29', status: 'Selesai' }
      ],
      keamananTamu: [
        { id: 'TM-1', tanggal: '2026-12-29', namaTamu: 'Bpk. H. Sulaiman', hubungan: 'Wali Santri', santriDikunjungi: 'Ahmad Rifqi Maulana', jamMasuk: '09:30', jamKeluar: '11:00', keperluan: 'Mengantar bekal & buku kitab' },
        { id: 'TM-2', tanggal: '2026-12-29', namaTamu: 'Ibu Dewi Sartika', hubungan: 'Wali Santri', santriDikunjungi: 'Nadia Safira Putri', jamMasuk: '13:15', jamKeluar: '-', keperluan: 'Sambangan bulanan' }
      ],
      kesehatanKunjungan: [
        { id: 'KS-1', tanggal: '2026-12-29', santriId: 'S005', namaSantri: 'Ilham Akbar Hidayat', keluhan: 'Demam 38.4°C, pusing, lemas', tindakan: 'Kompres, Paracetamol 500mg, istirahat di UKS', status: 'Rawat UKS', petugas: 'Ns. Luthfiyah' },
        { id: 'KS-2', tanggal: '2026-12-28', santriId: 'S009', namaSantri: 'Nadia Safira Putri', keluhan: 'Maag / nyeri ulu hati', tindakan: 'Antasida sirup & makan bubur hangat', status: 'Sembuh', petugas: 'Ns. Luthfiyah' },
        { id: 'KS-3', tanggal: '2026-12-27', santriId: 'S006', namaSantri: 'Rizky Ramadhan', keluhan: 'Luka lecet jatuh saat olahraga', tindakan: 'Pembersihan luka NaCl & salep antibiotik', status: 'Rawat Jalan', petugas: 'Tim Kesehatan Putra' }
      ],
      kesehatanObat: [
        { id: 'OB-1', nama: 'Paracetamol 500mg', kategori: 'Penurun Panas', stok: 120, satuan: 'Tablet', minStok: 50, exp: '2027-08' },
        { id: 'OB-2', nama: 'Antasida Doen Sirup', kategori: 'Lambung', stok: 8, satuan: 'Botol', minStok: 10, exp: '2027-05' },
        { id: 'OB-3', nama: 'Oralit Sachet', kategori: 'Pencernaan', stok: 45, satuan: 'Sachet', minStok: 30, exp: '2027-11' },
        { id: 'OB-4', nama: 'Povidone Iodine 60ml', kategori: 'Antiseptik', stok: 6, satuan: 'Botol', minStok: 5, exp: '2027-04' }
      ],
      kesehatanRujukan: [
        { id: 'RJ-1', tanggal: '2026-12-25', santriId: 'S010', namaSantri: 'Hana Humaira', faskes: 'Klinik Pratama Medika', diagnosis: 'Infeksi saluran pernapasan ringan', pendamping: 'Ns. Luthfiyah', status: 'Kontrol Selesai' }
      ],
      konselingSesi: [
        { id: 'BK-1', tanggal: '2026-12-29', santriId: 'S011', namaSantri: 'Daffa Alifiansyah', kategori: 'Kedisiplinan', ringkasan: 'Pembinaan pasca pelanggaran HP, santri berkomitmen fokus persiapan ujian Ulya.', tindakLanjut: 'Evaluasi pekan depan bersama wali kamar', konselor: 'Ust. Farhan Nafis', status: 'Pemantauan', privasi: 'Terbatas' },
        { id: 'BK-2', tanggal: '2026-12-28', santriId: 'S003', namaSantri: 'Bagus Pratama Putra', kategori: 'Adaptasi Pondok', ringkasan: 'Santri baru merasa rindu rumah (homesick) sehingga sering terlambat bangun.', tindakLanjut: 'Pendampingan kakak asuh kamar & komunikasi terjadwal dengan wali', konselor: 'Ust. Farhan Nafis', status: 'Selesai', privasi: 'Terbatas' },
        { id: 'BK-3', tanggal: '2026-12-30', santriId: 'S009', namaSantri: 'Nadia Safira Putri', kategori: 'Akademik', ringkasan: 'Konsultasi kesulitan menghafal nadzom Aqidatul Awam.', tindakLanjut: 'Jadwal sesi teknik menghafal kelompok kecil', konselor: 'Ustzh. Aina', status: 'Terjadwal', privasi: 'Umum' }
      ],
      kebersihanInspeksi: [
        { id: 'KB-1', tanggal: '2026-12-28', kamar: 'Khadijah 01', komplek: 'Putri Barat', skorKerapian: 95, skorLantai: 94, skorKamarMandi: 92, totalSkor: 94, catatan: 'Sangat rapi, sandal tertata, tempat tidur bersih', penilai: 'Ust. Ridwan Kamil' },
        { id: 'KB-2', tanggal: '2026-12-28', kamar: 'Al-Ghazali 01', komplek: 'Putra Utara', skorKerapian: 88, skorLantai: 85, skorKamarMandi: 84, totalSkor: 86, catatan: 'Sudah baik, rak kitab perlu dirapikan lagi', penilai: 'Ust. Ridwan Kamil' },
        { id: 'KB-3', tanggal: '2026-12-28', kamar: 'Al-Kindi 01', komplek: 'Putra Selatan', skorKerapian: 74, skorLantai: 70, skorKamarMandi: 68, totalSkor: 71, catatan: 'Perlu pengurasan bak mandi & penataan jemuran', penilai: 'Ust. Ridwan Kamil' },
        { id: 'KB-4', tanggal: '2026-12-28', kamar: 'Aisyah 01', komplek: 'Putri Timur', skorKerapian: 90, skorLantai: 91, skorKamarMandi: 89, totalSkor: 90, catatan: 'Bersih dan harum', penilai: 'Tim Putri' }
      ],
      kebersihanPiket: [
        { id: 'KBP-1', area: 'Masjid Utama & Tempat Wudhu', jadwal: 'Setiap Pagi (05:15)', penanggungJawab: 'Kamar Al-Ghazali 01', status: 'Selesai Hari Ini' },
        { id: 'KBP-2', area: 'Halaman Gedung Madin', jadwal: 'Setiap Sore (14:45)', penanggungJawab: 'Kamar Al-Kindi 01', status: 'Terjadwal' },
        { id: 'KBP-3', area: 'Dapur & Ruang Makan Putri', jadwal: 'Setiap Pagi & Sore', penanggungJawab: 'Kamar Khadijah 02', status: 'Selesai Hari Ini' }
      ],
      laundryOrder: [
        { id: 'LD-101', tanggal: '2026-12-29', santriId: 'S001', namaSantri: 'Ahmad Rifqi Maulana', kamar: 'Al-Ghazali 01', beratKg: 3.5, layanan: 'Cuci + Setrika', biaya: 17500, bayar: 'Kuota Bulanan', status: 'Siap Ambil', catatan: '2 sarung, 3 baju koko, 2 celana' },
        { id: 'LD-102', tanggal: '2026-12-29', santriId: 'S007', namaSantri: 'Siti Aisyah Nurhaliza', kamar: 'Khadijah 01', beratKg: 4.0, layanan: 'Cuci + Setrika', biaya: 20000, bayar: 'Lunas', status: 'Setrika', catatan: 'Gamis & jilbab dipisah' },
        { id: 'LD-103', tanggal: '2026-12-29', santriId: 'S003', namaSantri: 'Bagus Pratama Putra', kamar: 'Al-Ghazali 02', beratKg: 2.5, layanan: 'Cuci Kering', biaya: 10000, bayar: 'Belum Bayar', status: 'Dicuci', catatan: 'Seragam madin' },
        { id: 'LD-104', tanggal: '2026-12-28', santriId: 'S004', namaSantri: 'Fajar Shodiq', kamar: 'Al-Ghazali 02', beratKg: 3.0, layanan: 'Cuci + Setrika', biaya: 15000, bayar: 'Kuota Bulanan', status: 'Diambil', catatan: '-' }
      ],
      sarprasAset: [
        { id: 'AS-1', kode: 'INV-001', nama: 'AC Split Ruang Madin 03', kategori: 'Elektronik', lokasi: 'Madin R.03', jumlah: 2, kondisi: 'Baik', nilai: 8500000 },
        { id: 'AS-2', kode: 'INV-002', nama: 'Sound System Masjid Utama', kategori: 'Audio', lokasi: 'Masjid Utama', jumlah: 1, kondisi: 'Baik', nilai: 12000000 },
        { id: 'AS-3', kode: 'INV-003', nama: 'Pompa Air Shimizu 250W', kategori: 'Sanitasi', lokasi: 'Komplek Khadijah', jumlah: 2, kondisi: 'Rusak Ringan', nilai: 3400000 },
        { id: 'AS-4', kode: 'INV-004', nama: 'Ranjang Tingkat Besi', kategori: 'Mebel', lokasi: 'Asrama Putra', jumlah: 48, kondisi: 'Baik', nilai: 57600000 }
      ],
      sarprasKerusakan: [
        { id: 'KR-1', tanggal: '2026-12-28', fasilitas: 'Lampu LED 18W Kamar Al-Kindi 01', lokasi: 'Putra Selatan', pelapor: 'Ilham Akbar', tingkat: 'Ringan', status: 'Menunggu Teknisi', biayaEstimasi: 75000 },
        { id: 'KR-2', tanggal: '2026-12-27', fasilitas: 'Kran Wudhu Masjid Baris Timur (2 unit)', lokasi: 'Masjid Utama', pelapor: 'Biro Kebersihan', tingkat: 'Sedang', status: 'Sedang Diperbaiki', biayaEstimasi: 180000 },
        { id: 'KR-3', tanggal: '2026-12-24', fasilitas: 'Pintu Engsel Madin R.01', lokasi: 'Gedung Madin', pelapor: 'Ust. Zaini', tingkat: 'Ringan', status: 'Selesai', biayaEstimasi: 60000 }
      ],
      sarprasPinjam: [
        { id: 'PJ-1', tanggal: '2026-12-30', barang: 'Proyektor & Layar Portable', peminjam: 'Sekretaris Umum', keperluan: 'Rapat Koordinasi Bulanan', status: 'Disetujui' },
        { id: 'PJ-2', tanggal: '2026-12-29', barang: 'Tenda & Karpet Lapangan', peminjam: 'Panitia Lomba Muharram', keperluan: 'Persiapan Latihan Pidato', status: 'Dipinjam' }
      ],
      logs: [
        { id: 'LOG-1', waktu: '2026-12-29 14:10', aktor: 'Biro Kesehatan', aksi: 'Mencatat kunjungan sakit Ilham Akbar Hidayat (Rawat UKS)' },
        { id: 'LOG-2', waktu: '2026-12-29 11:20', aktor: 'Biro Laundry', aksi: 'Menyelesaikan setrika cucian LD-101 (Siap Ambil)' },
        { id: 'LOG-3', waktu: '2026-12-28 20:05', aktor: 'Biro Sarpras', aksi: 'Mengajukan pengadaan 2 unit pompa air asrama putri' }
      ]
    };
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        cache = JSON.parse(raw);
        return cache;
      }
    } catch (e) {
      console.warn('Gagal membaca localStorage, menggunakan seed data:', e);
    }
    cache = createSeedData();
    save();
    return cache;
  }

  function save() {
    if (!cache) return;
    cache.meta.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    } catch (e) {
      console.error('Gagal menyimpan ke localStorage:', e);
    }
  }

  function get() {
    return load();
  }

  function update(mutator) {
    const db = load();
    mutator(db);
    save();
    return db;
  }

  function addLog(aktor, aksi) {
    update((db) => {
      const now = new Date();
      const waktu = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
      db.logs.unshift({
        id: 'LOG-' + Date.now(),
        waktu,
        aktor,
        aksi
      });
      if (db.logs.length > 40) db.logs.length = 40;
    });
  }

  function reset() {
    cache = createSeedData();
    save();
    return cache;
  }

  function replaceAll(newData) {
    if (!newData || !newData.santri || !newData.meta) {
      throw new Error('Format file JSON tidak valid untuk SIMPONDOK.');
    }
    cache = newData;
    save();
    return cache;
  }

  function nextId(prefix) {
    return `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString().slice(-3)}`;
  }

  function formatRupiah(num) {
    const n = Number(num) || 0;
    return 'Rp ' + n.toLocaleString('id-ID');
  }

  return {
    get,
    update,
    addLog,
    reset,
    replaceAll,
    nextId,
    todayISO,
    formatRupiah
  };
})();
