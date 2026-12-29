// Modul Biro Kesehatan (Poskestren/UKS): Rekam Medis Santri, Rawat UKS, Stok Obat, Rujukan Klinik/RS

const KesehatanModule = (() => {
  let activeTab = 'kunjungan';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('kesehatan');

    const rawatUks = db.kesehatanKunjungan.filter((k) => k.status === 'Rawat UKS').length;
    const obatMenipis = db.kesehatanObat.filter((o) => Number(o.stok) <= Number(o.minStok)).length;

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Dirawat di UKS', value: rawatUks, sub: 'Pemantauan intensif asrama/UKS', icon: '🛏️', accent: rawatUks > 0 ? 'rose' : 'emerald' })}
        ${UI.statCard({ label: 'Total Kunjungan', value: db.kesehatanKunjungan.length, sub: `${db.kesehatanKunjungan.filter((k) => k.status === 'Sembuh').length} santri sudah sembuh`, icon: '🩺', accent: 'sky' })}
        ${UI.statCard({ label: 'Stok Obat Menipis', value: obatMenipis, sub: `Dari ${db.kesehatanObat.length} jenis obat`, icon: '💊', accent: obatMenipis > 0 ? 'amber' : 'emerald' })}
        ${UI.statCard({ label: 'Rujukan Faskes', value: db.kesehatanRujukan.length, sub: 'Klinik & RS mitra', icon: '🚑', accent: 'indigo' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'kunjungan', label: 'Kunjungan & Rawat UKS', icon: '🩺', count: db.kesehatanKunjungan.length },
        { id: 'obat', label: 'Inventaris Obat', icon: '💊', count: db.kesehatanObat.length },
        { id: 'rujukan', label: 'Rujukan Klinik/RS', icon: '🚑', count: db.kesehatanRujukan.length }
      ],
      activeTab,
      'KesehatanModule.setTab'
    );

    let body = '';
    if (activeTab === 'kunjungan') body = renderKunjungan(db, canEdit);
    if (activeTab === 'obat') body = renderObat(db, canEdit);
    if (activeTab === 'rujukan') body = renderRujukan(db, canEdit);

    return `${stats}${tabNav}${body}`;
  }

  function renderKunjungan(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Rekam Kunjungan Poskestren / UKS</h3>
        ${canEdit ? `<button onclick="KesehatanModule.openKunjunganModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Catat Pemeriksaan</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Santri', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</span>` },
          { label: 'Keluhan & Tindakan', render: (r) => `<div class="font-medium text-slate-800">${UI.esc(r.keluhan)}</div><div class="text-xs text-slate-500">Terapi: ${UI.esc(r.tindakan)}</div>` },
          { label: 'Petugas', key: 'petugas' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit && r.status !== 'Sembuh'
              ? `<button onclick="KesehatanModule.tandaiSembuh('${r.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Tandai Sembuh</button>`
              : `<span class="text-xs text-slate-400">-</span>`
          }
        ],
        rows: db.kesehatanKunjungan
      })}
    `;
  }

  function renderObat(db, canEdit) {
    return `
      <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h3 class="text-base font-bold text-slate-900">Stok Obat &amp; P3K Poskestren</h3>
        ${canEdit ? `
          <div class="flex gap-2">
            <button onclick="KesehatanModule.ajukanRestock()" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer">Ajukan Anggaran Obat ke Kepala</button>
            <button onclick="KesehatanModule.openObatModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Tambah Obat</button>
          </div>
        ` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Nama Obat', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.nama)}</span>` },
          { label: 'Kategori', key: 'kategori' },
          { label: 'Stok Tersedia', align: 'right', render: (r) => `<span class="font-extrabold ${Number(r.stok) <= Number(r.minStok) ? 'text-rose-600' : 'text-emerald-700'}">${r.stok} ${UI.esc(r.satuan)}</span>` },
          { label: 'Batas Minimum', align: 'right', render: (r) => `${r.minStok} ${UI.esc(r.satuan)}` },
          { label: 'Kedaluwarsa', key: 'exp' },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit
              ? `<div class="inline-flex gap-1">
                  <button onclick="KesehatanModule.ubahStok('${r.id}', -1)" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer">-1</button>
                  <button onclick="KesehatanModule.ubahStok('${r.id}', 10)" class="px-2 py-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer">+10</button>
                </div>`
              : '-'
          }
        ],
        rows: db.kesehatanObat
      })}
    `;
  }

  function renderRujukan(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Catatan Rujukan Klinik / Rumah Sakit</h3>
        ${canEdit ? `<button onclick="KesehatanModule.openRujukanModal()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">+ Catat Rujukan</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Santri', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</span>` },
          { label: 'Faskes Tujuan', key: 'faskes' },
          { label: 'Diagnosis', key: 'diagnosis' },
          { label: 'Pendamping', key: 'pendamping' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) }
        ],
        rows: db.kesehatanRujukan
      })}
    `;
  }

  function tandaiSembuh(id) {
    let nama = '';
    Store.update((db) => {
      const k = db.kesehatanKunjungan.find((x) => x.id === id);
      if (k) {
        k.status = 'Sembuh';
        nama = k.namaSantri;
        const s = db.santri.find((x) => x.id === k.santriId);
        if (s && s.status === 'Sakit') s.status = 'Aktif';
      }
    });
    Store.addLog('Biro Kesehatan', `${nama} dinyatakan sembuh dan kembali aktif`);
    UI.toast(`${nama} ditandai sembuh`, 'success');
    App.renderCurrentModule();
  }

  function ubahStok(id, delta) {
    Store.update((db) => {
      const o = db.kesehatanObat.find((x) => x.id === id);
      if (o) o.stok = Math.max(0, Number(o.stok) + delta);
    });
    App.renderCurrentModule();
  }

  function ajukanRestock() {
    UI.openModal('Ajukan Anggaran Restock Obat', `
      <form onsubmit="KesehatanModule.submitRestock(event)" class="space-y-3.5">
        <input name="judul" required value="Restock Obat & P3K Poskestren" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="nominal" type="number" required value="950000" placeholder="Estimasi Biaya (Rp)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <textarea name="keterangan" rows="3" required placeholder="Daftar obat yang perlu dibeli..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"></textarea>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold cursor-pointer">Kirim Pengajuan</button>
        </div>
      </form>
    `);
  }

  function submitRestock(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.update((db) => {
      db.approvals.unshift({
        id: Store.nextId('APR'),
        judul: fd.get('judul'),
        biro: 'Biro Kesehatan',
        kategori: 'Anggaran Obat',
        nominal: Number(fd.get('nominal')),
        keterangan: fd.get('keterangan'),
        status: 'Menunggu',
        tanggal: Store.todayISO(),
        pengaju: 'Biro Kesehatan',
        catatanKepala: ''
      });
    });
    Store.addLog('Biro Kesehatan', `Mengajukan anggaran restock obat ke Kepala Pondok`);
    UI.closeModal();
    UI.toast('Pengajuan dikirim ke Kepala Pondok', 'success');
  }

  function openKunjunganModal() {
    UI.openModal('Catat Kunjungan UKS', `
      <form onsubmit="KesehatanModule.saveKunjungan(event)" class="space-y-3.5">
        <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        <input name="keluhan" required placeholder="Keluhan / gejala santri" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="tindakan" required placeholder="Tindakan & obat yang diberikan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Rawat UKS</option><option>Rawat Jalan</option><option>Sembuh</option></select>
          <input name="petugas" required value="${UI.esc(Auth.getCurrentUser()?.name || '')}" placeholder="Nama petugas UKS" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Rekam</button>
        </div>
      </form>
    `);
  }

  function saveKunjungan(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const santriId = fd.get('santriId');
    const status = fd.get('status');
    let namaSantri = '-';
    Store.update((db) => {
      const s = db.santri.find((x) => x.id === santriId);
      if (s) {
        namaSantri = s.nama;
        if (status === 'Rawat UKS') s.status = 'Sakit';
      }
      db.kesehatanKunjungan.unshift({
        id: Store.nextId('KS'),
        tanggal: Store.todayISO(),
        santriId,
        namaSantri,
        keluhan: fd.get('keluhan'),
        tindakan: fd.get('tindakan'),
        status,
        petugas: fd.get('petugas')
      });
    });
    Store.addLog('Biro Kesehatan', `Mencatat kunjungan UKS ${namaSantri} (${status})`);
    UI.closeModal();
    UI.toast('Rekam medis tersimpan', 'success');
    App.renderCurrentModule();
  }

  function openObatModal() {
    UI.openModal('Tambah Jenis Obat Baru', `
      <form onsubmit="KesehatanModule.saveGeneric(event, 'kesehatanObat', 'OB')" class="space-y-3.5">
        <input name="nama" required placeholder="Nama Obat" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <input name="kategori" required placeholder="Kategori" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="satuan" required value="Tablet" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-3 gap-3">
          <input name="stok" type="number" required value="50" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="minStok" type="number" required value="20" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="exp" required value="2027-12" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openRujukanModal() {
    UI.openModal('Catat Rujukan Medis', `
      <form onsubmit="KesehatanModule.saveRujukan(event)" class="space-y-3.5">
        <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        <input name="faskes" required placeholder="Klinik / RS Tujuan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="diagnosis" required placeholder="Keluhan / Diagnosis Awal" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="pendamping" required value="${UI.esc(Auth.getCurrentUser()?.name || '')}" placeholder="Nama pendamping" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="hidden" name="status" value="Dalam Penanganan" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function saveRujukan(e) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    const s = Store.get().santri.find((x) => x.id === obj.santriId);
    obj.namaSantri = s ? s.nama : '-';
    obj.tanggal = Store.todayISO();
    Store.update((db) => db.kesehatanRujukan.unshift({ id: Store.nextId('RJ'), ...obj }));
    UI.closeModal();
    UI.toast('Rujukan medis tercatat', 'success');
    App.renderCurrentModule();
  }

  function saveGeneric(e, key, prefix) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    if (obj.stok) obj.stok = Number(obj.stok);
    if (obj.minStok) obj.minStok = Number(obj.minStok);
    Store.update((db) => db[key].unshift({ id: Store.nextId(prefix), ...obj }));
    UI.closeModal();
    UI.toast('Data obat tersimpan', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    tandaiSembuh,
    ubahStok,
    ajukanRestock,
    submitRestock,
    openKunjunganModal,
    saveKunjungan,
    openObatModal,
    openRujukanModal,
    saveRujukan,
    saveGeneric
  };
})();
