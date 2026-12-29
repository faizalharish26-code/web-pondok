// Centralized localStorage data store (clean initial database, no demo records)

const Store = (() => {
  const STORAGE_KEY = 'simpondok_db_v2';

  const todayISO = () => new Date().toISOString().slice(0, 10);

  function createDefaultAccounts() {
    return [
      { id: 'kepala', username: 'kepala', password: '123', name: 'Kepala Pondok', title: 'Kepala Pondok', shortTitle: 'Kepala Pondok', icon: '🕌', defaultRoute: 'kepala' },
      { id: 'sekretaris', username: 'sekretaris', password: '123', name: 'Sekretaris Pondok', title: 'Sekretaris Umum', shortTitle: 'Sekretaris', icon: '📋', defaultRoute: 'sekretaris' },
      { id: 'bendahara', username: 'bendahara', password: '123', name: 'Bendahara Pondok', title: 'Bendahara Pondok', shortTitle: 'Bendahara', icon: '💰', defaultRoute: 'bendahara' },
      { id: 'madin', username: 'madin', password: '123', name: 'Kepala Madin', title: 'Kepala Madrasah Diniyah', shortTitle: 'Madin', icon: '📖', defaultRoute: 'madin' },
      { id: 'keamanan', username: 'keamanan', password: '123', name: 'Koordinator Keamanan', title: 'Biro Keamanan', shortTitle: 'Keamanan', icon: '🛡️', defaultRoute: 'keamanan' },
      { id: 'kesehatan', username: 'kesehatan', password: '123', name: 'Koordinator Kesehatan', title: 'Biro Kesehatan (Poskestren)', shortTitle: 'Kesehatan', icon: '🩺', defaultRoute: 'kesehatan' },
      { id: 'konseling', username: 'konseling', password: '123', name: 'Koordinator Konseling', title: 'Biro Konseling (BK)', shortTitle: 'Konseling', icon: '💬', defaultRoute: 'konseling' },
      { id: 'kebersihan', username: 'kebersihan', password: '123', name: 'Koordinator Kebersihan', title: 'Biro Kebersihan', shortTitle: 'Kebersihan', icon: '🧹', defaultRoute: 'kebersihan' },
      { id: 'laundry', username: 'laundry', password: '123', name: 'Koordinator Laundry', title: 'Biro Laundry', shortTitle: 'Laundry', icon: '👕', defaultRoute: 'laundry' },
      { id: 'sarpras', username: 'sarpras', password: '123', name: 'Koordinator Sarpras', title: 'Biro Sarpras', shortTitle: 'Sarpras', icon: '🔧', defaultRoute: 'sarpras' }
    ];
  }

  function createEmptyData() {
    return {
      meta: {
        version: 2,
        pondokName: 'Pondok Pesantren Sunan Kali Jaga',
        tahunAjaran: '2026/2027',
        updatedAt: new Date().toISOString()
      },
      accounts: createDefaultAccounts(),
      announcements: [],
      approvals: [],
      santri: [],
      kamar: [],
      pengurus: [],
      surat: [],
      agenda: [],
      syahriah: [],
      transaksiKas: [],
      madinKelas: [],
      madinJadwal: [],
      madinAbsensi: [],
      madinNilai: [],
      keamananIzin: [],
      keamananPelanggaran: [],
      keamananPiket: [],
      keamananTamu: [],
      kesehatanKunjungan: [],
      kesehatanObat: [],
      kesehatanRujukan: [],
      konselingSesi: [],
      kebersihanInspeksi: [],
      kebersihanPiket: [],
      laundryOrder: [],
      sarprasAset: [],
      sarprasKerusakan: [],
      sarprasPinjam: [],
      logs: []
    };
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!parsed.accounts || !Array.isArray(parsed.accounts) || parsed.accounts.length === 0) {
          parsed.accounts = createDefaultAccounts();
        }
        if (!parsed.meta) parsed.meta = { version: 2, tahunAjaran: '2026/2027' };
        if (!parsed.meta.pondokName || parsed.meta.pondokName === 'Pondok Pesantren' || parsed.meta.pondokName === 'Pondok Pesantren Darul Hikmah') {
          parsed.meta.pondokName = 'Pondok Pesantren Sunan Kali Jaga';
        }
        cache = parsed;
        return cache;
      }
    } catch (e) {
      console.warn('Gagal membaca localStorage:', e);
    }
    cache = createEmptyData();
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
      if (db.logs.length > 60) db.logs.length = 60;
    });
  }

  function resetAll() {
    cache = createEmptyData();
    save();
    return cache;
  }

  function replaceAll(newData) {
    if (!newData || !newData.santri || !newData.meta) {
      throw new Error('Format file JSON tidak valid untuk SIMPONDOK.');
    }
    if (!newData.accounts) {
      newData.accounts = createDefaultAccounts();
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
    resetAll,
    replaceAll,
    nextId,
    todayISO,
    formatRupiah
  };
})();
