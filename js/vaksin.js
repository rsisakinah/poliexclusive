// ============================================================================
// Vaksin Internasional: pencatatan sederhana + laporan + kartu bukti publik
// ============================================================================
const VAKSIN_UMUM = ['Meningitis', 'Yellow Fever', 'Polio', 'Typhoid', 'Hepatitis A', 'Hepatitis B', 'Influenza', 'Rabies', 'MMR', 'COVID-19'];
const fmtTgl = s => { const p = String(s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; };
const VX_KOLOM = [['NO', 6, 'num'], ['TGL PELAYANAN', 15], ['JAM', 10], ['NAMA', 30], ['NO NIK', 20], ['NO PASPOR', 15], ['NO WA', 16], ['EMAIL AKTIF', 28], ['NPWP', 22],
  ['SUDAH PERNAH VAKSIN ATAU BELUM', 18], ['NAMA VAKSIN', 18], ['NO BATCH', 14], ['NAMA VAKSIN', 18], ['NO BATCH', 14], ['NAMA VAKSIN', 18], ['NO BATCH', 14]];
function vxBaris(r, i) { return [i + 1, fmtTgl(r.tgl), r.jam || '', r.nama, r.nik, r.paspor, r.wa, r.email, r.npwp, r.pernah, r.v1, r.b1, r.v2, r.b2, r.v3, r.b3]; }
const vxVaksin = r => '<div style="text-align:right">' + ([[r.v1, r.b1], [r.v2, r.b2], [r.v3, r.b3]].filter(x => x[0]).map(x => esc(x[0]) + (x[1] ? '<div class="sub">Batch ' + esc(x[1]) + '</div>' : '<div class="sub" style="color:var(--warn,#b45309)">batch belum diisi</div>')).join('<div style="height:4px"></div>') || '-') + '</div>';
function vxExcel(rows, nama) {
  unduh(nama + '.xlsx', Xlsx.build([{ name: 'Data Vaksin', title: 'DATA PASIEN & ICV VAKSIN', cols: VX_KOLOM.map(k => ({ h: k[0], w: k[1], type: k[2] })), rows: rows.map(vxBaris) }]));
}


// Laporan Vaksin Internasional — dipakai di Laporan & Grafik (internal) dan tautan atasan (P.kode)
function vaksinLaporanView(el, ctx, P) {
  P = P || {};
  const S = { bulan: todayStr().slice(0, 7), vaksin: '', lap: null };
  const bln = k => BULAN[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4);
  const muatLap = async () => {
    el.innerHTML = '<div class="card pad">' + skel(6, 24) + '</div>';
    const d = { bulan: S.bulan, vaksin: S.vaksin }; if (P.kode) d.kode = P.kode; const j = await api(P.kode ? 'vaksin.laporanPublik' : 'vaksin.laporan', d); if (!ctx.alive() || false) return;
    if (!j.success) { el.innerHTML = '<div class="card pad">' + esc(j.message || 'Gagal memuat laporan.') + '</div>'; return; }
    S.lap = j.data; laporan();
  };
  const bar = (v, mx, warna) => '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:130px"><div title="' + v + '" style="width:100%;height:' + (mx ? Math.round(v / mx * 110) : 0) + 'px;background:' + (warna || 'var(--navy,#0b1b3a)') + ';border-radius:3px 3px 0 0;min-height:' + (v ? 2 : 0) + 'px"></div></div>';
  const laporan = () => {
    const L = S.lap, k = L.kpi, mxH = Math.max.apply(null, L.harian.map(x => x.pasien).concat([1])), mxT = Math.max.apply(null, L.tren.map(x => x.pasien).concat([1])), mxV = Math.max.apply(null, L.perVaksin.map(x => x.jumlah).concat([1]));
    const kp = (l, v, s) => '<div class="card kpi"><div class="l">' + l + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>';
    el.innerHTML = '<div class="ph"><div><h1>Laporan Vaksin Internasional</h1><div class="sub">Jumlah pasien dan dosis per bulan.</div></div></div><div class="card pad" style="margin-bottom:14px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end"><div class="f"><label for="vlb">Bulan</label><input class="in" type="month" id="vlb" value="' + S.bulan + '"></div>' +
      '<div class="f"><label for="vlv">Vaksin</label><select class="in" id="vlv"><option value="">Semua vaksin</option>' + L.daftarVaksin.map(x => '<option' + (x === S.vaksin ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></div><span style="flex:1"></span><button class="btn" id="vlx">' + ic('download', 16) + ' Excel</button><button class="btn" id="vlp">' + ic('file', 16) + ' PDF</button></div></div>' +
      '<div class="grid g4" style="margin-bottom:14px">' + kp('Pasien', k.pasien, bln(L.bulan)) + kp('Total dosis', k.dosis, 'vaksin diberikan') + kp('Pertama / pernah', k.pertama + ' / ' + k.pernah, 'riwayat vaksin') + kp('WNI / WNA', k.wni + ' / ' + k.wna, 'NIK / hanya paspor') + '</div>' +
      '<div class="grid g2" style="margin-bottom:14px"><div class="card pad"><h3 style="margin:0 0 10px">Pasien per hari</h3><div style="display:flex;gap:3px;align-items:flex-end">' + L.harian.map(x => bar(x.pasien, mxH)).join('') + '</div><div style="display:flex;gap:3px">' + L.harian.map((x, i) => '<span style="flex:1;text-align:center;font-size:9px;color:var(--mut,#667)">' + (i + 1) + '</span>').join('') + '</div></div>' +
      '<div class="card pad"><h3 style="margin:0 0 10px">Jumlah per nama vaksin</h3>' + (L.perVaksin.length ? '<table class="t"><tbody>' + L.perVaksin.map(x => '<tr><td>' + esc(x.nama) + '</td><td style="width:50%"><div style="height:12px;border-radius:3px;background:var(--navy,#0b1b3a);width:' + Math.round(x.jumlah / mxV * 100) + '%"></div></td><td class="right"><b>' + x.jumlah + '</b></td></tr>').join('') + '</tbody></table>' : '<div class="muted">Belum ada data.</div>') + '</div></div>' +
      '<div class="grid g2"><div class="card pad"><h3 style="margin:0 0 10px">Tren 6 bulan (pasien)</h3><div style="display:flex;gap:8px;align-items:flex-end">' + L.tren.map(x => bar(x.pasien, mxT, '#b08a3e')).join('') + '</div><div style="display:flex;gap:8px">' + L.tren.map(x => '<span style="flex:1;text-align:center;font-size:11px">' + BULAN[+x.bulan.slice(5) - 1].slice(0, 3) + '<br><b>' + x.pasien + '</b></span>').join('') + '</div></div>' +
      '<div class="card pad"><h3 style="margin:0 0 10px">Rekap harian</h3><div class="tw" style="max-height:260px;overflow:auto"><table class="t"><thead><tr><th>Tanggal</th><th class="right">Pasien</th><th class="right">Dosis</th></tr></thead><tbody>' + L.harian.filter(x => x.pasien).reverse().map(x => '<tr><td>' + tglHari(x.tgl) + '</td><td class="right">' + x.pasien + '</td><td class="right">' + x.dosis + '</td></tr>').join('') + (k.pasien ? '' : '<tr><td colspan="3" class="muted">Belum ada data.</td></tr>') + '</tbody></table></div></div></div>';
  };
  const lapExcel = () => { const L = S.lap; unduh('Laporan_Vaksin_' + L.bulan + '.xlsx', Xlsx.build([
    { name: 'Rekap', title: 'LAPORAN VAKSIN INTERNASIONAL — ' + bln(L.bulan).toUpperCase(), subtitle: S.vaksin ? 'Vaksin: ' + S.vaksin : 'Semua vaksin', cols: [{ h: 'Keterangan', w: 34 }, { h: 'Jumlah', w: 12, type: 'num' }],
      rows: [['Pasien', L.kpi.pasien], ['Total dosis', L.kpi.dosis], ['Pertama kali vaksin', L.kpi.pertama], ['Sudah pernah vaksin', L.kpi.pernah], ['WNI (NIK)', L.kpi.wni], ['WNA (paspor)', L.kpi.wna], ['Pasien dengan 2 vaksin atau lebih', L.kpi.dua]].concat([['', ''], ['Per nama vaksin', '']], L.perVaksin.map(x => [x.nama, x.jumlah]), [['', ''], ['Per paket', '']], (L.perPaket || []).map(x => [x.nama, x.jumlah])) },
    { name: 'Harian', cols: [{ h: 'Tanggal', w: 24 }, { h: 'Pasien', w: 10, type: 'num' }, { h: 'Dosis', w: 10, type: 'num' }], rows: L.harian.map(x => [fmtTgl(x.tgl), x.pasien, x.dosis]) }])); };
  const lapPdf = () => { const L = S.lap, doc = new Pdf.Doc({ orientation: 'p', margin: 40 }); kopPdf(doc, 'Laporan Vaksin Internasional', bln(L.bulan) + (S.vaksin ? ' · ' + S.vaksin : ''));
    doc.kpis([{ l: 'Pasien', v: L.kpi.pasien }, { l: 'Dosis', v: L.kpi.dosis }, { l: 'Pertama', v: L.kpi.pertama }, { l: 'WNI / WNA', v: L.kpi.wni + '/' + L.kpi.wna }]);
    if ((L.perPaket || []).length) doc.table([{ h: 'Paket', w: 3 }, { h: 'Jumlah', w: 1, a: 'r' }], L.perPaket.map(x => [x.nama, x.jumlah]), { size: 9 });
    doc.table([{ h: 'Nama vaksin', w: 3 }, { h: 'Jumlah', w: 1, a: 'r' }], L.perVaksin.map(x => [x.nama, x.jumlah]), { size: 9 });
    doc.table([{ h: 'Tanggal', w: 3 }, { h: 'Pasien', w: 1, a: 'r' }, { h: 'Dosis', w: 1, a: 'r' }], L.harian.filter(x => x.pasien).map(x => [tglHari(x.tgl), x.pasien, x.dosis]), { size: 9 });
    unduh('Laporan_Vaksin_' + L.bulan + '.pdf', doc.blob()); };

  el.onchange = e => {
    if (e.target.id === 'vlb') { S.bulan = e.target.value || S.bulan; S.vaksin = ''; muatLap(); }
    if (e.target.id === 'vlv') { S.vaksin = e.target.value; muatLap(); }
  };
  el.onclick = e => { if (e.target.closest('#vlx') && S.lap) lapExcel(); if (e.target.closest('#vlp') && S.lap) lapPdf(); };
  return muatLap();
}

// Data pendaftaran vaksin hanya-baca untuk atasan (tanpa NIK/paspor/NPWP/WA/email)
function vaksinDataPublikView(el, ctx, P) {
  const S = { dari: todayStr(), sampai: todayStr(), cari: '', rows: [] };
  const rentang = () => S.dari === S.sampai ? tglIndo(S.dari) : tglIndo(S.dari) + ' s.d. ' + tglIndo(S.sampai);
  const nm = r => [[r.v1, r.b1], [r.v2, r.b2], [r.v3, r.b3]].filter(x => x[0]);
  const draw = () => {
    const tb = S.rows.reduce((n, r) => n + nm(r).filter(x => !x[1]).length, 0);
    el.innerHTML = '<div class="ph"><div><h1>Data Pendaftaran Vaksin</h1><div class="sub">Hanya tampil. ' + esc(rentang()) + ' · ' + S.rows.length + ' pasien' + (tb ? ' · ' + tb + ' batch belum diisi' : '') + '</div></div><div class="act"><button class="btn" id="vpx">' + ic('download', 16) + ' Excel</button><button class="btn" id="vpp">' + ic('file', 16) + ' PDF</button></div></div>' +
      '<div class="card pad" style="margin-bottom:14px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end"><div class="f"><label for="vp1">Dari</label><input class="in" type="date" id="vp1" value="' + S.dari + '"></div><div class="f"><label for="vp2">Sampai</label><input class="in" type="date" id="vp2" value="' + S.sampai + '"></div><div class="f" style="flex:1;min-width:160px"><label for="vpq">Cari</label><input class="in" id="vpq" placeholder="Nama atau nomor pendaftaran" value="' + esc(S.cari) + '"></div></div></div>' +
      '<div class="card">' + (S.rows.length ? '<div class="tw"><table class="t stack"><thead><tr><th>No</th><th>Tanggal</th><th>Jam</th><th>Nama</th><th>Paket</th><th>Vaksin</th></tr></thead><tbody>' + S.rows.map(r => '<tr><td data-l="No">' + r.no + '</td><td data-l="Tanggal">' + fmtTgl(r.tgl) + '</td><td data-l="Jam">' + esc(r.jam || '-') + '</td><td data-l="Nama"><div class="nm">' + esc(r.nama) + '</div><div class="sub">' + esc(r.nomor) + '</div></td><td data-l="Paket">' + esc(r.paket || '-') + '</td><td data-l="Vaksin">' + vxVaksin(r) + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty"><p><b>Belum ada data pada rentang ini.</b></p></div>') + '</div>';
  };
  const muat = async () => { el.innerHTML = skel(5, 22); const j = await api('vaksin.daftarPublik', { kode: P.kode, dari: S.dari, sampai: S.sampai, cari: S.cari }); if (!ctx.alive()) return;
    if (!j.success) { el.innerHTML = '<div class="card pad">' + esc(j.message || 'Gagal memuat data.') + '</div>'; return; } S.rows = j.data.rows; draw(); };
  el.onchange = e => { if (e.target.id === 'vp1' || e.target.id === 'vp2') { S[e.target.id === 'vp1' ? 'dari' : 'sampai'] = e.target.value; if (S.dari > S.sampai) { if (e.target.id === 'vp1') S.sampai = S.dari; else S.dari = S.sampai; } muat(); } };
  el.oninput = debounce(e => { if (e.target.id === 'vpq') { S.cari = e.target.value; muat().then(() => { const f = $('#vpq'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }); } }, 300);
  el.onclick = e => {
    const bx = e.target.closest('#vpx'), bp = e.target.closest('#vpp'); if (!bx && !bp) return; if (!S.rows.length) return toast('Tidak ada data untuk diunduh.', 'err');
    const nama = 'Data_Vaksin_' + S.dari + (S.sampai !== S.dari ? '_sd_' + S.sampai : '');
    const baris = S.rows.map((r, i) => [i + 1, fmtTgl(r.tgl), r.jam || '', r.nama, r.nomor, r.paket || '', r.v1 || '', r.b1 || '', r.v2 || '', r.b2 || '', r.v3 || '', r.b3 || '']);
    if (bx) return unduh(nama + '.xlsx', Xlsx.build([{ name: 'Data Vaksin', title: 'Data Pendaftaran Vaksin Internasional — ' + rentang(), subtitle: S.rows.length + ' pasien · diunduh ' + tglIndo(todayStr()), cols: [['No', 6, 'num'], ['Tanggal', 13], ['Jam', 8], ['Nama', 28], ['Nomor', 16], ['Paket', 30], ['Vaksin 1', 16], ['Batch 1', 14], ['Vaksin 2', 16], ['Batch 2', 14], ['Vaksin 3', 16], ['Batch 3', 14]].map(k => ({ h: k[0], w: k[1], type: k[2] })), rows: baris }]));
    const doc = new Pdf.Doc({ orientation: 'l', margin: 34 }); kopPdf(doc, 'Data Pendaftaran Vaksin Internasional', rentang() + ' · ' + S.rows.length + ' pasien');
    doc.table([{ h: 'No', w: 1 }, { h: 'Tanggal', w: 2 }, { h: 'Jam', w: 1.2 }, { h: 'Nama', w: 4 }, { h: 'Paket', w: 4 }, { h: 'Vaksin (batch)', w: 5 }], S.rows.map((r, i) => [i + 1, fmtTgl(r.tgl), r.jam || '', r.nama, r.paket || '', nm(r).map(x => x[0] + (x[1] ? ' (' + x[1] + ')' : ' (batch kosong)')).join(', ')]), { size: 8 });
    unduh(nama + '.pdf', doc.blob());
  };
  return muat();
}

// Tautan atasan: pilihan poli di paling atas, di bawahnya tab Laporan & Grafik | Data Pendaftaran (berlaku untuk kedua poli)
function laporanPublikGabung(el, ctx, P) {
  let poli = 'pe', tab = 'lap', tok = 0;
  try { poli = SS.get('lap_poli') === 'vx' ? 'vx' : 'pe'; } catch (e) {}
  el.innerHTML = '<div class="seg" id="lpoli" style="margin-bottom:12px"><button data-p="pe">Poli Exclusive</button><button data-p="vx">Vaksin Internasional</button></div><div class="tabs" id="lpt"><button data-t="lap">Laporan &amp; Grafik</button><button data-t="dat">Data Pendaftaran</button></div><div id="lpb"></div>';
  const tampil = () => { const my = ++tok, c2 = { alive: () => my === tok && ctx.alive() };
    $$('#lpoli button').forEach(b => b.classList.toggle('on', b.dataset.p === poli)); $$('#lpt button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const box = $('#lpb'); box.onchange = box.onclick = box.oninput = null;
    if (tab === 'lap') return poli === 'vx' ? vaksinLaporanView(box, c2, P) : laporanView(box, c2, P);
    return poli === 'vx' ? vaksinDataPublikView(box, c2, P) : dataPublikView(box, P); };
  $('#lpoli').onclick = e => { const b = e.target.closest('[data-p]'); if (!b || b.dataset.p === poli) return; poli = b.dataset.p; try { SS.set('lap_poli', poli); } catch (x) {} tampil(); };
  $('#lpt').onclick = e => { const b = e.target.closest('[data-t]'); if (!b || b.dataset.t === tab) return; tab = b.dataset.t; tampil(); };
  return tampil();
}

// Penukar poli: Poli Exclusive | Vaksin Internasional (angka tidak dijumlahkan)
function laporanGabung(el, ctx, P) {
  P = P || {};
  let poli = 'pe'; try { poli = SS.get('lap_poli') === 'vx' ? 'vx' : 'pe'; } catch (e) {}
  el.innerHTML = '<div class="seg" id="lpoli" style="margin-bottom:12px"><button data-p="pe">Poli Exclusive</button><button data-p="vx">Vaksin Internasional</button></div><div id="lpb"></div>';
  let tok = 0;
  const tampil = () => { const my = ++tok, c2 = { alive: () => my === tok && ctx.alive() }; $$('#lpoli button').forEach(b => b.classList.toggle('on', b.dataset.p === poli)); const box = $('#lpb'); box.onchange = box.onclick = null; return poli === 'vx' ? vaksinLaporanView(box, c2, P) : laporanView(box, c2, P); };
  $('#lpoli').onclick = e => { const b = e.target.closest('[data-p]'); if (!b || b.dataset.p === poli) return; poli = b.dataset.p; try { SS.set('lap_poli', poli); } catch (x) {} tampil(); };
  return tampil();
}

page('/vaksin', { title: 'Vaksin Internasional', async render(el, p, q, ctx) {
  const S = { tab: 'data', dari: todayStr(), sampai: todayStr(), cari: '', rows: [], bulan: todayStr().slice(0, 7), vaksin: '', lap: null, saran: VAKSIN_UMUM.slice(), paket: [] };
  el.innerHTML = '<div class="ph"><div><h1>Vaksin Internasional</h1><div class="sub" id="vs"></div></div><div class="act"><a class="btn" href="#/laporan">Laporan &amp; Grafik</a></div></div><div id="vb"></div>';
  const B = () => $('#vb');
  const badge = r => r.pernah === 'Sudah' ? '<span class="chip">Pernah</span>' : r.pernah === 'Belum' ? '<span class="chip gold">Pertama</span>' : '';

  // ---------- DATA ----------
  const muat = async silent => {
    if (!silent) $('#vtb') && ($('#vtb').innerHTML = skel(5, 22));
    const d = { dari: S.dari, sampai: S.sampai, cari: S.cari };
    await swr('vx:' + JSON.stringify(d), 'vaksin.list', d, x => { if (!ctx.alive() || S.tab !== 'data') return; S.rows = x.rows; S.paket = x.paket || S.paket; x.rows.forEach(r => [r.v1, r.v2, r.v3].forEach(v => { if (v && S.saran.indexOf(v) < 0) S.saran.push(v); })); tabel(); }, { guard: ctx.alive });
  };
  const tabel = () => {
    const rg = S.dari === S.sampai ? tglHari(S.dari) : tglIndo(S.dari, true) + ' – ' + tglIndo(S.sampai, true); const tb = S.rows.reduce((n, r) => n + [[r.v1, r.b1], [r.v2, r.b2], [r.v3, r.b3]].filter(x => x[0] && !x[1]).length, 0); $('#vs').textContent = rg + ' · ' + S.rows.length + ' pasien' + (tb ? ' · ' + tb + ' batch belum diisi' : '');
    const t = $('#vtb'); if (!t) return;
    t.innerHTML = !S.rows.length ? '<div class="empty">' + ic('list', 36) + '<p><b>Belum ada data pada rentang ini.</b></p><button class="btn pri" id="vadd2">' + ic('plus', 16) + ' Tambah data</button></div>' :
      '<div class="tw"><table class="t stack"><thead><tr><th>No</th><th>Tanggal</th><th>Nama</th><th>NIK / Paspor</th><th>WhatsApp</th><th>Vaksin</th><th></th></tr></thead><tbody>' +
      S.rows.map(r => '<tr data-r="' + esc(r.id) + '" style="cursor:pointer"><td data-l="No">' + r.no + '</td><td data-l="Tanggal">' + fmtTgl(r.tgl) + (r.jam ? '<div class="sub">' + esc(r.jam) + '</div>' : '') + '</td><td data-l="Nama"><div class="nm">' + esc(r.nama) + '</div><div class="sub">' + esc(r.nomor) + ' ' + badge(r) + '</div></td><td data-l="NIK / Paspor">' + esc(r.nik || r.paspor) + '</td><td data-l="WhatsApp">' + esc(r.wa || '-') + '</td>' +
        '<td data-l="Vaksin">' + vxVaksin(r) + '</td>' +
        '<td class="nolbl right" style="white-space:nowrap"><button class="btn sm ghost" data-wa="' + esc(r.id) + '" title="Kirim ulang bukti via WhatsApp" aria-label="Kirim ulang bukti">' + ic('wa', 15) + '</button> <button class="btn sm ghost" data-ed="' + esc(r.id) + '" aria-label="Ubah">' + ic('edit', 15) + '</button>' + (isAdmin() ? ' <button class="btn sm ghost" data-del="' + esc(r.id) + '" aria-label="Hapus">' + ic('trash', 15) + '</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>';
  };
  const renderData = () => {
    B().innerHTML = '<div class="card pad" style="margin-bottom:14px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end"><div class="f"><label for="vd1">Dari</label><input class="in" type="date" id="vd1" value="' + S.dari + '"></div><div class="f"><label for="vd2">Sampai</label><input class="in" type="date" id="vd2" value="' + S.sampai + '"></div>' +
      '<div class="f" style="flex:1;min-width:180px"><label for="vq">Cari</label><input class="in" id="vq" placeholder="Nama, NIK, paspor, no WA" value="' + esc(S.cari) + '"></div><button class="btn pri" id="vadd">' + ic('plus', 16) + ' Tambah</button><button class="btn" id="vxl">' + ic('download', 16) + ' Unduh Excel</button></div></div><div class="card" id="vtb">' + skel(5, 22) + '</div>';
    muat();
  };

  // ---------- FORM ----------
  const form = (r) => {
    const v = r || { tgl: todayStr(), nama: '', nik: '', paspor: '', wa: '', email: '', npwp: '', pernah: '', v1: '', b1: '', v2: '', b2: '', v3: '', b3: '', paket: '', jam: '' }, baru = !r, reqId = uid();
    const inp = (id, label, val, extra, cls) => '<div class="f ' + (cls || '') + '"><label for="' + id + '">' + label + '</label><input class="in" id="' + id + '" value="' + esc(val || '') + '" ' + (extra || '') + '></div>';
    modal({ title: baru ? 'Tambah data vaksin' : 'Ubah data vaksin', size: 'lg', body: '<div class="col">' +
      (baru ? '<div class="f"><label for="vc">Cari pasien yang sudah terdaftar (opsional)</label><input class="in" id="vc" placeholder="Ketik nama, NIK, atau No RM…" autocomplete="off"><div id="vcl"></div></div>' : '') +
      '<div class="fg">' + inp('f-tgl', 'Tgl pelayanan <i>*</i>', v.tgl, 'type="date"') + inp('f-jam', 'Jam pelayanan', v.jam, 'placeholder="mis. 09.00" maxlength="20" autocomplete="off"') + inp('f-nama', 'Nama <i>*</i>', v.nama, 'autocomplete="off"', 'two') +
      inp('f-nik', 'No NIK', v.nik, 'inputmode="numeric" maxlength="16"') + inp('f-pasp', 'No Paspor', v.paspor, 'maxlength="12" style="text-transform:uppercase"') + inp('f-wa', 'No WA', v.wa, 'inputmode="tel"') +
      inp('f-email', 'Email aktif', v.email, 'type="email"', 'two') + inp('f-npwp', 'NPWP', v.npwp, 'inputmode="numeric"') +
      '<div class="f"><label for="f-pernah">Sudah pernah vaksin?</label><select class="in" id="f-pernah"><option value="">-</option><option' + (v.pernah === 'Sudah' ? ' selected' : '') + '>Sudah</option><option' + (v.pernah === 'Belum' ? ' selected' : '') + '>Belum</option></select></div>' +
      (S.paket.length ? '<div class="f two"><label for="f-paket">Paket vaksin</label><select class="in" id="f-paket"><option value="">— Pilih paket —</option>' + S.paket.map(x => '<option' + (x.nama === v.paket ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select></div><div></div>' : '') + '</div><div class="fg" id="vx-rows"></div>' +
      '<datalist id="vx-dl">' + S.saran.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>' +
      '<label class="row" style="gap:8px"><input type="checkbox" id="f-kirim"' + (baru ? ' checked' : '') + '> <span>' + (baru ? 'Kirim bukti pendaftaran ke WhatsApp pasien' : 'Kirim ulang bukti ke WhatsApp setelah disimpan') + '</span></label>' +
      '<div class="sm muted">* Isi salah satu: NIK atau No paspor.</div></div>',
      buttons: [{ t: 'Batal', v: null }, { t: baru ? 'Simpan' : 'Simpan perubahan', c: 'pri', fn: async m => {
        clearErr(m); const g = id => $('#' + id, m).value.trim(), gv = id => { const e = $('#' + id, m); return e ? e.value.trim() : ''; };
        const d = { id: r ? r.id : undefined, tanggal: g('f-tgl'), nama: g('f-nama'), nik: g('f-nik'), paspor: g('f-pasp'), wa: g('f-wa'), email: g('f-email'), npwp: g('f-npwp'), pernah: g('f-pernah'),
          jam: g('f-jam'), vaksin1: gv('f-v1'), batch1: gv('f-b1'), vaksin2: gv('f-v2'), batch2: gv('f-b2'), vaksin3: gv('f-v3'), batch3: gv('f-b3'), paket: ($('#f-paket', m) || { value: '' }).value, kirimWa: $('#f-kirim', m).checked };
        const peta = { tanggal: 'f-tgl', nama: 'f-nama', nik: 'f-nik', paspor: 'f-pasp', wa: 'f-wa', email: 'f-email', npwp: 'f-npwp', jam: 'f-jam', vaksin1: 'f-v1', vaksin2: 'f-v2', vaksin3: 'f-v3' };
        let j = await api('vaksin.save', d, { write: true, reqId });
        if (j.success && j.data && j.data.perluKonfirmasi) {
          if (!await konfirmasi('Sudah terdaftar pada tanggal ini', esc(j.data.nama) + ' (' + esc(j.data.nomor) + ') sudah tercatat pada tanggal tersebut. Tetap simpan?', { ok: 'Tetap simpan' })) return false;
          j = await api('vaksin.save', Object.assign({ lanjut: true }, d), { write: true, reqId });
        }
        if (!j.success) { let pertama = true; Object.keys(j.errors || {}).forEach(k => { const e = peta[k] && $('#' + peta[k], m); if (e) { fieldErr(e, j.errors[k]); if (pertama) { e.focus(); pertama = false; } } }); toast(j.message || 'Gagal menyimpan.', 'err'); return false; }
        const ws = j.data.waStatus, info = { antri: ' Bukti WhatsApp dikirim otomatis.', tanpa: ' Nomor WA kosong: bukti tidak dikirim.', lewat: ' Tanggal sudah lewat: bukti WA tidak dikirim.', nonaktif: ' WhatsApp otomatis belum aktif.' }[ws] || '';
        toast((baru ? 'Data vaksin tersimpan.' : 'Perubahan disimpan.') + info, 'ok'); invalidateCache();
        if (d.tanggal < S.dari || d.tanggal > S.sampai) { S.dari = S.sampai = d.tanggal; }
        S.tab === 'data' && renderData(); return true; } }] });
    // Baris vaksin mengikuti paket: belum pilih paket = tersembunyi; batch hanya muncul saat data diubah (diisi setelah vaksin)
    setTimeout(() => {
      const box = $('#vx-rows'); if (!box) return; const sel = $('#f-paket');
      const cur = { v: [v.v1 || '', v.v2 || '', v.v3 || ''], b: [v.b1 || '', v.b2 || '', v.b3 || ''] };
      const gambar = () => { let n = 0; const p = sel && S.paket.find(x => x.nama === sel.value);
        if (p) n = p.isi.length; else for (let i = 0; i < 3; i++) if (cur.v[i] || cur.b[i]) n = i + 1;
        box.innerHTML = [0, 1, 2].slice(0, n).map(i => inp('f-v' + (i + 1), 'Nama vaksin' + (n > 1 ? ' ' + (i + 1) : ''), cur.v[i], 'list="vx-dl" autocomplete="off"') + (baru ? '' : inp('f-b' + (i + 1), 'No batch' + (n > 1 ? ' ' + (i + 1) : '') + ' (isi setelah vaksin)', cur.b[i]))).join(''); };
      box.addEventListener('input', e => { const m = /^f-([vb])(\d)$/.exec(e.target.id || ''); if (m) cur[m[1]][+m[2] - 1] = e.target.value; });
      if (sel) sel.onchange = () => { const p = S.paket.find(x => x.nama === sel.value); if (p) { for (let i = 0; i < 3; i++) { cur.v[i] = p.isi[i] || ''; if (!p.isi[i]) cur.b[i] = ''; } } else { cur.v = ['', '', '']; cur.b = ['', '', '']; } gambar(); };
      gambar(); }, 0);
    if (baru) setTimeout(() => {
      const inp = $('#vc'); if (!inp) return; let items = [];
      const tampil = () => { $('#vcl').innerHTML = items.length ? '<div class="card" style="margin-top:4px">' + items.map((x, i) => '<button class="btn ghost blk" style="justify-content:flex-start;text-align:left" data-pi="' + i + '">' + esc(x.nama) + ' · RM ' + esc(x.rm || '-') + ' · ' + esc(x.nik || '') + '</button>').join('') + '</div>' : ''; };
      inp.addEventListener('input', debounce(async () => { const t = inp.value.trim(); if (t.length < 2) { items = []; return tampil(); } const j = await api('pasien.search', { q: t }); if (j.success) { items = (j.data || []).slice(0, 6); tampil(); } }, 300));
      $('#vcl').addEventListener('click', e => { const b = e.target.closest('[data-pi]'); if (!b) return; const x = items[+b.dataset.pi], set = (id, val) => { if (val && !$('#' + id).value) $('#' + id).value = val; };
        set('f-nama', x.nama); set('f-nik', x.nik); set('f-wa', x.hp); set('f-email', x.email); items = []; tampil(); inp.value = ''; toast('Data pasien terisi. Lengkapi data vaksin.', 'ok'); });
    }, 50);
  };

  // ---------- EVENT ----------
  el.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'vd1' || id === 'vd2') { S[id === 'vd1' ? 'dari' : 'sampai'] = e.target.value; if (S.dari > S.sampai) { if (id === 'vd1') S.sampai = S.dari; else S.dari = S.sampai; } renderData(); }
  });
  el.addEventListener('input', debounce(e => { if (e.target.id === 'vq') { S.cari = e.target.value; muat(true).then(() => { const f = $('#vq'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }); } }, 300));
  el.addEventListener('click', async e => {
    if (e.target.closest('#vadd') || e.target.closest('#vadd2')) return form(null);
    if (e.target.closest('#vxl')) { if (!S.rows.length) return toast('Tidak ada data untuk diunduh.', 'err'); return vxExcel(S.rows, 'Data_Vaksin_' + S.dari + (S.sampai !== S.dari ? '_sd_' + S.sampai : '')); }
    const w = e.target.closest('[data-wa]'); if (w) { e.stopPropagation(); const r = S.rows.find(x => x.id === w.dataset.wa); if (!await konfirmasi('Kirim ulang bukti?', 'Bukti pendaftaran dikirim ke WhatsApp ' + esc(r.wa || '(kosong)') + '.', { ok: 'Kirim' })) return; btnBusy(w, true); await tulis('vaksin.kirimUlang', { id: r.id }); btnBusy(w, false); return; }
    const d = e.target.closest('[data-del]'); if (d) { e.stopPropagation(); const r = S.rows.find(x => x.id === d.dataset.del); if (!await konfirmasi('Hapus data?', esc(r.nama) + ' (' + esc(r.nomor) + ') akan dihapus permanen.', { ok: 'Hapus' })) return; if (await tulis('vaksin.delete', { id: r.id })) { invalidateCache(); renderData(); } return; }
    const ed = e.target.closest('[data-ed]') || e.target.closest('[data-r]'); if (ed) { const r = S.rows.find(x => x.id === (ed.dataset.ed || ed.dataset.r)); if (r) form(r); }
  });
  renderData();
} });

// ---------- Kartu bukti pendaftaran (publik, dari tautan WhatsApp) ----------
page('/vx/:kode', { pub: true, title: 'Bukti Pendaftaran Vaksin', async render(el, p) {
  document.title = 'Bukti Pendaftaran Vaksin · ' + CFG.NAMA; el.innerHTML = '<div class="ver"><div class="card pad center" id="vk">' + skel(4, 18) + '</div></div>';
  const j = await api('vaksin.tiket', { k: p.kode }), c = $('#vk');
  if (!j.success) { c.innerHTML = '<div style="color:var(--err)">' + ic('ban', 48) + '</div><h2 style="margin-top:8px">Tidak ditemukan</h2><p class="muted">' + esc(j.message || 'Bukti pendaftaran tidak dikenali.') + '</p>'; return; }
  const d = j.data, m = QR.matrix(d.qrUrl), n = m.length, q = 4; let path = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) path += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
  const baris = (l, v) => '<div style="display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed var(--line,#e2dccb);text-align:left"><span class="muted">' + l + '</span><b style="text-align:right">' + v + '</b></div>';
  c.innerHTML = '<div style="color:var(--gold,#b08a3e);font-family:Georgia,serif;letter-spacing:2px;font-size:13px">' + esc((d.institusi || '').toUpperCase()) + '</div><h2 style="margin:6px 0 4px">Bukti Pendaftaran<br>Vaksin Internasional</h2><span class="chip">● Terdaftar</span>' +
    '<div style="margin-top:16px">' + baris('Nama', esc(d.nama)) + baris('Tanggal pelayanan', esc(tglHari(d.tanggal))) + (d.jam ? baris('Jam pelayanan', esc(d.jam) + ' WIB') : '') + baris('Nomor pendaftaran', '<span class="code">' + esc(d.nomor) + '</span>') + '</div>' +
    '<div style="margin:16px auto 4px;width:170px"><svg viewBox="0 0 ' + (n + q * 2) + ' ' + (n + q * 2) + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR bukti pendaftaran"><rect width="100%" height="100%" fill="#fff"/><path d="' + path + '" fill="#0b1b3a"/></svg></div><div class="muted" style="letter-spacing:2px;font-size:12px">' + esc(d.nomor) + '</div>' +
    (d.catatan ? '<div style="text-align:left;margin-top:16px;background:#fbf5e3;border:1px solid #e6d48a;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5"><b>Persiapan</b><br>' + esc(d.catatan).replace(/\n/g, '<br>') + '</div>' : '') +
    '<div class="muted" style="font-size:11.5px;margin-top:14px">Ini bukti pendaftaran, bukan sertifikat vaksin (ICV).</div>';
} });
