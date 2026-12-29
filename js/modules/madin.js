// Modul Madrasah Diniyah (Madin): Kelas & Marhalah, Jadwal Kitab, Absensi Harian, Nilai & Hafalan

const MadinModule = (() => {
  let activeTab = 'jadwal';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('madin');
    const avgNilai = Math.round(db.madinNilai.reduce((a, b) => a + Number(b.nilaiUjian), 0) / (db.madinNilai.length || 1));

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Kelas Diniyah', value: db.madinKelas.length, sub: 'Marhalah Ula, Wustha & Ulya', icon: '🏫', accent: 'emerald' })}
        ${UI.statCard({ label: 'Jadwal Kitab', value: db.madinJadwal.length, sub: 'Mata pelajaran kitab kuning', icon: '📚', accent: 'sky' })}
        ${UI.statCard({ label: 'Catatan Absensi', value: db.madinAbsensi.length, sub: `${db.madinAbsensi.filter((a) => a.status === 'Hadir').length} hadir tercatat`, icon: '📝', accent: 'amber' })}
        ${UI.statCard({ label: 'Rata-rata Nilai', value: avgNilai, sub: `${db.madinNilai.length} evaluasi kitab & hafalan`, icon: '🏅', accent: 'indigo' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'jadwal', label: 'Jadwal & Kitab', icon: '📚', count: db.madinJadwal.length },
        { id: 'kelas', label: 'Kelas & Marhalah', icon: '🏫', count: db.madinKelas.length },
        { id: 'absensi', label: 'Absensi Santri', icon: '📝', count: db.madinAbsensi.length },
        { id: 'nilai', label: 'Nilai & Hafalan', icon: '🏅', count: db.madinNilai.length }
      ],
      activeTab,
      'MadinModule.setTab'
    );

    let body = '';
    if (activeTab === 'jadwal') body = renderJadwal(db, canEdit);
    if (activeTab === 'kelas') body = renderKelas(db, canEdit);
    if (activeTab === 'absensi') body = renderAbsensi(db, canEdit);
    if (activeTab === 'nilai') body = renderNilai(db, canEdit);

    return `${stats}${tabNav}${body}`;
  }

  function renderJadwal(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Jadwal Pelajaran Madrasah Diniyah</h3>
        ${canEdit ? `<button onclick="MadinModule.openJadwalModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Tambah Jadwal</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Hari & Jam', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.hari)}</div><div class="text-xs text-slate-500">${UI.esc(r.jam)}</div>` },
          { label: 'Kelas', render: (r) => UI.badge(r.kelas, 'emerald') },
          { label: 'Kitab / Materi', render: (r) => `<span class="font-semibold text-slate-800">${UI.esc(r.kitab)}</span>` },
          { label: 'Pengajar', key: 'pengajar' }
        ],
        rows: db.madinJadwal
      })}
    `;
  }

  function renderKelas(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Rombongan Belajar &amp; Marhalah</h3>
        ${canEdit ? `<button onclick="MadinModule.openKelasModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Tambah Kelas</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Nama Kelas', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.nama)}</span>` },
          { label: 'Marhalah', render: (r) => UI.badge(r.marhalah, 'sky') },
          { label: 'Wali Kelas', key: 'waliKelas' },
          { label: 'Ruang', key: 'ruang' },
          { label: 'Jumlah Santri', align: 'right', render: (r) => `${r.jumlahSantri} santri` }
        ],
        rows: db.madinKelas
      })}
    `;
  }

  function renderAbsensi(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Presensi Kehadiran Diniyah</h3>
        ${canEdit ? `<button onclick="MadinModule.openAbsensiModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Input Absensi</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Nama Santri', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</span>` },
          { label: 'Kelas', key: 'kelas' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          { label: 'Keterangan', key: 'keterangan' }
        ],
        rows: db.madinAbsensi
      })}
    `;
  }

  function renderNilai(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Nilai Ujian Kitab &amp; Capaian Hafalan</h3>
        ${canEdit ? `<button onclick="MadinModule.openNilaiModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Input Nilai / Hafalan</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Santri', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</div><div class="text-xs text-slate-500">${UI.esc(r.kelas)}</div>` },
          { label: 'Kitab Diuji', key: 'kitab' },
          { label: 'Nilai', align: 'right', render: (r) => `<span class="font-extrabold text-emerald-700">${r.nilaiUjian}</span>` },
          { label: 'Hafalan', key: 'hafalanBait' },
          { label: 'Predikat', render: (r) => UI.statusBadge(r.predikat) }
        ],
        rows: db.madinNilai
      })}
    `;
  }

  function openJadwalModal() {
    const db = Store.get();
    UI.openModal('Tambah Jadwal Kitab Madin', `
      <form onsubmit="MadinModule.saveSimple(event, 'madinJadwal', 'MJ')" class="space-y-3.5">
        <div class="grid grid-cols-2 gap-3">
          <select name="hari" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            ${['Sabtu', 'Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis'].map((h) => `<option>${h}</option>`).join('')}
          </select>
          <input name="jam" required value="15:30 - 16:45" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input name="kelas" list="madin-kelas-options" required placeholder="Pilih atau ketik nama kelas" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <datalist id="madin-kelas-options">
          ${db.madinKelas.map((k) => `<option value="${UI.esc(k.nama)}"></option>`).join('')}
        </datalist>
        <input name="kitab" required placeholder="Nama Kitab & Fan Ilmu" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="pengajar" required placeholder="Nama Ustadz/Ustadzah" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openKelasModal() {
    UI.openModal('Tambah Kelas Madin', `
      <form onsubmit="MadinModule.saveSimple(event, 'madinKelas', 'MK')" class="space-y-3.5">
        <input name="nama" required placeholder="Nama Kelas (cth: 1 Wustha C)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <select name="marhalah" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Ula</option><option>Wustha</option><option>Ulya</option></select>
          <input name="ruang" required placeholder="Ruang (cth: Madin R.05)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <input name="waliKelas" required placeholder="Wali Kelas" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="jumlahSantri" type="number" required value="20" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openAbsensiModal() {
    UI.openModal('Input Absensi Madin', `
      <form onsubmit="MadinModule.saveSantriLinked(event, 'madinAbsensi', 'MA')" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Santri</label>
          <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Hadir</option><option>Izin</option><option>Sakit</option><option>Alfa</option></select>
        </div>
        <input name="keterangan" placeholder="Keterangan tambahan" value="-" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openNilaiModal() {
    UI.openModal('Input Nilai Kitab & Hafalan', `
      <form onsubmit="MadinModule.saveSantriLinked(event, 'madinNilai', 'MN')" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Santri</label>
          <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        </div>
        <input name="kitab" required placeholder="Nama Kitab" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <input name="nilaiUjian" type="number" min="0" max="100" required value="85" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="hafalanBait" required placeholder="Capaian Hafalan (cth: 150 Bait)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function saveSimple(e, key, prefix) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    if (obj.jumlahSantri) obj.jumlahSantri = Number(obj.jumlahSantri);
    Store.update((db) => db[key].unshift({ id: Store.nextId(prefix), ...obj }));
    Store.addLog('Madin', `Menambah data baru di ${key}`);
    UI.closeModal();
    UI.toast('Data Madin tersimpan', 'success');
    App.renderCurrentModule();
  }

  function saveSantriLinked(e, key, prefix) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    const s = Store.get().santri.find((x) => x.id === obj.santriId);
    obj.namaSantri = s ? s.nama : '-';
    obj.kelas = s ? s.kelas : '-';
    if (obj.nilaiUjian !== undefined) {
      const n = Number(obj.nilaiUjian);
      obj.nilaiUjian = n;
      obj.predikat = n >= 88 ? 'Mumtaz' : n >= 78 ? 'Jayyid Jiddan' : 'Jayyid';
    }
    Store.update((db) => db[key].unshift({ id: Store.nextId(prefix), ...obj }));
    Store.addLog('Madin', `Mencatat ${key === 'madinAbsensi' ? 'absensi' : 'nilai'} untuk ${obj.namaSantri}`);
    UI.closeModal();
    UI.toast('Data berhasil dicatat', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    openJadwalModal,
    openKelasModal,
    openAbsensiModal,
    openNilaiModal,
    saveSimple,
    saveSantriLinked
  };
})();
