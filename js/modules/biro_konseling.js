// Modul Biro Konseling (BK): Jadwal Sesi Konseling, Catatan Pembinaan, Pemantauan Santri

const KonselingModule = (() => {
  let filterKategori = 'Semua';

  function setFilter(val) {
    filterKategori = val;
    App.renderCurrentModule();
  }

  function render() {
    const db = Store.get();
    const canEdit = Auth.canEditModule('konseling');
    const user = Auth.getCurrentUser();
    const canViewPrivate = user && (user.id === 'kepala' || user.id === 'konseling');

    const rows = db.konselingSesi.filter((k) => filterKategori === 'Semua' || k.kategori === filterKategori);

    const stats = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        ${UI.statCard({ label: 'Total Sesi BK', value: db.konselingSesi.length, sub: 'Layanan pembinaan santri', icon: '💬', accent: 'violet' })}
        ${UI.statCard({ label: 'Dalam Pemantauan', value: db.konselingSesi.filter((k) => k.status === 'Pemantauan').length, sub: 'Perlu tindak lanjut berkala', icon: '👁️', accent: 'amber' })}
        ${UI.statCard({ label: 'Terjadwal', value: db.konselingSesi.filter((k) => k.status === 'Terjadwal').length, sub: 'Menunggu sesi tatap muka', icon: '📅', accent: 'sky' })}
        ${UI.statCard({ label: 'Selesai Dibina', value: db.konselingSesi.filter((k) => k.status === 'Selesai').length, sub: 'Perkembangan membaik', icon: '✅', accent: 'emerald' })}
      </div>
    `;

    const toolbar = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4 no-print">
        <div class="flex items-center gap-2">
          <select onchange="KonselingModule.setFilter(this.value)" class="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            ${['Semua', 'Kedisiplinan', 'Adaptasi Pondok', 'Akademik', 'Keluarga & Pribadi'].map((c) => `<option ${filterKategori === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <span class="text-xs text-slate-500 hidden sm:inline">🔒 Catatan berlabel "Terbatas" dijaga kerahasiaannya.</span>
        </div>
        ${canEdit ? `<button onclick="KonselingModule.openSesiModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer">+ Jadwalkan / Catat Sesi BK</button>` : ''}
      </div>
    `;

    const tableHtml = UI.table({
      columns: [
        { label: 'Tanggal', key: 'tanggal' },
        { label: 'Santri', render: (r) => `<div class="font-bold text-slate-900">${UI.esc(r.namaSantri)}</div><div class="text-xs text-slate-500">${UI.esc(r.kategori)} • ${UI.esc(r.privasi)}</div>` },
        {
          label: 'Ringkasan & Tindak Lanjut',
          render: (r) => {
            if (r.privasi === 'Terbatas' && !canViewPrivate) {
              return `<span class="text-xs italic text-slate-400">🔒 Catatan konseling bersifat rahasia</span>`;
            }
            return `<div class="text-sm text-slate-800">${UI.esc(r.ringkasan)}</div><div class="text-xs text-emerald-700 mt-0.5">Tindak lanjut: ${UI.esc(r.tindakLanjut)}</div>`;
          }
        },
        { label: 'Konselor', key: 'konselor' },
        { label: 'Status', render: (r) => UI.statusBadge(r.status) },
        {
          label: 'Aksi',
          align: 'right',
          render: (r) => canEdit && r.status !== 'Selesai'
            ? `<button onclick="KonselingModule.majukanStatus('${r.id}')" class="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer">${r.status === 'Terjadwal' ? 'Mulai Pantau' : 'Selesai'}</button>`
            : `<span class="text-xs text-slate-400">-</span>`
        }
      ],
      rows
    });

    return `${stats}${toolbar}${tableHtml}`;
  }

  function majukanStatus(id) {
    Store.update((db) => {
      const k = db.konselingSesi.find((x) => x.id === id);
      if (k) {
        k.status = k.status === 'Terjadwal' ? 'Pemantauan' : 'Selesai';
      }
    });
    UI.toast('Status pembinaan konseling diperbarui', 'success');
    App.renderCurrentModule();
  }

  function openSesiModal() {
    UI.openModal('Catat / Jadwalkan Sesi Konseling', `
      <form onsubmit="KonselingModule.saveSesi(event)" class="space-y-3.5">
        <select name="santriId" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${UI.santriOptions()}</select>
        <div class="grid grid-cols-2 gap-3">
          <select name="kategori" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            <option>Adaptasi Pondok</option><option>Kedisiplinan</option><option>Akademik</option><option>Keluarga & Pribadi</option>
          </select>
          <select name="privasi" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            <option>Terbatas</option><option>Umum</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <input name="tanggal" type="date" value="${Store.todayISO()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            <option>Terjadwal</option><option>Pemantauan</option><option>Selesai</option>
          </select>
        </div>
        <textarea name="ringkasan" rows="3" required placeholder="Ringkasan hasil konseling / keluhan santri..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"></textarea>
        <input name="tindakLanjut" required placeholder="Rencana tindak lanjut pembinaan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="konselor" required value="${UI.esc(Auth.getCurrentUser()?.name || '')}" placeholder="Nama konselor" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <div class="flex justify-end gap-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold cursor-pointer">Simpan Sesi</button>
        </div>
      </form>
    `);
  }

  function saveSesi(e) {
    e.preventDefault();
    const obj = Object.fromEntries(new FormData(e.target).entries());
    const s = Store.get().santri.find((x) => x.id === obj.santriId);
    obj.namaSantri = s ? s.nama : '-';
    Store.update((db) => db.konselingSesi.unshift({ id: Store.nextId('BK'), ...obj }));
    Store.addLog('Biro Konseling', `Menambahkan sesi konseling untuk ${obj.namaSantri}`);
    UI.closeModal();
    UI.toast('Sesi konseling tersimpan', 'success');
    App.renderCurrentModule();
  }

  return {
    render,
    setFilter,
    majukanStatus,
    openSesiModal,
    saveSesi
  };
})();
