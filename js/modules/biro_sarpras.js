// Modul Biro Sarpras: Inventaris Aset, Laporan Kerusakan & Perbaikan, Peminjaman Fasilitas, Pengajuan Pengadaan

const SarprasModule = (() => {
  let activeTab = 'kerusakan';

  function setTab(tab) {
    activeTab = tab;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('sarpras');

    const totalAsetNilai = db.sarprasAset.reduce((a, b) => a + Number(b.nilai), 0);
    const kerusakanAktif = db.sarprasKerusakan.filter((k) => k.status !== 'Selesai').length;
    const sedangDipinjam = db.sarprasPinjam.filter((p) => p.status === 'Dipinjam').length;

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Nilai Inventaris Aset', value: Store.formatRupiah(totalAsetNilai), sub: `${db.sarprasAset.length} kelompok aset pondok`, icon: '🏛️', accent: 'emerald' })}
        ${UI.statCard({ label: 'Laporan Kerusakan', value: kerusakanAktif, sub: 'Perlu penanganan teknisi', icon: '🛠️', accent: kerusakanAktif > 0 ? 'rose' : 'emerald' })}
        ${UI.statCard({ label: 'Peminjaman Fasilitas', value: sedangDipinjam, sub: `${db.sarprasPinjam.length} catatan peminjaman`, icon: '📦', accent: 'amber' })}
        ${UI.statCard({ label: 'Pengajuan Pengadaan', value: db.approvals.filter((a) => a.biro === 'Biro Sarpras').length, sub: 'Terhubung ke Kepala & Bendahara', icon: '📑', accent: 'sky' })}
      </div>
    `;

    const tabNav = UI.tabs(
      [
        { id: 'kerusakan', label: 'Laporan Kerusakan', icon: '🛠️', count: db.sarprasKerusakan.length },
        { id: 'aset', label: 'Inventaris Aset', icon: '🏛️', count: db.sarprasAset.length },
        { id: 'pinjam', label: 'Peminjaman Barang/Ruang', icon: '📦', count: db.sarprasPinjam.length }
      ],
      activeTab,
      'SarprasModule.setTab'
    );

    let body = '';
    if (activeTab === 'kerusakan') body = renderKerusakan(db, canEdit);
    if (activeTab === 'aset') body = renderAset(db, canEdit);
    if (activeTab === 'pinjam') body = renderPinjam(db, canEdit);

    return `${stats}${tabNav}${body}`;
  }

  function renderKerusakan(db, canEdit) {
    return `
      <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h3 class="text-base font-bold text-slate-900">Laporan Kerusakan &amp; Maintenance</h3>
        ${canEdit ? `
          <div class="flex gap-2">
            <button onclick="SarprasModule.openPengadaanModal()" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer">+ Ajukan Pengadaan ke Kepala</button>
            <button onclick="SarprasModule.openKerusakanModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Lapor Kerusakan</button>
          </div>
        ` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Fasilitas & Lokasi', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.fasilitas)}</div><div class="text-xs text-slate-500">${UI.esc(r.lokasi)} • Pelapor: ${UI.esc(r.pelapor)}</div>` },
          { label: 'Tingkat', render: (r) => UI.badge(r.tingkat, r.tingkat === 'Ringan' ? 'sky' : 'rose') },
          { label: 'Est. Biaya', align: 'right', render: (r) => Store.formatRupiah(r.biayaEstimasi) },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => {
              if (!canEdit || r.status === 'Selesai') return `<span class="text-xs text-slate-400">-</span>`;
              const next = r.status === 'Menunggu Teknisi' ? 'Sedang Diperbaiki' : 'Selesai';
              return `<button onclick="SarprasModule.updateKerusakan('${r.id}', '${next}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">→ ${next}</button>`;
            }
          }
        ],
        rows: db.sarprasKerusakan
      })}
    `;
  }

  function renderAset(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Inventaris Aset &amp; Barang Pondok</h3>
        ${canEdit ? `<button onclick="SarprasModule.openAsetModal()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">+ Tambah Aset</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Kode', render: (r) => `<span class="font-mono text-xs font-bold">${UI.esc(r.kode)}</span>` },
          { label: 'Nama Barang / Aset', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.nama)}</div><div class="text-xs text-slate-500">${UI.esc(r.kategori)}</div>` },
          { label: 'Lokasi', key: 'lokasi' },
          { label: 'Jumlah', align: 'right', key: 'jumlah' },
          { label: 'Nilai Aset', align: 'right', render: (r) => Store.formatRupiah(r.nilai) },
          { label: 'Kondisi', render: (r) => UI.statusBadge(r.kondisi) }
        ],
        rows: db.sarprasAset
      })}
    `;
  }

  function renderPinjam(db, canEdit) {
    return `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-base font-bold text-slate-900">Peminjaman Sarana &amp; Ruang Pondok</h3>
        ${canEdit ? `<button onclick="SarprasModule.openPinjamModal()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">+ Catat Peminjaman</button>` : ''}
      </div>
      ${UI.table({
        columns: [
          { label: 'Tanggal', key: 'tanggal' },
          { label: 'Barang / Ruang', render: (r) => `<span class="font-bold text-slate-900">${UI.esc(r.barang)}</span>` },
          { label: 'Peminjam', key: 'peminjam' },
          { label: 'Keperluan', key: 'keperluan' },
          { label: 'Status', render: (r) => UI.statusBadge(r.status) },
          {
            label: 'Aksi',
            align: 'right',
            render: (r) => canEdit && r.status !== 'Dikembalikan'
              ? `<button onclick="SarprasModule.kembalikanPinjam('${r.id}')" class="px-2.5 py-1 rounded-lg bg-slate-700 text-white text-xs font-semibold cursor-pointer">Tandai Kembali</button>`
              : `<span class="text-xs text-slate-400">-</span>`
          }
        ],
        rows: db.sarprasPinjam
      })}
    `;
  }

  function findKamarForKerusakan(db, item) {
    if (!item || !Array.isArray(db.kamar)) return null;
    if (item.kamar) {
      const byField = db.kamar.find((k) => k.nama.toLowerCase() === String(item.kamar).toLowerCase());
      if (byField) return byField;
    }
    const haystack = `${item.fasilitas || ''} ${item.lokasi || ''}`.toLowerCase();
    return db.kamar.find((k) => haystack.includes(k.nama.toLowerCase())) || null;
  }

  function syncAllKamarFromSarpras(db) {
    if (!Array.isArray(db.kamar) || !Array.isArray(db.sarprasKerusakan)) return false;
    let changed = false;
    db.kamar.forEach((kamar) => {
      const related = db.sarprasKerusakan.filter((item) => {
        const matched = findKamarForKerusakan(db, item);
        return matched && matched.id === kamar.id;
      });
      if (related.length === 0) return;

      const hasActive = related.some((r) => r.status !== 'Selesai');
      const condLower = (kamar.kondisi || '').toLowerCase();
      if (hasActive) {
        if (!condLower.includes('perlu') && !condLower.includes('rusak')) {
          kamar.kondisi = 'Perlu Perbaikan';
          changed = true;
        }
      } else if (condLower.includes('perlu') || condLower.includes('rusak')) {
        kamar.kondisi = 'Baik';
        changed = true;
      }
    });
    return changed;
  }

  function updateKerusakan(id, nextStatus) {
    let kamarUpdated = '';
    Store.update((db) => {
      const k = db.sarprasKerusakan.find((x) => x.id === id);
      if (k) {
        k.status = nextStatus;
        const matched = findKamarForKerusakan(db, k);
        if (syncAllKamarFromSarpras(db) && matched) {
          kamarUpdated = matched.nama;
        }
      }
    });
    Store.addLog('Biro Sarpras', `Memperbarui status perbaikan menjadi "${nextStatus}"${kamarUpdated ? ` (kondisi kamar ${kamarUpdated} disinkronkan)` : ''}`);
    UI.toast(kamarUpdated ? `Status perbaikan: ${nextStatus} • Kondisi ${kamarUpdated} diperbarui` : `Status perbaikan: ${nextStatus}`, 'success');
    App.renderCurrentModule();
  }

  function kembalikanPinjam(id) {
    Store.update((db) => {
      const p = db.sarprasPinjam.find((x) => x.id === id);
      if (p) p.status = 'Dikembalikan';
    });
    UI.toast('Barang/fasilitas ditandai dikembalikan', 'success');
    App.renderCurrentModule();
  }

  function openKerusakanModal() {
    const db = Store.get();
    UI.openModal('Catat Laporan Kerusakan', `
      <form onsubmit="SarprasModule.saveGeneric(event, 'sarprasKerusakan', 'KR')" class="space-y-3.5">
        <input name="fasilitas" required placeholder="Nama Fasilitas / Barang Rusak" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-2 gap-3">
          <select name="kamar" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            <option value="">-- Bukan kamar / Fasilitas umum --</option>
            ${db.kamar.map((k) => `<option value="${UI.esc(k.nama)}">Kamar ${UI.esc(k.nama)}</option>`).join('')}
          </select>
          <input name="lokasi" required placeholder="Lokasi / Komplek" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-3 gap-3">
          <input name="pelapor" required placeholder="Nama Pelapor" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <select name="tingkat" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Ringan</option><option>Sedang</option><option>Berat</option></select>
          <input name="biayaEstimasi" type="number" required value="100000" placeholder="Estimasi Biaya" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input type="hidden" name="tanggal" value="${Store.todayISO()}" />
        <input type="hidden" name="status" value="Menunggu Teknisi" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Laporan</button>
        </div>
      </form>
    `);
  }

  function openAsetModal() {
    UI.openModal('Tambah Inventaris Aset', `
      <form onsubmit="SarprasModule.saveGeneric(event, 'sarprasAset', 'AS')" class="space-y-3.5">
        <div class="grid grid-cols-2 gap-3">
          <input name="kode" required value="INV-00${Math.floor(5 + Math.random() * 90)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="kategori" required placeholder="Kategori (Mebel, Elektronik...)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <input name="nama" required placeholder="Nama Aset / Barang" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="grid grid-cols-3 gap-3">
          <input name="lokasi" required placeholder="Lokasi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="jumlah" type="number" required value="1" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input name="nilai" type="number" required value="1000000" placeholder="Nilai (Rp)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <select name="kondisi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"><option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option></select>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Aset</button>
        </div>
      </form>
    `);
  }

  function openPinjamModal() {
    UI.openModal('Catat Peminjaman Fasilitas', `
      <form onsubmit="SarprasModule.saveGeneric(event, 'sarprasPinjam', 'PJ')" class="space-y-3.5">
        <input name="barang" required placeholder="Barang / Ruangan Dipinjam" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="peminjam" required placeholder="Nama Peminjam / Panitia" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="keperluan" required placeholder="Keperluan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="hidden" name="status" value="Dipinjam" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan</button>
        </div>
      </form>
    `);
  }

  function openPengadaanModal() {
    UI.openModal('Ajukan Pengadaan Sarpras ke Kepala Pondok', `
      <form onsubmit="SarprasModule.submitPengadaan(event)" class="space-y-3.5">
        <input name="judul" required placeholder="Judul Pengadaan (cth: Pembelian 5 Kipas Angin Asrama)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="nominal" type="number" required value="1500000" placeholder="Estimasi Anggaran (Rp)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <textarea name="keterangan" rows="3" required placeholder="Urgensi & rincian barang..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"></textarea>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold cursor-pointer">Kirim Pengajuan</button>
        </div>
      </form>
    `);
  }

  function submitPengadaan(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.update((db) => {
      db.approvals.unshift({
        id: Store.nextId('APR'),
        judul: fd.get('judul'),
        biro: 'Biro Sarpras',
        kategori: 'Pengadaan',
        nominal: Number(fd.get('nominal')),
        keterangan: fd.get('keterangan'),
        status: 'Menunggu',
        tanggal: Store.todayISO(),
        pengaju: 'Biro Sarpras',
        catatanKepala: ''
      });
    });
    Store.addLog('Biro Sarpras', `Mengajukan pengadaan "${fd.get('judul')}" ke Kepala Pondok`);
    UI.closeModal();
    UI.toast('Pengajuan dikirim ke antrean Kepala Pondok', 'success');
  }

  function saveGeneric(e, key, prefix) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    if (obj.biayaEstimasi) obj.biayaEstimasi = Number(obj.biayaEstimasi);
    if (obj.jumlah) obj.jumlah = Number(obj.jumlah);
    if (obj.nilai) obj.nilai = Number(obj.nilai);
    Store.update((db) => {
      db[key].unshift({ id: Store.nextId(prefix), ...obj });
      if (key === 'sarprasKerusakan') syncAllKamarFromSarpras(db);
    });
    Store.addLog('Biro Sarpras', `Menambah data baru di ${key}`);
    UI.closeModal();
    UI.toast('Data sarpras tersimpan', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setTab,
    syncAllKamarFromSarpras,
    updateKerusakan,
    kembalikanPinjam,
    openKerusakanModal,
    openAsetModal,
    openPinjamModal,
    openPengadaanModal,
    submitPengadaan,
    saveGeneric
  };
})();
