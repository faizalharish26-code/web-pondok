// Modul Biro Keamanan: Perizinan Pulang/Keluar, Pelanggaran & Takzir, Piket Keamanan, Buku Tamu

const KeamananModule = (() => {
  let activeTab = 'izin';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('keamanan');

    const diLuar = db.keamananIzin.filter((i) => i.status === 'Sedang Di Luar').length;
    const pelanggaranAktif = db.keamananPelanggaran.filter((p) => p.status === 'Proses').length;
    const tamuHariIni = db.keamananTamu.filter((t) => t.tanggal === Store.todayISO() || t.jamKeluar === '-').length;

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Santri Di Luar Pondok', value: diLuar, sub: `${db.keamananIzin.filter((i) => i.status === 'Menunggu').length} menunggu izin`, icon: '🚪', accent: diLuar > 0 ? 'amber' : 'emerald' })}
        ${UI.statCard({ label: 'Takzir Berjalan', value: pelanggaranAktif, sub: `${db.keamananPelanggaran.length} total catatan pelanggaran`, icon: '⚖️', accent: 'rose' })}
        ${UI.statCard({ label: 'Pos Piket Aktif', value: db.keamananPiket.length, sub: 'Penjagaan gerbang & komplek', icon: '🛡️', accent: 'indigo' })}
        ${UI.statCard({ label: 'Tamu Wali Santri', value: tamuHariIni, sub: `${db.keamananTamu.length} total buku tamu`, icon: '🪪', accent: 'sky' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'izin', label: 'Perizinan Pulang/Keluar', icon: '🚪', count: db.keamananIzin.length },
        { id: 'pelanggaran', label: 'Pelanggaran & Takzir', icon: '⚖️', count: db.keamananPelanggaran.length },
        { id: 'piket', label: 'Jadwal Piket', icon: '🛡️', count: db.keamananPiket.length },
        { id: 'tamu', label: 'Buku Tamu Wali', icon: '🪪', count: db.keamananTamu.length }
      ],
      activeTab,
      'KeamananModule.setTab'
    );

    let body = '';
    if (activeTab === 'izin') body = renderIzin(db, canEdit);
    if (activeTab === 'pelanggaran') body = renderPelanggaran(db, canEdit);
    if (activeTab === 'piket') body = renderPiket(db, canEdit);
    if (activeTab === 'tamu') body = renderTamu(db, canEdit);

    return `${stats}${tabNav}${body}`;
  }

  function renderIzin(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Surat Izin Pulang &amp; Keluar Komplek</h3>
        ${canEdit ? `<button onclick="KeamananModule.openIzinModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Buat Izin Santri</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Santri', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</div><div class="text-xs text-slate-500">${UI.esc(r.jenis)}</div>` },
          { label: 'Alasan & Penjemput', render: (r) => `<div class="text-sm text-slate-800">${UI.esc(r.alasan)}</div><div class="text-xs text-slate-500">Penjemput: ${UI.esc(r.penjemput)}</div>` },
          { label: 'Keluar → Kembali', render: (r) => `<span class="text-xs font-medium">${UI.esc(r.tglKeluar)} → ${UI.esc(r.tglKembali)}</span>` },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => {
              if (!canEdit) return '-';
              if (r.status === 'Menunggu') {
                return `<button onclick="KeamananModule.setIzinStatus('${r.id}', 'Sedang Di Luar')" class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer">Izinkan Keluar</button>`;
              }
              if (r.status === 'Sedang Di Luar') {
                return `<button onclick="KeamananModule.setIzinStatus('${r.id}', 'Kembali')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Tandai Kembali</button>`;
              }
              return `<span class="text-xs text-slate-400">Selesai</span>`;
            }
          }
        ],
        rows: db.keamananIzin
      })}
    `;
  }

  function renderPelanggaran(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Catatan Pelanggaran &amp; Pembinaan Takzir</h3>
        ${canEdit ? `<button onclick="KeamananModule.openPelanggaranModal()" class="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer">+ Catat Pelanggaran</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Santri', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</div><div class="text-xs text-slate-500">${UI.esc(r.kategori)}</div>` },
          { label: 'Pelanggaran & Takzir', render: (r) => `<div class="font-medium text-slate-800">${UI.esc(r.pelanggaran)}</div><div class="text-xs text-slate-500">Takzir: ${UI.esc(r.takzir)}</div>` },
          { label: 'Poin', align: 'right', render: (r) => UI.badge(`+${r.poin} poin`, 'rose') },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit && r.status === 'Proses'
              ? `<button onclick="KeamananModule.selesaiTakzir('${r.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Selesaikan</button>`
              : `<span class="text-xs text-slate-400">-</span>`
          }
        ],
        rows: db.keamananPelanggaran
      })}
    `;
  }

  function renderPiket(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Jadwal Ronda &amp; Piket Pos Keamanan</h3>
        ${canEdit ? `<button onclick="KeamananModule.openPiketModal()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">+ Tambah Jadwal Piket</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Shift', key: 'shift' },
          { label: 'Pos Jaga', render: (r) => `<span class="font-semibold">${UI.esc(r.pos)}</span>` },
          { label: 'Petugas', key: 'petugas' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) }
        ],
        rows: db.keamananPiket
      })}
    `;
  }

  function renderTamu(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Buku Tamu &amp; Sambangan Wali Santri</h3>
        ${canEdit ? `<button onclick="KeamananModule.openTamuModal()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">+ Catat Tamu Masuk</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Nama Tamu', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.namaTamu)}</div><div class="text-xs text-slate-500">${UI.esc(r.hubungan)}</div>` },
          { label: 'Mengunjungi Santri', key: 'santriDikunjungi' },
          { label: 'Jam Masuk / Keluar', render: (r) => `${UI.esc(r.jamMasuk)} → ${UI.esc(r.jamKeluar)}` },
          { label: 'Keperluan', key: 'keperluan' },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit && r.jamKeluar === '-'
              ? `<button onclick="KeamananModule.tamuKeluar('${r.id}')" class="px-2.5 py-1 rounded-lg bg-slate-700 text-white text-xs font-semibold cursor-pointer">Catat Keluar</button>`
              : `<span class="text-xs text-slate-400">Selesai</span>`
          }
        ],
        rows: db.keamananTamu
      })}
    `;
  }

  function setIzinStatus(id, newStatus) {
    let nama = '';
    Store.update((db) => {
      const izin = db.keamananIzin.find((x) => x.id === id);
      if (izin) {
        izin.status = newStatus;
        nama = izin.namaSantri;
        const santri = db.santri.find((s) => s.id === izin.santriId);
        if (santri) {
          santri.status = newStatus === 'Sedang Di Luar' ? 'Izin Pulang' : 'Aktif';
        }
      }
    });
    Store.addLog('Biro Keamanan', `Status izin ${nama} diperbarui menjadi "${newStatus}"`);
    UI.toast(`Status izin ${nama}: ${newStatus}`, 'success');
    App.renderCurrentModule();
  }

  function selesaiTakzir(id) {
    Store.update((db) => {
      const p = db.keamananPelanggaran.find((x) => x.id === id);
      if (p) p.status = 'Selesai';
    });
    UI.toast('Takzir ditandai selesai', 'success');
    App.renderCurrentModule();
  }

  function tamuKeluar(id) {
    const now = new Date().toTimeString().slice(0, 5);
    Store.update((db) => {
      const t = db.keamananTamu.find((x) => x.id === id);
      if (t) t.jamKeluar = now;
    });
    UI.toast(`Jam keluar tamu dicatat (${now})`, 'info');
    App.renderCurrentModule();
  }

  function openIzinModal() {
    UI.openModal('Buat Perizinan Santri', `
      <form onsubmit="KeamananModule.saveIzin(event)" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Santri</label>
          <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <select name="jenis" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Izin Pulang</option><option>Izin Keluar</option></select>
          <input name="penjemput" required placeholder="Nama Penjemput" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block text-xs text-slate-500 mb-1">Tgl Keluar</label><input name="tglKeluar" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="block text-xs text-slate-500 mb-1">Tgl Kembali</label><input name="tglKembali" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
        </div>
        <input name="alasan" required placeholder="Alasan izin" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <label class="flex items-center gap-2 text-xs text-slate-600">
          <input type="checkbox" name="mintaPersetujuanKepala" /> Ajukan juga untuk persetujuan Kepala Pondok
        </label>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Izin</button>
        </div>
      </form>
    `);
  }

  function saveIzin(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const santriId = fd.get('santriId');
    const s = Store.get().santri.find((x) => x.id === santriId);
    const namaSantri = s ? s.nama : '-';
    Store.update((db) => {
      db.keamananIzin.unshift({
        id: Store.nextId('IZ'),
        santriId,
        namaSantri,
        jenis: fd.get('jenis'),
        alasan: fd.get('alasan'),
        tglKeluar: fd.get('tglKeluar'),
        tglKembali: fd.get('tglKembali'),
        penjemput: fd.get('penjemput'),
        status: 'Menunggu'
      });
      if (fd.get('mintaPersetujuanKepala')) {
        db.approvals.unshift({
          id: Store.nextId('APR'),
          judul: `${fd.get('jenis')} - ${namaSantri}`,
          biro: 'Biro Keamanan',
          kategori: 'Perizinan Khusus',
          nominal: 0,
          keterangan: `${fd.get('alasan')} (${fd.get('tglKeluar')} s.d ${fd.get('tglKembali')})`,
          status: 'Menunggu',
          tanggal: Store.todayISO(),
          pengaju: 'Biro Keamanan',
          catatanKepala: ''
        });
      }
    });
    Store.addLog('Biro Keamanan', `Mencatat permohonan ${fd.get('jenis')} untuk ${namaSantri}`);
    UI.closeModal();
    UI.toast('Perizinan santri dicatat', 'success');
    App.renderCurrentModule();
  }

  function openPelanggaranModal() {
    UI.openModal('Catat Pelanggaran & Takzir', `
      <form onsubmit="KeamananModule.savePelanggaran(event)" class="space-y-3.5">
        <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        <div class="grid grid-cols-2 gap-3">
          <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            <option>Kedisiplinan</option><option>Jam Malam</option><option>Barang Terlarang</option><option>Adab & Akhlak</option>
          </select>
          <input name="poin" type="number" min="5" value="10" placeholder="Poin" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input name="pelanggaran" required placeholder="Deskripsi pelanggaran" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="takzir" required placeholder="Bentuk takzir / pembinaan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-rose-700 text-white text-sm font-semibold cursor-pointer">Simpan Catatan</button>
        </div>
      </form>
    `);
  }

  function savePelanggaran(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const santriId = fd.get('santriId');
    const poin = Number(fd.get('poin')) || 0;
    let namaSantri = '-';
    Store.update((db) => {
      const s = db.santri.find((x) => x.id === santriId);
      if (s) {
        namaSantri = s.nama;
        s.poinPelanggaran = (s.poinPelanggaran || 0) + poin;
      }
      db.keamananPelanggaran.unshift({
        id: Store.nextId('PL'),
        santriId,
        namaSantri,
        tanggal: Store.todayISO(),
        kategori: fd.get('kategori'),
        pelanggaran: fd.get('pelanggaran'),
        poin,
        takzir: fd.get('takzir'),
        status: 'Proses'
      });
    });
    Store.addLog('Biro Keamanan', `Mencatat pelanggaran ${namaSantri} (+${poin} poin)`);
    UI.closeModal();
    UI.toast('Pelanggaran & takzir tercatat', 'warning');
    App.renderCurrentModule();
  }

  function openPiketModal() {
    UI.openModal('Tambah Jadwal Piket Keamanan', `
      <form onsubmit="KeamananModule.saveGeneric(event, 'keamananPiket', 'PK')" class="space-y-3.5">
        <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="shift" required value="Malam (22:00 - 04:00)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="pos" required placeholder="Pos Jaga" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="petugas" required placeholder="Nama Petugas" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="hidden" name="status" value="Bertugas" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openTamuModal() {
    const now = new Date().toTimeString().slice(0, 5);
    UI.openModal('Catat Tamu Wali Santri', `
      <form onsubmit="KeamananModule.saveGeneric(event, 'keamananTamu', 'TM')" class="space-y-3.5">
        <input name="namaTamu" required placeholder="Nama Tamu / Wali" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <input name="hubungan" required value="Wali Santri" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="santriDikunjungi" required placeholder="Nama Santri Dikunjungi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="jamMasuk" required value="${now}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input type="hidden" name="jamKeluar" value="-" />
        <input name="keperluan" required placeholder="Keperluan kunjungan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Catat Masuk</button>
        </div>
      </form>
    `);
  }

  function saveGeneric(e, key, prefix) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    Store.update((db) => db[key].unshift({ id: Store.nextId(prefix), ...obj }));
    UI.closeModal();
    UI.toast('Data keamanan tersimpan', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    setIzinStatus,
    selesaiTakzir,
    tamuKeluar,
    openIzinModal,
    saveIzin,
    openPelanggaranModal,
    savePelanggaran,
    openPiketModal,
    openTamuModal,
    saveGeneric
  };
})();
