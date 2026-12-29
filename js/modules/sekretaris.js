// Modul Sekretaris: Data Induk Santri, Kamar/Asrama, Pengurus/Ustadz, Surat Menyurat, Agenda Pondok

const SekretarisModule = (() => {
  let activeTab = 'santri';
  let searchQuery = '';
  let filterStatus = 'Semua';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function setSearch(val) {
    searchQuery = val;
    App.renderCurrentModule();
  }

  function setFilterStatus(val) {
    filterStatus = val;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('sekretaris');
    const banner = canEdit ? '' : UI.readOnlyBanner('Sekretaris (Direktori Santri & Administrasi)');

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Total Santri', value: db.santri.length, sub: `${db.santri.filter((s) => s.jk === 'Putra').length} Putra • ${db.santri.filter((s) => s.jk === 'Putri').length} Putri`, icon: '🎓', accent: 'emerald' })}
        ${UI.statCard({ label: 'Kamar Asrama', value: db.kamar.length, sub: `Total kapasitas ${db.kamar.reduce((a, b) => a + Number(b.kapasitas), 0)} santri`, icon: '🏠', accent: 'sky' })}
        ${UI.statCard({ label: 'Pengurus & Ustadz', value: db.pengurus.length, sub: 'Aktif mengabdi', icon: '👳', accent: 'amber' })}
        ${UI.statCard({ label: 'Arsip Surat', value: db.surat.length, sub: `${db.agenda.length} agenda kegiatan pondok`, icon: '✉️', accent: 'indigo' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'santri', label: 'Data Santri', icon: '🎓', count: db.santri.length },
        { id: 'kamar', label: 'Kamar & Asrama', icon: '🏠', count: db.kamar.length },
        { id: 'pengurus', label: 'Pengurus & Asatidz', icon: '👳', count: db.pengurus.length },
        { id: 'surat', label: 'Surat Masuk/Keluar', icon: '✉️', count: db.surat.length },
        { id: 'agenda', label: 'Agenda Pondok', icon: '📅', count: db.agenda.length }
      ],
      activeTab,
      'SekretarisModule.setTab'
    );

    let body = '';
    if (activeTab === 'santri') body = renderSantri(db, canEdit);
    if (activeTab === 'kamar') body = renderKamar(db, canEdit);
    if (activeTab === 'pengurus') body = renderPengurus(db, canEdit);
    if (activeTab === 'surat') body = renderSurat(db, canEdit);
    if (activeTab === 'agenda') body = renderAgenda(db, canEdit);

    return `${banner}${stats}${tabNav}${body}`;
  }

  function renderSantri(db, canEdit) {
    const q = searchQuery.toLowerCase();
    const filtered = db.santri.filter((s) => {
      const matchQ = !q || s.nama.toLowerCase().includes(q) || s.nis.includes(q) || s.kamar.toLowerCase().includes(q) || s.asal.toLowerCase().includes(q);
      const matchStatus = filterStatus === 'Semua' || s.status === filterStatus;
      return matchQ && matchStatus;
    });

    return `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4 no-print">
        <div class="flex flex-wrap items-center gap-2">
          <input type="text" value="${UI.esc(searchQuery)}" oninput="SekretarisModule.setSearch(this.value)"
            placeholder="Cari nama, NIS, kamar, asal..."
            class="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white w-64 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <select onchange="SekretarisModule.setFilterStatus(this.value)" class="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            ${['Semua', 'Aktif', 'Izin Pulang', 'Sakit'].map((st) => `<option ${filterStatus === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
        </div>
        ${canEdit ? `<button onclick="SekretarisModule.openSantriModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Tambah Santri</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'NIS', key: 'nis' },
          { label: 'Nama Santri', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.nama)}</div><div class="text-xs text-slate-500">${UI.esc(r.jk)} • Asal ${UI.esc(r.asal)}</div>` },
          { label: 'Kamar & Kelas', render: (r) => `<div class="font-medium text-slate-800">${UI.esc(r.kamar)}</div><div class="text-xs text-slate-500">Madin: ${UI.esc(r.kelas)}</div>` },
          { label: 'Wali Santri', render: (r) => `<div class="text-xs font-semibold text-slate-700">${UI.esc(r.wali)}</div><div class="text-xs text-slate-500">${UI.esc(r.hpWali)}</div>` },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit
              ? `<div class="inline-flex gap-1.5">
                  <button onclick="SekretarisModule.openSantriModal('${r.id}')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold cursor-pointer">Edit</button>
                  <button onclick="SekretarisModule.deleteItem('santri', '${r.id}', '${UI.esc(r.nama)}')" class="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer">Hapus</button>
                </div>`
              : `<span class="text-xs text-slate-400">-</span>`
          }
        ],
        rows: filtered
      })}
    `;
  }

  function renderKamar(db, canEdit) {
    if (typeof SarprasModule !== 'undefined' && SarprasModule.syncAllKamarFromSarpras) {
      let synced = false;
      Store.update((state) => {
        synced = SarprasModule.syncAllKamarFromSarpras(state);
      });
      if (synced) db = Store.get();
    }
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Daftar Kamar &amp; Komplek Asrama</h3>
        ${canEdit ? `<button onclick="SekretarisModule.openKamarModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Tambah Kamar</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Nama Kamar', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.nama)}</span>` },
          { label: 'Komplek', key: 'komplek' },
          { label: 'Penghuni / Kapasitas', render: (r) => {
            const count = db.santri.filter((s) => s.kamar === r.nama).length;
            return `<span class="font-semibold text-emerald-700">${count}</span> / ${r.kapasitas} santri`;
          } },
          { label: 'Ketua Kamar', key: 'ketua' },
          { label: 'Kondisi', render: (r) => UI.statusBadge(r.kondisi) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit
              ? `<button onclick="SekretarisModule.openKamarModal('${r.id}')" class="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold cursor-pointer">Edit</button>`
              : '-'
          }
        ],
        rows: db.kamar
      })}
    `;
  }

  function renderPengurus(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Struktur Pengurus &amp; Asatidz</h3>
        ${canEdit ? `<button onclick="SekretarisModule.openPengurusModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Tambah Pengurus</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Nama Lengkap', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.nama)}</span>` },
          { label: 'Jabatan', key: 'jabatan' },
          { label: 'Divisi / Biro', render: (r) => UI.badge(r.divisi, 'sky') },
          { label: 'No. HP', key: 'hp' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) }
        ],
        rows: db.pengurus
      })}
    `;
  }

  function renderSurat(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Agenda Surat Masuk &amp; Keluar</h3>
        ${canEdit ? `<button onclick="SekretarisModule.openSuratModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Catat Surat</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Nomor Surat', render: (r) => `<span class="font-mono text-xs font-semibold">${UI.esc(r.nomor)}</span>` },
          { label: 'Jenis', render: (r) => UI.badge(r.jenis, r.jenis === 'Masuk' ? 'sky' : 'indigo') },
          { label: 'Perihal', render: (r) => `<span class="font-semibold text-slate-900">${UI.esc(r.perihal)}</span>` },
          { label: 'Pihak Terkait', key: 'pihak' },
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) }
        ],
        rows: db.surat
      })}
    `;
  }

  function renderAgenda(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Jadwal &amp; Agenda Kegiatan Pondok</h3>
        ${canEdit ? `<button onclick="SekretarisModule.openAgendaModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Tambah Agenda</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Kegiatan', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.kegiatan)}</span>` },
          { label: 'Tanggal & Waktu', render: (r) => `${UI.esc(r.tanggal)} • ${UI.esc(r.waktu)}` },
          { label: 'Tempat', key: 'tempat' },
          { label: 'Penanggung Jawab', key: 'pj' }
        ],
        rows: db.agenda
      })}
    `;
  }

  function openSantriModal(editId = '') {
    const db = Store.get();
    const s = editId ? db.santri.find((x) => x.id === editId) : null;
    UI.openModal(s ? 'Edit Data Santri' : 'Tambah Santri Baru', `
      <form onsubmit="SekretarisModule.saveSantri(event, '${editId}')" class="space-y-3.5">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">NIS</label>
            <input name="nis" required value="${UI.esc(s ? s.nis : '2026' + Math.floor(100 + Math.random() * 900))}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Putra / Putri</label>
            <select name="jk" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
              <option ${s?.jk === 'Putra' ? 'selected' : ''}>Putra</option>
              <option ${s?.jk === 'Putri' ? 'selected' : ''}>Putri</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap Santri</label>
          <input name="nama" required value="${UI.esc(s?.nama || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Kamar</label>
            <input name="kamar" list="kamar-options" required value="${UI.esc(s?.kamar || '')}" placeholder="Pilih atau ketik kamar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <datalist id="kamar-options">
              ${db.kamar.map((k) => `<option value="${UI.esc(k.nama)}"></option>`).join('')}
            </datalist>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Kelas Madin</label>
            <input name="kelas" list="kelas-options" required value="${UI.esc(s?.kelas || '')}" placeholder="Pilih atau ketik kelas" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <datalist id="kelas-options">
              ${db.madinKelas.map((m) => `<option value="${UI.esc(m.nama)}"></option>`).join('')}
            </datalist>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Wali</label>
            <input name="wali" required value="${UI.esc(s?.wali || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">No. HP Wali</label>
            <input name="hpWali" required value="${UI.esc(s?.hpWali || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Kota Asal</label>
            <input name="asal" required value="${UI.esc(s?.asal || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Status</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
              ${['Aktif', 'Izin Pulang', 'Sakit'].map((st) => `<option ${s?.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Santri</button>
        </div>
      </form>
    `);
  }

  function saveSantri(e, editId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      nis: fd.get('nis'),
      nama: fd.get('nama'),
      jk: fd.get('jk'),
      kamar: fd.get('kamar'),
      marhalah: (fd.get('kelas') || '').includes('Ulya') ? 'Ulya' : (fd.get('kelas') || '').includes('Wustha') ? 'Wustha' : 'Ula',
      kelas: fd.get('kelas'),
      wali: fd.get('wali'),
      hpWali: fd.get('hpWali'),
      asal: fd.get('asal'),
      status: fd.get('status')
    };
    Store.update((db) => {
      if (editId) {
        const idx = db.santri.findIndex((x) => x.id === editId);
        if (idx >= 0) db.santri[idx] = { ...db.santri[idx], ...payload };
      } else {
        db.santri.unshift({ id: Store.nextId('S'), poinPelanggaran: 0, ...payload });
      }
    });
    Store.addLog('Sekretaris', `${editId ? 'Memperbarui' : 'Menambahkan'} data santri: ${payload.nama}`);
    UI.closeModal();
    UI.toast('Data santri tersimpan', 'success');
    App.renderCurrentModule();
  }

  function openKamarModal(editId = '') {
    const k = editId ? Store.get().kamar.find((x) => x.id === editId) : null;
    UI.openModal(k ? 'Edit Data Kamar Asrama' : 'Tambah Kamar Asrama', `
      <form onsubmit="SekretarisModule.saveKamar(event, '${editId}')" class="space-y-3.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Kamar</label>
          <input name="nama" required value="${UI.esc(k?.nama || '')}" placeholder="cth: Al-Farabi 01" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Komplek</label>
          <input name="komplek" required value="${UI.esc(k?.komplek || '')}" placeholder="cth: Putra Utara" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Kapasitas</label>
            <input name="kapasitas" type="number" required value="${UI.esc(k?.kapasitas || 12)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Ketua Kamar</label>
            <input name="ketua" required value="${UI.esc(k?.ketua || '')}" placeholder="Ketua Kamar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Kondisi Kamar</label>
          <select name="kondisi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            ${[...new Set(['Sangat Baik', 'Baik', 'Perlu Perbaikan', 'Rusak Ringan', ...(k?.kondisi ? [k.kondisi] : [])])].map((cond) => `<option ${k?.kondisi === cond ? 'selected' : ''}>${UI.esc(cond)}</option>`).join('')}
          </select>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function saveKamar(e, editId) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    obj.kapasitas = Number(obj.kapasitas) || 10;
    Store.update((db) => {
      if (editId) {
        const idx = db.kamar.findIndex((x) => x.id === editId);
        if (idx >= 0) db.kamar[idx] = { ...db.kamar[idx], ...obj };
      } else {
        db.kamar.unshift({ id: Store.nextId('K'), ...obj });
      }
    });
    Store.addLog('Sekretaris', `${editId ? 'Memperbarui' : 'Menambahkan'} kamar ${obj.nama} (${obj.kondisi})`);
    UI.closeModal();
    UI.toast('Data kamar tersimpan', 'success');
    App.renderCurrentModule();
  }

  function openPengurusModal() {
    UI.openModal('Tambah Pengurus / Asatidz', `
      <form onsubmit="SekretarisModule.saveSimple(event, 'pengurus', 'P')" class="space-y-3.5">
        <input name="nama" required placeholder="Nama & Gelar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="jabatan" required placeholder="Jabatan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="divisi" required placeholder="Divisi / Biro" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="hp" required placeholder="Nomor HP" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="hidden" name="status" value="Aktif" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openSuratModal() {
    UI.openModal('Catat Surat Masuk / Keluar', `
      <form onsubmit="SekretarisModule.saveSimple(event, 'surat', 'SRT')" class="space-y-3.5">
        <input name="nomor" required placeholder="Nomor Surat (cth: 047/PP-DH/XII/2026)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <select name="jenis" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Keluar</option><option>Masuk</option></select>
          <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input name="perihal" required placeholder="Perihal Surat" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="pihak" required placeholder="Tujuan / Pengirim" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Terkirim</option><option>Diarsipkan</option><option>Diproses</option></select>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openAgendaModal() {
    UI.openModal('Tambah Agenda Pondok', `
      <form onsubmit="SekretarisModule.saveSimple(event, 'agenda', 'AG')" class="space-y-3.5">
        <input name="kegiatan" required placeholder="Nama Kegiatan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="waktu" required placeholder="19:30 - 21:00" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input name="tempat" required placeholder="Lokasi / Tempat" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="pj" required placeholder="Penanggung Jawab" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function saveSimple(e, collection, prefix) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    if (obj.kapasitas) obj.kapasitas = Number(obj.kapasitas);
    Store.update((db) => {
      db[collection].unshift({ id: Store.nextId(prefix), ...obj });
    });
    Store.addLog('Sekretaris', `Menambahkan data baru di ${collection}`);
    UI.closeModal();
    UI.toast('Data berhasil ditambahkan', 'success');
    App.renderCurrentModule();
  }

  function deleteItem(collection, id, label) {
    Store.update((db) => {
      db[collection] = db[collection].filter((x) => x.id !== id);
    });
    Store.addLog('Sekretaris', `Menghapus data ${label}`);
    UI.toast(`${label} dihapus`, 'info');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    setSearch,
    setFilterStatus,
    openSantriModal,
    saveSantri,
    openKamarModal,
    saveKamar,
    openPengurusModal,
    openSuratModal,
    openAgendaModal,
    saveSimple,
    deleteItem
  };
})();
