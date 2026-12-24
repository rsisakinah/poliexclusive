// pages-c.js — laporan & grafik (Excel/PDF), dokter & kuota
'use strict';
async function refreshBoot() { const j = await api('bootstrap'); if (j.success) { App.boot = j.data; LS.set('boot:' + App.user.username, j.data); } return j.success; }

page('/laporan', { title: 'Laporan & Grafik', async render(el, p, q, ctx) { return laporanGabung(el, ctx, {}); } });

// Halaman publik hanya-baca untuk atasan (tautan rahasia; hanya angka agregat)
page('/lap/:kode', { pub: true, title: 'Laporan & Grafik', async render(el, p) {
  document.title = 'Laporan & Grafik · ' + CFG.NAMA; el.innerHTML = '<div style="max-width:1100px;margin:0 auto;padding:16px">' + skel(5, 24) + '</div>';
  const j = await api('laporan.publik', { kode: p.kode, tahun: todayStr().slice(0, 4) });
  if (!j.success) { el.innerHTML = '<div class="ver"><div class="card pad center"><div style="color:var(--err)">' + ic('ban', 48) + '</div><h2 style="margin-top:8px">Tautan tidak berlaku</h2><p class="muted">' + esc(j.message || 'Tautan laporan tidak ditemukan atau sudah dicabut.') + '</p></div></div>'; return; }
  const dokter = (j.data.dokter || []).map(d => ({ ID_Dokter: d.id, Nama_Dokter: d.nama }));
  if (!App.boot) App.boot = { config: { nama: j.data.institusi || CFG.NAMA, alamat: '', telp: '' }, dokter: dokter, referensi: {} };
  if (!App.user) App.user = { nama: 'Pimpinan (tautan laporan)', peran: 'PUBLIK' };
  el.innerHTML = '<div id="lapw" style="max-width:1100px;margin:0 auto;padding:16px"><div class="tabs" id="lpt"><button data-t="lap" class="on">Laporan &amp; Grafik</button><button data-t="dat">Data Pendaftaran</button></div><div id="lt1"></div><div id="lt2" style="display:none"></div></div>';
  const P = { kode: p.kode, dokter: dokter, jenis: j.data.jenis || [], nama: j.data.institusi }; let dataSiap = false;
  $('#lpt').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; $$('#lpt button').forEach(x => x.classList.toggle('on', x === b)); $('#lt1').style.display = b.dataset.t === 'lap' ? '' : 'none'; $('#lt2').style.display = b.dataset.t === 'dat' ? '' : 'none'; if (b.dataset.t === 'dat' && !dataSiap) { dataSiap = true; dataPublikView($('#lt2'), P); } };
  return laporanGabung($('#lt1'), { alive: () => true }, P);
} });

