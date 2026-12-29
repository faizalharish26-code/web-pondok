// Reusable UI Helpers: Badges, Stat Cards, Tabs, Tables, Modals, Toasts, JSON Backup

const UI = (() => {
  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function badge(text, variant = 'slate') {
    const styles = {
      emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      amber: 'bg-amber-50 text-amber-700 border-amber-200',
      yellow: 'bg-amber-50 text-amber-700 border-amber-200',
      rose: 'bg-rose-50 text-rose-700 border-rose-200',
      red: 'bg-rose-50 text-rose-700 border-rose-200',
      sky: 'bg-sky-50 text-sky-700 border-sky-200',
      blue: 'bg-sky-50 text-sky-700 border-sky-200',
      indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      violet: 'bg-violet-50 text-violet-700 border-violet-200',
      slate: 'bg-slate-100 text-slate-700 border-slate-200'
    };
    return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[variant] || styles.slate}">${esc(text)}</span>`;
  }

  function statusBadge(status) {
    const s = (status || '').toLowerCase();
    if (['aktif', 'lunas', 'selesai', 'disetujui', 'hadir', 'diambil', 'sembuh', 'terkirim', 'baik', 'sangat baik', 'selesai hari ini', 'kontrol selesai', 'mumtaz'].includes(s)) {
      return badge(status, 'emerald');
    }
    if (['siap ambil', 'jayyid jiddan', 'jayyid', 'diarsipkan', 'bertugas', 'terjadwal', 'kembali'].includes(s)) {
      return badge(status, 'sky');
    }
    if (['menunggu', 'proses', 'cicilan', 'diproses', 'setrika', 'dicuci', 'sedang diperbaiki', 'menunggu teknisi', 'pemantauan', 'rawat jalan', 'dipinjam', 'perlu perbaikan'].includes(s) || s.includes('perlu perbaikan')) {
      return badge(status, 'amber');
    }
    if (['belum lunas', 'belum bayar', 'alfa', 'ditolak', 'sakit', 'rawat uks', 'rusak ringan', 'rusak berat', 'tinggi', 'sedang di luar', 'izin pulang'].includes(s)) {
      return badge(status, 'rose');
    }
    return badge(status || '-', 'slate');
  }

  function statCard({ label, value, sub = '', icon = '📊', accent = 'emerald' }) {
    const accentMap = {
      emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      amber: 'bg-amber-50 text-amber-700 border-amber-100',
      sky: 'bg-sky-50 text-sky-700 border-sky-100',
      rose: 'bg-rose-50 text-rose-700 border-rose-100',
      indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      violet: 'bg-violet-50 text-violet-700 border-violet-100'
    };
    return `
      <div class="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:shadow-sm transition">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">${esc(label)}</p>
            <p class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5 truncate">${esc(value)}</p>
            ${sub ? `<p class="text-xs text-slate-500 mt-1 truncate">${esc(sub)}</p>` : ''}
          </div>
          <div class="w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 ${accentMap[accent] || accentMap.emerald}">
            ${icon}
          </div>
        </div>
      </div>
    `;
  }

  function tabs(tabsList, activeId, onClickExpr) {
    return `
      <div class="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/70 mb-5 no-print">
        ${tabsList.map((t) => {
          const active = t.id === activeId;
          return `
            <button onclick="${onClickExpr}('${t.id}')"
              class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-white text-emerald-800 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }">
              ${t.icon ? `<span>${t.icon}</span>` : ''}
              <span>${esc(t.label)}</span>
              ${t.count !== undefined ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">${t.count}</span>` : ''}
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function table({ columns, rows, emptyText = 'Belum ada data tercatat.' }) {
    if (!rows || rows.length === 0) {
      return `
        <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p class="text-3xl mb-2">📂</p>
          <p class="text-sm font-semibold text-slate-600">${esc(emptyText)}</p>
        </div>
      `;
    }
    return `
      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="overflow-x-auto custom-scrollbar">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                ${columns.map((c) => `<th class="px-4 py-3 whitespace-nowrap ${c.align === 'right' ? 'text-right' : ''}">${esc(c.label)}</th>`).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-sm">
              ${rows.map((r) => `
                <tr class="hover:bg-emerald-50/35 transition-colors">
                  ${columns.map((c) => `<td class="px-4 py-3 align-middle ${c.align === 'right' ? 'text-right' : ''}">${c.render ? c.render(r) : esc(r[c.key])}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function santriOptions(selectedId = '') {
    const santri = Store.get().santri;
    if (!santri.length) {
      return '<option value="">-- Belum ada data santri (tambahkan di menu Sekretaris) --</option>';
    }
    return santri.map((s) => `<option value="${esc(s.id)}" ${s.id === selectedId ? 'selected' : ''}>${esc(s.nama)} (${esc(s.kamar)} • ${esc(s.kelas)})</option>`).join('');
  }

  function openModal(title, htmlContent) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = htmlContent;
    const root = document.getElementById('modal-root');
    root.classList.remove('hidden');
    root.classList.add('flex');
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    root.classList.add('hidden');
    root.classList.remove('flex');
    document.getElementById('modal-body').innerHTML = '';
  }

  function toast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const colors = {
      success: 'bg-emerald-800 text-white border-emerald-700',
      info: 'bg-slate-800 text-white border-slate-700',
      warning: 'bg-amber-600 text-white border-amber-500',
      error: 'bg-rose-700 text-white border-rose-600'
    };
    const icons = { success: '✓', info: 'ℹ', warning: '⚠', error: '✕' };
    const el = document.createElement('div');
    el.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium animate-fade-up ${colors[type] || colors.info}`;
    el.innerHTML = `<span class="font-bold">${icons[type] || '•'}</span><span class="flex-1">${esc(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 250);
    }, 3000);
  }

  function readOnlyBanner(moduleLabel) {
    return `
      <div class="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex flex-wrap items-center justify-between gap-2 no-print">
        <span>👁️ Mode Baca Saja: Anda melihat <strong>${esc(moduleLabel)}</strong> sebagai referensi lintas biro. Untuk mengubah data di modul ini, gunakan akun peran terkait atau Kepala Pondok.</span>
      </div>
    `;
  }

  function exportData() {
    const data = Store.get();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simpondok-backup-${Store.todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup data JSON berhasil diunduh', 'success');
  }

  function triggerImport() {
    document.getElementById('import-json-input').click();
  }

  function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        Store.replaceAll(parsed);
        App.renderCurrentModule();
        toast('Data pondok berhasil diimpor dari JSON', 'success');
      } catch (err) {
        toast(err.message || 'Gagal mengimpor JSON', 'error');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  function confirmReset() {
    openModal('Kosongkan Seluruh Data', `
      <p class="text-sm text-slate-600 mb-5">Semua data santri, keuangan, madin, dan biro akan dikosongkan kembali dari awal. Pastikan Anda sudah mengekspor backup JSON jika diperlukan. Lanjutkan?</p>
      <div class="flex justify-end gap-2">
        <button onclick="UI.closeModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">Batal</button>
        <button onclick="Store.resetAll(); UI.closeModal(); App.onAuthChanged(); UI.toast('Seluruh data telah dikosongkan', 'info')" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-sm font-semibold text-white cursor-pointer">Ya, Kosongkan Data</button>
      </div>
    `);
  }

  return {
    esc,
    badge,
    statusBadge,
    statCard,
    tabs,
    table,
    santriOptions,
    openModal,
    closeModal,
    toast,
    readOnlyBanner,
    exportData,
    triggerImport,
    importData,
    confirmReset
  };
})();
