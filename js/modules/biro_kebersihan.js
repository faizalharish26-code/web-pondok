// Modul Biro Kebersihan: Inspeksi & Peringkat Kebersihan Kamar, Jadwal Piket/Roan Area

const KebersihanModule = (() => {
  let activeTab = 'inspeksi';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('kebersihan');

    const sorted = [...db.kebersihanInspeksi].sort((a, b) => b.totalSkor - a.totalSkor);
    const avgSkor = Math.round(db.kebersihanInspeksi.reduce((a, b) => a + Number(b.totalSkor), 0) / (db.kebersihanInspeksi.length || 1));
    const terbaik = sorted[0];

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Rata-rata Skor', value: `${avgSkor} / 100`, sub: 'Indeks kebersihan asrama', icon: '✨', accent: 'emerald' })}
        ${UI.statCard({ label: 'Kamar Terbersih', value: terbaik ? terbaik.kamar : '-', sub: terbaik ? `Skor ${terbaik.totalSkor} (${terbaik.komplek})` : '-', icon: '🏆', accent: 'amber' })}
        ${UI.statCard({ label: 'Total Inspeksi', value: db.kebersihanInspeksi.length, sub: 'Penilaian pekan berjalan', icon: '📋', accent: 'sky' })}
        ${UI.statCard({ label: 'Piket Area Selesai', value: `${db.kebersihanPiket.filter((p) => p.status === 'Selesai Hari Ini').length}/${db.kebersihanPiket.length}`, sub: 'Area masjid, madin & dapur', icon: '🧹', accent: 'indigo' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'inspeksi', label: 'Inspeksi & Peringkat Kamar', icon: '🏆', count: db.kebersihanInspeksi.length },
        { id: 'piket', label: 'Jadwal Roan & Piket Area', icon: '🧹', count: db.kebersihanPiket.length }
      ],
      activeTab,
      'KebersihanModule.setTab'
    );

    const body = activeTab === 'inspeksi' ? renderInspeksi(sorted, canEdit) : renderPiket(db, canEdit);
    return `${stats}${tabNav}${body}`;
  }

  function renderInspeksi(sorted, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Peringkat &amp; Penilaian Kebersihan Kamar</h3>
        ${canEdit ? `<button onclick="KebersihanModule.openInspeksiModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Input Nilai Kebersihan</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Kamar', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.kamar)}</div><div class="text-xs text-slate-500">${UI.esc(r.komplek)} • ${UI.esc(r.tanggal)}</div>` },
          { label: 'Kerapian', align: 'right', key: 'skorKerapian' },
          { label: 'Lantai', align: 'right', key: 'skorLantai' },
          { label: 'Kamar Mandi', align: 'right', key: 'skorKamarMandi' },
          { label: 'Skor Total', align: 'right', render: (r) => UI.badge(r.totalSkor, r.totalSkor >= 88 ? 'emerald' : r.totalSkor >= 75 ? 'amber' : 'rose') },
          { label: 'Catatan Inspektor', render: (r) => `<div class="text-xs text-slate-700">${UI.esc(r.catatan)}</div><div class="text-[11px] text-slate-400">Penilai: ${UI.esc(r.penilai)}</div>` }
        ],
        rows: sorted
      })}
    `;
  }

  function renderPiket(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Jadwal Piket Kebersihan Area Umum</h3>
        ${canEdit ? `<button onclick="KebersihanModule.openPiketModal()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">+ Tambah Jadwal Area</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Area Umum', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.area)}</span>` },
          { label: 'Jadwal', key: 'jadwal' },
          { label: 'Penanggung Jawab', key: 'penanggungJawab' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit
              ? `<button onclick="KebersihanModule.togglePiket('${r.id}')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold cursor-pointer">${r.status === 'Selesai Hari Ini' ? 'Reset' : 'Tandai Selesai'}</button>`
              : '-'
          }
        ],
        rows: db.kebersihanPiket
      })}
    `;
  }

  function togglePiket(id) {
    Store.update((db) => {
      const p = db.kebersihanPiket.find((x) => x.id === id);
      if (p) {
        p.status = p.status === 'Selesai Hari Ini' ? 'Terjadwal' : 'Selesai Hari Ini';
      }
    });
    UI.toast('Status piket diperbarui', 'success');
    App.renderCurrentModule();
  }

  function openInspeksiModal() {
    const db = Store.get();
    const user = Auth.getCurrentUser();
    UI.openModal('Input Inspeksi Kebersihan Kamar', `
      <form onsubmit="KebersihanModule.saveInspeksi(event)" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Kamar</label>
          <input name="kamar" list="kebersihan-kamar-options" required placeholder="Pilih atau ketik nama kamar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <datalist id="kebersihan-kamar-options">
            ${db.kamar.map((k) => `<option value="${UI.esc(k.nama)}">${UI.esc(k.komplek)}</option>`).join('')}
          </datalist>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div><label class="block text-xs text-slate-500 mb-1">Kerapian</label><input name="skorKerapian" type="number" min="0" max="100" required value="85" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="block text-xs text-slate-500 mb-1">Lantai</label><input name="skorLantai" type="number" min="0" max="100" required value="85" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label class="block text-xs text-slate-500 mb-1">Kamar Mandi</label><input name="skorKamarMandi" type="number" min="0" max="100" required value="85" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" /></div>
        </div>
        <input name="catatan" required placeholder="Catatan inspeksi..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="penilai" required value="${UI.esc(user ? user.name : '')}" placeholder="Nama petugas penilai" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Skor</button>
        </div>
      </form>
    `);
  }

  function saveInspeksi(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const kamarNama = fd.get('kamar');
    const kamarObj = Store.get().kamar.find((k) => k.nama === kamarNama);
    const s1 = Number(fd.get('skorKerapian'));
    const s2 = Number(fd.get('skorLantai'));
    const s3 = Number(fd.get('skorKamarMandi'));
    const totalSkor = Math.round((s1 + s2 + s3) / 3);
    Store.update((db) => {
      db.kebersihanInspeksi.unshift({
        id: Store.nextId('KB'),
        tanggal: Store.todayISO(),
        kamar: kamarNama,
        komplek: kamarObj ? kamarObj.komplek : '-',
        skorKerapian: s1,
        skorLantai: s2,
        skorKamarMandi: s3,
        totalSkor,
        catatan: fd.get('catatan'),
        penilai: fd.get('penilai')
      });
    });
    Store.addLog('Biro Kebersihan', `Menilai kebersihan ${kamarNama}: skor ${totalSkor}`);
    UI.closeModal();
    UI.toast('Nilai kebersihan kamar tersimpan', 'success');
    App.renderCurrentModule();
  }

  function openPiketModal() {
    UI.openModal('Tambah Jadwal Piket Area', `
      <form onsubmit="KebersihanModule.savePiket(event)" class="space-y-3.5">
        <input name="area" required placeholder="Nama Area (cth: Taman & Gerbang Depan)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="jadwal" required placeholder="Jadwal (cth: Setiap Pagi 05:30)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="penanggungJawab" required placeholder="Kamar / Regu Penanggung Jawab" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="hidden" name="status" value="Terjadwal" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function savePiket(e) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    Store.update((db) => db.kebersihanPiket.unshift({ id: Store.nextId('KBP'), ...obj }));
    UI.closeModal();
    UI.toast('Jadwal piket area ditambahkan', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    togglePiket,
    openInspeksiModal,
    saveInspeksi,
    openPiketModal,
    savePiket
  };
})();