// Data pendaftaran hanya-baca untuk atasan (tanpa HP/NIK/alamat; baris tidak dapat dibuka)
function dataPublikView(el, P) {
  const S = { dari: todayStr(), sampai: todayStr(), dokter: '', jenis: '', sasa: '', status: '', cari: '', urut: 'asc', hal: 1, per: 50, rows: [], total: 0, ringkas: {} };
  const STATUS = ['Terdaftar', 'WA Booking', 'Batal'], cls = s => s === 'WA Booking' ? 'WA' : s;
  const stat = x => x.status === 'Batal' ? badge('Batal') : x.waBooking ? '<span class="bd2 s-WA">' + ic('wa', 12) + ' WA terkirim</span>' : badge('Terdaftar');
  const filt = () => { const d = { kode: P.kode, urut: S.urut }; if (S.dari) d.dari = S.dari; if (S.sampai) d.sampai = S.sampai; if (S.dokter) d.dokterId = S.dokter; if (S.jenis) d.jenis = S.jenis; if (S.sasa) d.sasa = S.sasa; if (S.status) d.status = [S.status]; if (S.cari) d.cari = S.cari; return d; };
  const rentang = () => (S.dari && S.sampai && S.dari === S.sampai) ? tglIndo(S.dari) : (S.dari || S.sampai) ? (S.dari ? tglIndo(S.dari) : '…') + ' s.d. ' + (S.sampai ? tglIndo(S.sampai) : '…') : 'Semua periode';
  const berkas = () => 'Pendaftaran_' + (S.dari || 'awal') + (S.sampai && S.sampai !== S.dari ? '_sd_' + S.sampai : '');
  const draw = () => {
    const r = S.ringkas || {};
    el.innerHTML = '<div class="ph"><div><h1>Data Pendaftaran</h1><div class="sub">Hanya tampil. ' + esc(rentang()) + '</div></div><div class="act"><button class="btn" id="pd-x">' + ic('download', 16) + ' Excel</button><button class="btn" id="pd-p">' + ic('file', 16) + ' PDF</button></div></div>' +
      '<div class="card pad" style="margin-bottom:14px;padding:14px 16px"><div class="fg" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="f"><label>Dari tanggal</label><input class="in" type="date" id="pd-dari" value="' + esc(S.dari) + '"></div><div class="f"><label>Sampai tanggal</label><input class="in" type="date" id="pd-sampai" value="' + esc(S.sampai) + '"></div><div class="f"><label>Dokter</label><select class="in" id="pd-dokter">' + opt(P.dokter.map(d => ({ v: d.ID_Dokter, l: d.Nama_Dokter })), S.dokter, 'Semua dokter') + '</select></div><div class="f"><label>Penjamin</label><select class="in" id="pd-jenis">' + opt(P.jenis, S.jenis, 'Semua') + '</select></div><div class="f"><label>Sasa / Lama</label><select class="in" id="pd-sasa">' + opt([{ v: 'Sasa', l: 'Sasa (baru)' }, { v: 'Lama', l: 'Lama' }, { v: 'kosong', l: 'Belum diisi' }], S.sasa, 'Semua') + '</select></div><div class="f"><label>Status</label><select class="in" id="pd-status">' + opt(STATUS, S.status, 'Semua') + '</select></div><div class="f"><label>Cari</label><input class="in" id="pd-cari" value="' + esc(S.cari) + '" placeholder="Nama / RM"></div></div></div>' +
      '<div class="row wrap" style="margin-bottom:12px">' + STATUS.map(s => '<span class="bd2 s-' + cls(s) + '">' + s + ' ' + (r[s] || 0) + '</span>').join('') + '<span class="grow"></span><button class="btn sm ghost" id="pd-h">Hari ini</button><button class="btn sm ghost" id="pd-b">Bulan ini</button><b>' + S.total + ' data</b></div>' +
      '<div class="card">' + (S.rows.length ? '<div class="tw"><table class="t stack"><thead><tr><th class="num">No</th><th><button type="button" class="btn ghost sm" id="pd-u" style="padding:0;min-height:0;font:inherit;text-transform:inherit;letter-spacing:inherit">Tanggal ' + (S.urut === 'asc' ? '▲' : '▼') + '</button></th><th>Jam</th><th>Pasien</th><th>No RM</th><th>Sasa/Lama</th><th>Penjamin</th><th>Dokter</th><th>Status</th></tr></thead><tbody>' + S.rows.map(x => '<tr><td data-l="No" class="num">' + esc(x.no) + '</td><td data-l="Tanggal" class="nowrap">' + esc(tglIndo(x.tgl, true)) + '</td><td data-l="Jam">' + esc(jamTxt(x)) + '</td><td data-l="Pasien"><div class="nm">' + esc(x.nama) + '</div></td><td data-l="No RM">' + esc(x.rm) + '</td><td data-l="Sasa/Lama">' + (x.sasa === 'Sasa' ? '<span class="chip gold">Sasa</span>' : '<span class="chip">Lama</span>') + '</td><td data-l="Penjamin">' + esc(x.jenis) + '</td><td data-l="Dokter">' + esc(x.dokter) + '</td><td data-l="Status">' + stat(x) + '</td></tr>').join('') + '</tbody></table></div>' + pager(S.total, S.hal, S.per) : '<div class="empty">' + ic('list', 36) + '<p>Tidak ada data pada filter ini.</p></div>') + '</div>';
  };
  const muat = async silent => { if (!silent) el.innerHTML = skel(6, 22); const d = Object.assign(filt(), { halaman: S.hal, per: S.per });
    await swr('pdp:' + JSON.stringify(d), 'laporan.daftar', d, x => { S.rows = x.rows; S.total = x.total; S.ringkas = x.ringkas; draw(); }, { onError: j => { el.innerHTML = '<div class="card pad"><div class="empty"><p><b>Tidak dapat memuat data</b></p><p>' + esc(j.message || '') + '</p></div></div>'; } }); };
  const semua = async () => { const j = await api('laporan.daftarExport', filt()); if (!j.success) { toast(j.message, 'err'); return null; } return j.data.rows; };
  el.addEventListener('change', e => { const m = { 'pd-dari': 'dari', 'pd-sampai': 'sampai', 'pd-dokter': 'dokter', 'pd-jenis': 'jenis', 'pd-sasa': 'sasa', 'pd-status': 'status' }[e.target.id]; if (!m) return; S[m] = e.target.value; if (S.dari && S.sampai && S.dari > S.sampai) { if (m === 'dari') S.sampai = S.dari; else S.dari = S.sampai; } S.hal = 1; muat(); });
  el.addEventListener('input', debounce(e => { if (e.target.id !== 'pd-cari') return; S.cari = e.target.value; S.hal = 1; muat(true).then(() => { const f = $('#pd-cari'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }); }, 300));
  el.addEventListener('click', async e => {
    const pg = e.target.closest('[data-pg]'); if (pg && !pg.disabled) { S.hal = +pg.dataset.pg; muat(); window.scrollTo({ top: 0 }); return; }
    if (e.target.closest('#pd-u')) { S.urut = S.urut === 'asc' ? 'desc' : 'asc'; S.hal = 1; return muat(); }
    if (e.target.closest('#pd-h')) { S.dari = S.sampai = todayStr(); S.hal = 1; return muat(); }
    if (e.target.closest('#pd-b')) { const t = todayStr(); S.dari = t.slice(0, 8) + '01'; S.sampai = t; S.hal = 1; return muat(); }
    const bx = e.target.closest('#pd-x'), bp = e.target.closest('#pd-p'); if (!bx && !bp) return;
    const b = bx || bp; btnBusy(b, true); const rows = await semua(); btnBusy(b, false); if (!rows) return;
    const judul = 'Data Pendaftaran — ' + rentang();
    if (bx) { unduh(berkas() + '.xlsx', Xlsx.build([{ name: 'Pendaftaran', title: judul, subtitle: (App.boot.config.nama || '') + ' · diunduh ' + tglIndo(todayStr()) + ' · ' + rows.length + ' data', cols: [{ h: 'No', w: 6, type: 'num' }, { h: 'Tanggal', w: 13 }, { h: 'Jam', w: 8 }, { h: 'Nama Pasien', w: 28 }, { h: 'No RM', w: 16 }, { h: 'Sasa/Lama', w: 11 }, { h: 'Jenis Pasien', w: 20 }, { h: 'Nama Dokter', w: 28 }, { h: 'Status', w: 14 }], rows: rows.map((r, i) => [i + 1, r.tgl, r.jam || '', r.nama, r.rm || '', r.sasa, r.jenis, r.dokter, r.status]) }])); toast(rows.length + ' data diekspor ke Excel.', 'ok'); }
    else eksporPdf(rows, judul, berkas(), (S.dokter ? 'Dokter: ' + ((P.dokter.find(d => d.ID_Dokter === S.dokter) || {}).Nama_Dokter || '') + ' · ' : '') + rows.length + ' data');
  });
  muat();
}

async function laporanView(el, ctx, P) {
  const thn = +todayStr().slice(0, 4), S = { tahun: String(thn), bulan: 0, dari: '', sampai: '', dok: '', D: null };
  const dokOpt = (P.dokter || (App.boot && App.boot.dokter) || []).map(d => '<option value="' + esc(d.ID_Dokter) + '">' + esc(d.Nama_Dokter) + '</option>').join('');
  el.innerHTML = '<div class="ph"><div><h1>Laporan & Grafik</h1><div class="sub">Jumlah pasien per bulan, per dokter, dan per penjamin.</div></div><div class="act"><button class="btn" id="lx">' + ic('download', 16) + ' Excel</button><button class="btn" id="lp">' + ic('file', 16) + ' PDF</button></div></div>' +
    '<div class="card pad row wrap" style="margin-bottom:16px;padding:12px 16px"><div class="f" style="min-width:120px"><label>Tahun</label><select class="in" id="lt">' + opt([thn, thn - 1, thn - 2, thn - 3].map(String), S.tahun) + '</select></div><div class="f" style="min-width:190px"><label>Periode dokter & penjamin</label><select class="in" id="lb">' + opt([{ v: 0, l: 'Seluruh tahun' }].concat(BULAN.map((b, i) => ({ v: i + 1, l: b }))), 0) + '</select></div><div class="f" style="min-width:150px"><label>Dari tanggal</label><input class="in" type="date" id="ld"></div><div class="f" style="min-width:150px"><label>Sampai tanggal</label><input class="in" type="date" id="ls"></div><div class="f" style="min-width:200px"><label>Dokter</label><select class="in" id="lk"><option value="">Semua dokter</option>' + dokOpt + '</select></div><button class="btn ghost" id="lrs" style="align-self:flex-end">Reset</button></div><div id="lr">' + skel(6, 24) + '</div>';
  const spekBulan = D => ({ title: 'Pasien per bulan', labels: D.perBulan.map(b => b.nama.slice(0, 3)), stacked: true, series: [{ name: 'Sasa (pasien baru)', color: '#C5A059', values: D.perBulan.map(b => b.sasa) }, { name: 'Lama', color: '#0B192C', values: D.perBulan.map(b => b.lama) }, { name: 'Belum diisi', color: '#9AA5B1', values: D.perBulan.map(b => b.total - b.sasa - b.lama) }] });
  const render = () => { const D = S.D; if (!D) return; const r = D.ringkas;
    const dokItems = D.perDokter.map((d, i) => ({ label: d.dokter, value: d.total, color: PALET[i % PALET.length] })), jenItems = D.perJenis.map((d, i) => ({ label: d.jenis, value: d.total, color: PALET[i % PALET.length] }));
    $('#lr').innerHTML = '<div class="grid g4"><div class="card kpi"><div class="l">Total kunjungan</div><div class="v">' + r.total + '</div><div class="s">' + esc(D.periodeLabel) + '</div></div><div class="card kpi"><div class="l">Pasien baru (Sasa)</div><div class="v">' + r.sasa + '</div><div class="s">' + (r.total ? Math.round(r.sasa / r.total * 100) : 0) + '% dari total</div></div><div class="card kpi info"><div class="l">Pasien lama</div><div class="v">' + (r.lama !== undefined ? r.lama : r.total - r.sasa) + '</div><div class="s">' + (r.belum ? r.belum + ' belum diisi (diisi saat pasien datang)' : 'tidak mendapat kartu SASA') + '</div></div><div class="card kpi err"><div class="l">Dibatalkan</div><div class="v">' + r.batal + '</div><div class="s">tidak dihitung pada total</div></div></div>' +
      '<div class="card mt"><div class="hd"><h3>Jumlah pasien per bulan — ' + esc(D.tahun) + '</h3><span class="chip">' + r.totalTahun + ' kunjungan setahun</span></div><div class="bd">' + Charts.bars(spekBulan(D)) + '<div style="margin-top:8px">' + Charts.legend([{ name: 'Sasa (pasien baru)', color: '#C5A059' }, { name: 'Lama', color: '#0B192C' }]) + '</div></div></div>' +
      '<div class="grid g12 mt"><div class="card"><div class="hd"><h3>Pasien per dokter</h3><span class="chip">' + esc(D.periodeLabel) + '</span></div><div class="bd">' + (dokItems.length ? Charts.hbars({ title: 'Pasien per dokter', items: dokItems }) : '<div class="empty">Belum ada data.</div>') + '</div>' + (D.perDokter.length ? '<div class="tw"><table class="t"><thead><tr><th>Dokter</th><th class="num">Sasa</th><th class="num">Lama</th><th class="num">Total</th></tr></thead><tbody>' + D.perDokter.map(d => '<tr><td>' + esc(d.dokter) + '</td><td class="num">' + d.sasa + '</td><td class="num">' + d.lama + '</td><td class="num b">' + d.total + '</td></tr>').join('') + '</tbody></table></div>' : '') + '</div>' +
      '<div class="card"><div class="hd"><h3>Per penjamin</h3></div><div class="bd">' + Charts.donut({ title: 'Per penjamin', items: jenItems, unit: 'kunjungan' }) + '<div style="margin-top:14px" class="col">' + jenItems.map(x => '<div class="row" style="justify-content:space-between"><span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + x.color + ';margin-right:8px"></i>' + esc(x.label) + '</span><b>' + x.value + ' <span class="muted" style="font-weight:500">(' + (r.total ? Math.round(x.value / r.total * 100) : 0) + '%)</span></b></div>').join('') + '</div></div></div></div>'; };
  const load = async () => { $('#lr').innerHTML = skel(5, 24); const d = { tahun: S.tahun, bulan: S.bulan, dari: S.dari, sampai: S.sampai, dokterId: S.dok }; if (P.kode) d.kode = P.kode; await swr('lap:' + (P.kode ? 'p:' : '') + [S.tahun, S.bulan, S.dari, S.sampai, S.dok].join(':'), P.kode ? 'laporan.publik' : 'laporan', d, x => { if (ctx.alive()) { S.D = x; render(); } }, { guard: ctx.alive, onError: P.kode ? (j => { $('#lr').innerHTML = '<div class="card pad"><div class="empty"><p><b>Tidak dapat memuat laporan</b></p><p>' + esc(j.message || '') + '</p></div></div>'; }) : null }); };
  $('#lt').onchange = e => { S.tahun = e.target.value; load(); }; $('#lb').onchange = e => { S.bulan = +e.target.value; load(); };
  const rentang = () => { S.dari = $('#ld').value; S.sampai = $('#ls').value; if (S.dari && S.sampai && S.dari > S.sampai) { toast('Tanggal "dari" tidak boleh setelah "sampai".', 'err'); return; } $('#lb').disabled = !!(S.dari || S.sampai); load(); };
  $('#ld').onchange = rentang; $('#ls').onchange = rentang; $('#lk').onchange = e => { S.dok = e.target.value; load(); };
  $('#lrs').onclick = () => { S.dari = S.sampai = S.dok = ''; S.bulan = 0; $('#ld').value = $('#ls').value = ''; $('#lk').value = ''; $('#lb').value = 0; $('#lb').disabled = false; load(); };
  $('#lx').onclick = () => { const D = S.D; if (!D) return; const ttl = 'Laporan Kunjungan — ' + D.periodeLabel, sub = App.boot.config.nama + ' · diunduh ' + tglIndo(todayStr());
    unduh('Laporan_' + D.tahun + (D.bulan ? '_' + pad2(D.bulan) : '') + '.xlsx', Xlsx.build([
      { name: 'Per Bulan', title: 'Jumlah Pasien per Bulan — ' + D.tahun, subtitle: sub, cols: [{ h: 'Bulan', w: 18 }, { h: 'Sasa (baru)', w: 14, type: 'num' }, { h: 'Lama', w: 12, type: 'num' }, { h: 'Total', w: 12, type: 'num', bold: true }], rows: D.perBulan.map(b => [b.nama, b.sasa, b.lama, b.total]).concat([['TOTAL', D.perBulan.reduce((a, b) => a + b.sasa, 0), D.perBulan.reduce((a, b) => a + b.lama, 0), D.ringkas.totalTahun]]) },
      { name: 'Per Dokter', title: 'Pasien per Dokter — ' + D.periodeLabel, subtitle: sub, cols: [{ h: 'Dokter', w: 36 }, { h: 'Sasa (baru)', w: 14, type: 'num' }, { h: 'Lama', w: 12, type: 'num' }, { h: 'Total', w: 12, type: 'num', bold: true }], rows: D.perDokter.map(d => [d.dokter, d.sasa, d.lama, d.total]) },
      { name: 'Per Penjamin', title: 'Pasien per Penjamin — ' + D.periodeLabel, subtitle: sub, cols: [{ h: 'Jenis Pasien / Penjamin', w: 34 }, { h: 'Jumlah', w: 12, type: 'num', bold: true }, { h: 'Persentase', w: 13 }], rows: D.perJenis.map(j => [j.jenis, j.total, (D.ringkas.total ? Math.round(j.total / D.ringkas.total * 1000) / 10 : 0) + '%']) }])); toast('Laporan Excel diunduh.', 'ok'); };
  $('#lp').onclick = () => { const D = S.D; if (!D) return; const doc = new Pdf.Doc({ orientation: 'p', margin: 40 }), r = D.ringkas;
    kopPdf(doc, 'Laporan Kunjungan Pasien', D.periodeLabel + ' · tahun grafik ' + D.tahun);
    doc.kpis([{ l: 'Total kunjungan', v: r.total }, { l: 'Pasien baru (Sasa)', v: r.sasa }, { l: 'Pasien lama', v: r.total - r.sasa }, { l: 'Dibatalkan', v: r.batal }]);
    doc.h2('Jumlah pasien per bulan — ' + D.tahun); doc.bars(spekBulan(D), 180);
    doc.table([{ h: 'Bulan', w: 2 }, { h: 'Sasa', w: 1, a: 'r' }, { h: 'Lama', w: 1, a: 'r' }, { h: 'Total', w: 1, a: 'r', bold: true }], D.perBulan.map(b => [b.nama, b.sasa, b.lama, b.total]).concat([['TOTAL', D.perBulan.reduce((a, b) => a + b.sasa, 0), D.perBulan.reduce((a, b) => a + b.lama, 0), r.totalTahun]]), { boldLast: true });
    doc.h2('Pasien per dokter — ' + D.periodeLabel); doc.hbars(D.perDokter.map((d, i) => ({ label: d.dokter, value: d.total, color: PALET[i % PALET.length] })));
    doc.table([{ h: 'Dokter', w: 4 }, { h: 'Sasa', w: 1, a: 'r' }, { h: 'Lama', w: 1, a: 'r' }, { h: 'Total', w: 1, a: 'r', bold: true }], D.perDokter.map(d => [d.dokter, d.sasa, d.lama, d.total]));
    doc.h2('Pasien per penjamin — ' + D.periodeLabel); doc.need(130); const y0 = doc.y, items = D.perJenis.map((d, i) => ({ label: d.jenis, value: d.total, color: PALET[i % PALET.length] }));
    doc.donut({ items, unit: 'kunjungan' }, doc.m + 70, y0 + 62, 56, 34); items.forEach((x, i) => { doc.rect(doc.m + 160, y0 + 14 + i * 18, 9, 9, { fill: x.color }); doc.text(x.label + ' — ' + x.value + ' (' + (r.total ? Math.round(x.value / r.total * 100) : 0) + '%)', doc.m + 176, y0 + 13 + i * 18, { size: 9 }); }); doc.y = y0 + Math.max(130, items.length * 18 + 30);
    unduh('Laporan_' + D.tahun + (D.bulan ? '_' + pad2(D.bulan) : '') + '.pdf', doc.blob()); toast('Laporan PDF diunduh.', 'ok'); };
  if (isAdmin() && !P.kode) {
    const b = document.createElement('button'); b.className = 'btn'; b.innerHTML = ic('wa', 16) + ' Tautan untuk atasan'; $('.ph .act').prepend(b);
    b.onclick = async () => {
      const link = k => String((App.boot.config && App.boot.config.appUrl) || APP_URL_BAWAAN).replace(/\/+$/, '') + '/#/lap/' + k;
      const m = modal({ title: 'Tautan laporan untuk atasan', body: '<div id="tl" class="col"><div class="muted">Memuat…</div></div>', foot: false });
      const gambar = d => { $('#tl', m.el).innerHTML = d.aktif
        ? '<div class="hint">Siapa pun yang memegang tautan ini dapat melihat laporan (hanya angka, tanpa data pasien) tanpa login. Cabut bila tautan tersebar.</div><input class="in" id="tl-u" readonly value="' + esc(link(d.kode)) + '"><div class="row wrap"><button class="btn pri" id="tl-s">' + ic('copy', 16) + ' Salin tautan</button><button class="btn" id="tl-w">' + ic('wa', 16) + ' Kirim lewat WhatsApp</button><button class="btn" id="tl-g">Ganti kode</button><button class="btn dng" id="tl-c">Cabut</button></div>'
        : '<div class="hint">Belum ada tautan aktif. Buat tautan rahasia agar atasan dapat melihat laporan tanpa login.</div><button class="btn pri" id="tl-b">Buat tautan</button>'; };
      const kirim = async aksi => { const j = await tulis('laporan.tautan', { aksi }); if (j) gambar(j.data); };
      m.el.addEventListener('click', async e => { const t = e.target.closest('button'); if (!t) return; const u = $('#tl-u', m.el);
        if (t.id === 'tl-s') copyText(u.value); else if (t.id === 'tl-w') window.open('https://wa.me/?text=' + encodeURIComponent('Laporan kunjungan Poli Exclusive RSI Sakinah:\n' + u.value), '_blank');
        else if (t.id === 'tl-b') kirim('buat');
        else if (t.id === 'tl-g') { if (await konfirmasi('Ganti kode?', 'Tautan lama langsung tidak berlaku. Atasan perlu menerima tautan baru.', { ok: 'Ganti kode' })) kirim('buat'); }
        else if (t.id === 'tl-c') { if (await konfirmasi('Cabut tautan?', 'Tautan tidak dapat dibuka lagi sampai Anda membuat yang baru.', { ok: 'Cabut', bahaya: true })) kirim('cabut'); } });
      const j = await tulis('laporan.tautan', { aksi: 'lihat' }, { silent: true }); if (j) gambar(j.data); else $('#tl', m.el).innerHTML = '<div class="muted">Gagal memuat status tautan.</div>';
    };
  }
  load();
}

// ---------- DOKTER & KUOTA (Admin) ----------
const HARI_PRAKTIK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
page('/jadwal', { title: 'Dokter', admin: true, async render(el, p, q, ctx) {
  el.innerHTML = '<div class="ph"><div><h1>Dokter</h1><div class="sub">Daftar dokter yang dapat dipilih saat pendaftaran. Jam kunjungan ditentukan bebas oleh pasien.</div></div><div class="act"><button class="btn" id="di">' + ic('download', 16) + ' Impor dari Google Form</button><button class="btn pri" id="da">' + ic('plus', 16) + ' Tambah dokter</button></div></div><div id="dl">' + skel(4, 40) + '</div>';
  let D = null;
  const render = () => {
    $('#dl').innerHTML = D.dokter.length ? '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(380px,1fr))">' + D.dokter.map(d => {
      return '<div class="card"><div class="hd"><div class="grow"><h3>' + esc(d.Nama_Dokter) + '</h3><div class="sm muted">' + esc(d.Spesialis || '—') + (d.Ruang ? ' · ' + esc(d.Ruang) : '') + '</div></div>' + (d.Aktif === 'TIDAK' ? '<span class="chip err">Nonaktif</span>' : '<span class="chip ok">Aktif</span>') + '<button class="btn sm ico" data-ed="' + esc(d.ID_Dokter) + '" aria-label="Ubah">' + ic('edit', 15) + '</button></div><div class="bd"><div class="sm muted">' + d.jumlahPendaftaran + ' pendaftaran tercatat.</div></div></div>'; }).join('') + '</div>' : '<div class="card pad"><div class="empty">' + ic('stetho', 38) + '<p><b>Belum ada dokter</b></p><p>Tambahkan dokter dan jadwal praktiknya agar pendaftaran dapat dibuat.</p><button class="btn pri" id="da2">' + ic('plus', 16) + ' Tambah dokter</button></div></div>'; };
  const load = async () => { const j = await api('dokter.list'); if (j.success && ctx.alive()) { D = j.data; render(); } else if (!j.success) renderError(j.message); };
  function form(d) {
    const m = modal({ title: d ? 'Ubah dokter' : 'Tambah dokter', size: 'lg', body: '<div class="fg"><div class="f full"><label>Nama dokter (beserta gelar) <i>*</i></label><input class="in" id="d-n" value="' + esc(d ? d.Nama_Dokter : '') + '"></div><div class="f"><label>Spesialis</label><input class="in" id="d-s" value="' + esc(d ? d.Spesialis : '') + '"></div><div class="f"><label>Ruang / suite</label><input class="in" id="d-r" value="' + esc(d ? d.Ruang : '') + '"></div><div class="f full"><label class="row" style="cursor:pointer"><span class="sw"><input type="checkbox" id="d-a"' + (!d || d.Aktif !== 'TIDAK' ? ' checked' : '') + '><i></i></span> Dokter aktif (tampil di pendaftaran)</label></div></div></div>',
      buttons: (d ? [{ t: 'Hapus', c: 'dng', fn: async () => { if (!await konfirmasi('Hapus dokter?', 'Dokter <b>' + esc(d.Nama_Dokter) + '</b> hanya dapat dihapus bila belum memiliki pendaftaran. Bila sudah, nonaktifkan saja.', { bahaya: true, ok: 'Hapus' })) return false; const r = await tulis('dokter.delete', { id: d.ID_Dokter }); if (!r) return false; await refreshBoot(); load(); return true; } }] : []).concat([{ t: 'Batal', v: null }, { t: 'Simpan', c: 'pri', fn: async el => {
        const nama = $('#d-n', el).value.trim(); if (nama.length < 3) { fieldErr($('#d-n', el), 'Nama dokter wajib diisi.'); return false; }
        const r = await tulis('dokter.save', { dokter: { id: d && d.ID_Dokter, nama, spesialis: $('#d-s', el).value.trim(), ruang: $('#d-r', el).value.trim(), aktif: $('#d-a', el).checked } }); if (!r) return false; invalidateCache(); await refreshBoot(); load(); return true; } }]) });
  }
  el.addEventListener('click', async e => {
    const im = e.target.closest('#di'); if (im) {
      if (!await konfirmasi('Impor daftar dokter?', 'Menambahkan 36 dokter dari Google Form pendaftaran. Dokter yang sudah ada (nama sama) dilewati, jadi aman dijalankan ulang.', { ok: 'Impor' })) return;
      btnBusy(im, true); const r = await tulis('dokter.imporForm', {}); btnBusy(im, false);
      if (r) { toast(r.data.tambah + ' dokter ditambahkan, ' + r.data.dilewati + ' sudah ada.', 'ok'); await refreshBoot(); load(); } return;
    }
  });
  el.addEventListener('click', e => { if (e.target.closest('#da,#da2')) return form(null); const b = e.target.closest('[data-ed]'); if (b) form(D.dokter.find(x => x.ID_Dokter === b.dataset.ed)); });
  load();
} });


// ---------- DATA GANDA: gabungkan pasien yang tercatat dobel ----------
page('/ganda', { title: 'Data Ganda', admin: true, async render(el, p, q, ctx) {
  const S = { kel: [], utama: {} };
  el.innerHTML = '<div class="ph"><div><h1>Data Ganda</h1><div class="sub">Pasien yang diduga tercatat lebih dari sekali. Penggabungan tidak pernah otomatis: pilih pasien utama, lalu gabungkan.</div></div><div class="act"><button class="btn" id="gr">' + ic('edit', 16) + ' Seragamkan nomor RM</button><button class="btn" id="gm">' + ic('refresh', 16) + ' Muat ulang</button></div></div><div id="gb">' + skel(4, 80) + '</div>';
  const F = [['No_RM', 'rm', 'No. RM'], ['NIK', 'nik', 'NIK'], ['Tgl_Lahir', 'tglLahir', 'Tgl lahir'], ['Jenis_Kelamin', 'jk', 'JK'], ['Alamat', 'alamat', 'Alamat'], ['No_HP', 'hp', 'No. WhatsApp'], ['Email', 'email', 'Email']];
  const muat = async () => {
    const j = await api('pasien.kandidat', {}); if (!ctx.alive()) return; if (!j.success) return renderError(j.message);
    S.kel = j.data.kelompok; render(j.data.total);
  };
  const render = total => {
    if (!S.kel.length) { $('#gb').innerHTML = '<div class="card pad"><div class="empty">' + ic('checkc', 38) + '<p><b>Tidak ada data ganda yang terdeteksi.</b></p></div></div>'; return; }
    $('#gb').innerHTML = '<div class="sm muted" style="margin-bottom:10px">' + total + ' kelompok ditemukan' + (total > S.kel.length ? ' (menampilkan ' + S.kel.length + ' pertama)' : '') + '. Kelompok bertanda <b>Nama sama</b> hanya mirip nama: periksa dulu sebelum menggabungkan.</div>' +
      S.kel.map((k, i) => { if (!S.utama[i] || !k.pasien.some(x => x.id === S.utama[i])) S.utama[i] = k.pasien.slice().sort((a, b) => b.kunjungan - a.kunjungan)[0].id;
        return '<div class="card" style="margin-bottom:14px"><div class="hd"><h3>' + esc(k.pasien[0].nama) + '</h3><span class="chip ' + (k.jenis === 'kuat' ? 'gold' : '') + '">' + esc(k.alasan.join(' · ')) + '</span><button class="btn sm" data-bk="' + i + '">Bukan ganda</button></div><div class="tw"><table class="t stack"><thead><tr><th>Utama</th><th>Nama</th><th>No. RM</th><th>NIK</th><th>WhatsApp</th><th>Kunjungan</th><th></th></tr></thead><tbody>' +
          k.pasien.map(x => '<tr><td data-l="Utama"><input type="radio" name="u' + i + '" data-u="' + i + '" value="' + esc(x.id) + '"' + (S.utama[i] === x.id ? ' checked' : '') + '></td><td data-l="Nama"><div class="nm">' + esc(x.nama) + '</div><div class="sub">' + esc(x.alamat || '') + '</div></td><td data-l="No. RM">' + esc(x.rm || '-') + '</td><td data-l="NIK">' + esc(x.nik || '-') + '</td><td data-l="WhatsApp">' + esc(x.hp || '-') + '</td><td data-l="Kunjungan">' + x.kunjungan + '</td><td class="nolbl right">' + (S.utama[i] === x.id ? '<span class="chip">Utama</span>' : '<button class="btn sm" data-g="' + i + '" data-id="' + esc(x.id) + '">Gabungkan ke utama</button>') + '</td></tr>').join('') + '</tbody></table></div></div>'; }).join('');
  };
  const dlg = (k, u, g) => {
    const dl = F.map(f => { const a = u[f[1]] || '', b = g[f[1]] || ''; const konflik = a && b && a !== b;
      return '<tr><td>' + f[2] + '</td><td>' + esc(a || '-') + '</td><td>' + esc(b || '-') + '</td><td>' + (konflik ? '<select class="in" data-p="' + f[0] + '"><option value="utama">Pakai utama</option><option value="ganda">Pakai yang digabung</option></select>' : (!a && b ? '<span class="muted">terisi dari yang digabung</span>' : '')) + '</td></tr>'; }).join('');
    const nikBeda = u.nik && g.nik && u.nik !== g.nik;
    modal({ title: 'Gabungkan pasien', size: 'lg', body: '<div class="col"><div class="sm">Pasien <b>' + esc(g.nama) + '</b> (' + g.kunjungan + ' kunjungan) digabung ke <b>' + esc(u.nama) + '</b> (' + u.kunjungan + ' kunjungan). Seluruh riwayat pendaftaran dipindahkan ke pasien utama. Data pasien yang digabung disembunyikan, tidak dihapus.</div><div class="tw"><table class="t"><thead><tr><th>Data</th><th>Utama</th><th>Digabung</th><th></th></tr></thead><tbody>' + dl + '</tbody></table></div>' +
      (nikBeda ? '<label class="row" style="gap:8px;color:var(--bahaya,#b3261e)"><input type="checkbox" id="gp"> <b>NIK keduanya berbeda.</b> Saya yakin ini orang yang sama.</label>' : '') + '</div>',
      buttons: [{ t: 'Batal', v: null }, { t: 'Gabungkan', c: 'pri', fn: async m => {
        if (nikBeda && !$('#gp', m).checked) { toast('Centang konfirmasi NIK terlebih dahulu.', 'err'); return false; }
        const pilih = {}; $$('[data-p]', m).forEach(s => { pilih[s.dataset.p] = s.value; });
        const j = await tulis('pasien.gabung', { utama: u.id, ganda: g.id, pilih, paksa: nikBeda ? true : undefined }); if (!j) return false;
        invalidateCache(); muat(); return true; } }] });
  };
  const seragamRm = async () => {
    const j = await api('pasien.rapikanRm', {}, { write: true }); if (!j.success) return toast(j.message || 'Gagal memeriksa.', 'err'); const v = j.data;
    if (!v.pasien && !v.pendaftaran) return toast('Semua nomor RM sudah seragam (8 digit).', 'ok');
    modal({ title: 'Seragamkan nomor RM', body: '<div class="col"><div class="sm">Angka murni diisi nol di depan hingga 8 digit (contoh: 551234 menjadi 00551234). Nomor bermuatan huruf tidak diubah.</div><div><b>' + v.pasien + '</b> pasien dan <b>' + v.pendaftaran + '</b> pendaftaran akan diubah.' + (v.tabrakan ? ' <span style="color:#b3261e"><b>' + v.tabrakan + '</b> nomor akan kembar dengan pasien lain; setelah ini periksa di halaman ini lalu gabungkan.</span>' : '') + '</div>' +
      (v.contoh.length ? '<div class="tw"><table class="t"><thead><tr><th>Pasien</th><th>Dari</th><th>Menjadi</th></tr></thead><tbody>' + v.contoh.map(c => '<tr><td>' + esc(c.nama) + '</td><td>' + esc(c.dari) + '</td><td>' + esc(c.ke) + '</td></tr>').join('') + '</tbody></table></div>' + (v.pasien > v.contoh.length ? '<div class="sm muted">…dan ' + (v.pasien - v.contoh.length) + ' lainnya.</div>' : '') : '') + '<div class="sm muted">Disarankan membuat salinan Google Sheets dulu.</div></div>',
      buttons: [{ t: 'Batal', v: null }, { t: 'Seragamkan', c: 'pri', fn: async () => { const r = await tulis('pasien.rapikanRm', { jalankan: true }); if (!r) return false; invalidateCache(); muat(); return true; } }] });
  };
  el.addEventListener('change', e => { const r = e.target.closest('[data-u]'); if (r) { S.utama[+r.dataset.u] = r.value; render(S.kel.length); } });
  el.addEventListener('click', e => {
    if (e.target.closest('#gr')) return seragamRm();
    if (e.target.closest('#gm')) { $('#gb').innerHTML = skel(4, 80); muat(); return; }
    const bk = e.target.closest('[data-bk]');
    if (bk) { const k = S.kel[+bk.dataset.bk]; konfirmasi('Bukan data ganda?', 'Pasien-pasien ini ditandai sebagai orang yang berbeda dan tidak akan muncul lagi di daftar ini.', { ok: 'Ya, bukan ganda' }).then(async ok => { if (!ok) return; const j = await tulis('pasien.bukanGanda', { ids: k.pasien.map(x => x.id) }); if (j) muat(); }); return; }
    const b = e.target.closest('[data-g]'); if (!b) return; const k = S.kel[+b.dataset.g];
    const u = k.pasien.find(x => x.id === S.utama[+b.dataset.g]), g = k.pasien.find(x => x.id === b.dataset.id); if (u && g) dlg(k, u, g);
  });
  muat();
} });
