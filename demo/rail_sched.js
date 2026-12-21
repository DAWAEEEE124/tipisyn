// =============================================================================
// JADWAL KERETA (timetable) — mesin untuk fitur "jadwal sebelum naik + GPS setelah naik" di mode Rute.
// Data: v2/data/rail_timetables.json (dibangun oleh v2/build_rail_timetables.py). UMD: browser + Node (uji) + dasar port Android.
// Zona waktu SELALU WIB (UTC+7), tidak bergantung zona perangkat. Menit = menit sejak 00:00 WIB (boleh >= 1440 = lewat tengah malam).
// =============================================================================
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core/geo.js'));
  else root.TJRailSched = factory(root.TJGeo);
}(typeof self !== 'undefined' ? self : this, function (Geo) {
  const WIB_MS = 7 * 3600 * 1000;
  const pad = n => String(n).padStart(2, '0');
  function wib(ms) {
    const d = new Date(ms + WIB_MS);
    return { ymd: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`, dow: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 };
  }
  function fmtHM(min) { const m = Math.round(min); const h = Math.floor(m / 60) % 24; return `${pad(h)}:${pad(((m % 60) + 60) % 60)}`; }
  const isNum = v => typeof v === 'number' && v >= 0;      // -1 = melintas tanpa berhenti, null = tidak jalan
  const HUB_RE = /manggarai|tanah abang|duri|dukuh atas|sudirman|jatinegara|jakarta kota|cikarang|bogor|bekasi|depok|cawang|kampung bandan|pasar senen/i;
  function stationDwell(lineDwell, stName, segSpan) {
    const base = lineDwell > 0 ? lineDwell : (HUB_RE.test(stName || '') ? 1.2 : 0.6); // 36 dtk biasa, 72 dtk stasiun transit besar
    return Math.min(base, Math.max(0.15, (segSpan || 2) * 0.35));
  }

  class RailSched {
    constructor(data) {
      this.data = data || { lines: {} };
      this.idx = {};                                         // lineId -> Map(netId -> indeks stasiun timetable)
      this._prepare();
    }
    // Normalisasi: indeks stasiun (satu stasiun boleh punya BEBERAPA id jaringan: net bisa larik), perjalanan 'jarang' (mode 'trips': s = indeks, t = menit)
    // dijadikan larik rapat sepanjang jumlah stasiun, dan alias lintas (KRL_B/KRL_C -> KRL) dibuat sebagai objek turunan (data dipakai bersama).
    _prepare() {
      for (const [id, l] of Object.entries(this.data.lines)) {
        if (l.aliasOf) continue;
        const m = new Map();
        l.stations.forEach((st, i) => { for (const n of (Array.isArray(st.net) ? st.net : (st.net ? [st.net] : []))) if (!m.has(n)) m.set(n, i); });
        this.idx[id] = m;
        if (l.mode === 'trips') this._densify(l);
        // alias SELALU dibuat ulang: setelah merge data baru, alias tidak boleh tetap menunjuk ke objek lintas yang lama
        for (const al of (l.aliases || [])) { this.data.lines[al] = Object.assign(Object.create(l), { aliasOf: id }); this.idx[al] = m; }
      }
    }
    _densify(l) {
      const N = l.stations.length;
      for (const k of Object.keys(l.days)) l.days[k] = l.days[k].map(t => {
        if (t.dense) return t;
        const a = new Array(N).fill(null); t.s.forEach((si, j) => { a[si] = t.t[j]; });
        return { id: t.id, d: 0, t: a, ln: t.ln, r: t.r, dense: true };
      });
    }
    /** gabungkan data tambahan (mis. krl_trips.json) ke jadwal yang sudah ada */
    merge(extra) { for (const [id, l] of Object.entries((extra && extra.lines) || {})) this.data.lines[id] = l; this._prepare(); }
    has(lineId) { return !!this.data.lines[lineId]; }
    line(lineId) { return this.data.lines[lineId] || null; }
    idxOf(lineId, netId) { const m = this.idx[lineId]; return m && m.has(netId) ? m.get(netId) : -1; }
    dayKey(lineId, w) {
      const l = this.data.lines[lineId]; if (l.days.all) return 'all';
      return (w.dow === 0 || w.dow === 6 || (l.holidayDates || []).includes(w.ymd)) ? 'holiday' : 'weekday';
    }
    // kumpulan perjalanan yang relevan untuk "sekarang": hari ini (offset 0) + kemarin (offset -1440, untuk yang lewat tengah malam)
    _sets(lineId, ms) {
      const l = this.data.lines[lineId], w = wib(ms), wy = wib(ms - 24 * 3600 * 1000);
      let today = this.dayKey(lineId, w), yday = this.dayKey(lineId, wy), fb = false;
      const keys = Object.keys(l.days);
      // jenis hari belum dirakit (mis. baru jadwal hari kerja): pakai yang ada, dan TANDAI (dayFallback) agar tampilan menyebut "≈ jadwal hari lain"
      if (!l.days[today] && keys.length) { today = keys[0]; fb = true; }
      if (!l.days[yday] && keys.length) yday = keys[0];
      return { l, w, fb, sets: [{ trips: l.days[today] || [], off: 0 }, { trips: l.days[yday] || [], off: -1440 }] };
    }

    /** Kereta berikutnya dari stasiun [fromNet] menuju [toNet] pada lintas [lineId] — termasuk kereta lintas yang BERBAGI segmen itu
     *  (data.lines[x].shares, mis. Lin Cibubur & Lin Bekasi di Cawang-Dukuh Atas) selama kedua stasiun dilayani lintas tersebut.
     *  -> { status: 'ok'|'ended'|'nodata'|'notserved', firstMin, lastMin (jam kereta pertama/terakhir hari ini), quality, source,
     *       trips:[{id,d,lineId,orig,dest,depMin,arrMin,waitMin,rideMin,trip,off}] } */
    nextTrips(lineId, fromNet, toNet, ms, opts = {}) {
      const n = opts.n || 3, grace = opts.graceMin != null ? opts.graceMin : 1.5;
      if (!this.has(lineId)) return { status: 'nodata', trips: [] };
      const lids = [lineId].concat((this.data.lines[lineId].shares || []).filter(x => this.has(x)));
      const all = []; let base = null;
      for (const lid of lids) {
        const iA = this.idxOf(lid, fromNet), iB = this.idxOf(lid, toNet);
        if (iA < 0 || iB < 0 || iA === iB) continue;
        const { l, w, fb, sets } = this._sets(lid, ms), dir = iB > iA ? 1 : -1, dwell = l.dwellMin || 0, st = l.stations, byTime = l.mode === 'trips';
        base = base || { l, w, fb };
        for (const { trips, off } of sets) for (const t of trips) {
          if (!byTime && t.d !== dir) continue;                // lintas bergaris: arah dari indeks; mode 'trips' (KRL): arah dari URUTAN JAM (A lebih dulu dari B)
          const a = t.t[iA], b = t.t[iB];
          if (!isNum(a) || !isNum(b) || !(b > a)) continue;
          let lo = -1, hi = -1;                                  // stasiun awal & akhir perjalanan ini (waktu terkecil & terbesar)
          t.t.forEach((v, i) => { if (isNum(v)) { if (lo < 0 || v < t.t[lo]) lo = i; if (hi < 0 || v > t.t[hi]) hi = i; } });
          all.push({ id: t.id, d: t.d, lineId: lid, orig: st[lo].name, dest: st[hi].name, depMin: a + off, arrMin: (b - (iB === hi ? 0 : dwell)) + off, trip: t, off, lp: t.lp });
        }
      }
      if (!base) return { status: 'nodata', trips: [] };
      all.sort((x, y) => x.depMin - y.depMin);
      const res = all.filter(x => x.depMin >= base.w.min - grace).slice(0, n).map(x => Object.assign(x, { waitMin: x.depMin - base.w.min, rideMin: x.arrMin - x.depMin }));
      const today = all.filter(x => x.off === 0);
      const out = { quality: base.l.quality || 'exact', source: base.l.source, dayFallback: !!base.fb, trips: res, firstMin: today[0] && today[0].depMin, lastMin: all.length ? all[all.length - 1].depMin : undefined };
      return Object.assign(out, { status: res.length ? 'ok' : (all.length ? 'ended' : 'notserved') });
    }

    /** Waktu kereta [trip] di tiap perhentian ruas (daftar netId berurutan sesuai arah perjalanan). null = tidak tersedia. */
    legTimes(lineId, trip, off, legNets) {
      const out = [];
      for (const id of legNets) { const i = this.idxOf(lineId, id); const v = i >= 0 ? trip.t[i] : null; if (!isNum(v)) return null; out.push(v + off); }
      return out;
    }

    /** Posisi kereta [trip] sepanjang ruas pengguna. coordsOf(netId) -> {lat,lng}.
     *  -> { state:'waiting'|'running'|'dwelling'|'arrived'|'nodata', idx, frac, minToDep, minToArr, distanceToNext, isArrived, speedKmh, lat, lng } */
    legProgress(lineId, trip, off, legNets, ms, coordsOf) {
      const l = this.data.lines[lineId], baseDwell = (l && l.dwellMin) || 0, w = wib(ms);
      const tt = this.legTimes(lineId, trip, off, legNets); if (!tt) return { state: 'nodata' };
      const n = tt.length, now = w.min, pts = legNets.map(id => coordsOf ? coordsOf(id) : null);
      const stNameAt = j => { const si = this.idxOf(lineId, legNets[j]); return (l && l.stations && l.stations[si] && l.stations[si].name) || ''; };
      const dwellAt = j => (j <= 0 || j >= n - 1) ? 0 : stationDwell(baseDwell, stNameAt(j), tt[j] - tt[j - 1]);
      const arr = j => (j === n - 1 ? tt[j] : tt[j] - dwellAt(j)), dep = j => tt[j];
      const ll = (j, k, f) => (pts[j] && pts[k]) ? { lat: pts[j].lat + (pts[k].lat - pts[j].lat) * f, lng: pts[j].lng + (pts[k].lng - pts[j].lng) * f } : (pts[j] || {});
      if (now < dep(0) - 0.0001) return Object.assign({ state: 'waiting', idx: 0, frac: 0, minToDep: dep(0) - now, minToArr: arr(n - 1) - now, distanceToNext: 0, isArrived: true, speedKmh: 0 }, ll(0, 0, 0));
      for (let j = 0; j < n - 1; j++) {
        if (now >= dep(j) && now < arr(j + 1)) {
          const span = Math.max(0.01, arr(j + 1) - dep(j)), f = (now - dep(j)) / span;
          const dist = pts[j] && pts[j + 1] ? Geo.haversine(pts[j].lat, pts[j].lng, pts[j + 1].lat, pts[j + 1].lng) : 0;
          return Object.assign({ state: 'running', idx: j, frac: f, minToDep: 0, minToArr: arr(n - 1) - now, distanceToNext: Math.round(dist * (1 - f)), isArrived: false,
            speedKmh: dist ? Math.min(90, Math.round(dist / 1000 / (span / 60))) : 0 }, ll(j, j + 1, f));
        }
        if (now >= arr(j + 1) && now < dep(j + 1) && j + 1 < n - 1) return Object.assign({ state: 'dwelling', idx: j + 1, frac: 0, minToDep: 0, minToArr: arr(n - 1) - now, distanceToNext: 0, isArrived: true, speedKmh: 0 }, ll(j + 1, j + 1, 0));
      }
      return Object.assign({ state: 'arrived', idx: n - 1, frac: 0, minToDep: 0, minToArr: 0, distanceToNext: 0, isArrived: true, speedKmh: 0 }, ll(n - 1, n - 1, 0));
    }

    /** Lintas dianggap BUKA bila masih ada kereta yang belum selesai (>= 10 mnt lagi) dan kereta pertama berangkat dalam 60 menit. */
    isOpen(lineId, ms) {
      if (!this.has(lineId)) return true;
      const { w, sets } = this._sets(lineId, ms);
      for (const { trips, off } of sets) for (const t of trips) {
        let a = Infinity, b = -Infinity; for (const v of t.t) if (isNum(v)) { if (v < a) a = v; if (v > b) b = v; }
        if (b + off >= w.min + 10 && a + off <= w.min + 60) return true;
      }
      return false;
    }
    closedLines(ms) {
      const out = [];
      for (const [id, l] of Object.entries(this.data.lines)) { if (l.aliasOf) continue; if (!this.isOpen(id, ms)) { out.push(id); (l.aliases || []).forEach(a => out.push(a)); } }
      return out;
    }

    /** Semua kereta yang sedang berjalan pada lintas ini menurut jadwal (untuk lapisan peta). coordsOf(netId)->{lat,lng}. Segmen tanpa koordinat dilewati. */
    activeTrains(lineId, ms, coordsOf) {
      if (!this.has(lineId)) return [];
      const { l, w, sets } = this._sets(lineId, ms), out = [], st = l.stations;
      for (const { trips, off } of sets) for (const t of trips) {
        const seq = []; t.t.forEach((v, i) => { if (isNum(v)) seq.push([i, v + off]); });
        seq.sort((a, b) => a[1] - b[1]);                      // urut menurut WAKTU (arah balik: indeks stasiun menurun)
        if (seq.length < 2 || w.min < seq[0][1] || w.min > seq[seq.length - 1][1]) continue;
        for (let k = 0; k < seq.length - 1; k++) {
          const [i, ti] = seq[k], [j, tj] = seq[k + 1];
          if (w.min < ti || w.min > tj) continue;
          // stasiun yang dilintasi tanpa berhenti ada di antara i dan j: posisi hanya dihitung bila kedua ujung punya koordinat
          const ni = Array.isArray(st[i].net) ? st[i].net[0] : st[i].net, nj = Array.isArray(st[j].net) ? st[j].net[0] : st[j].net;
          const a = ni && coordsOf(ni), b = nj && coordsOf(nj);
          if (!a || !b) break;
          const span = Math.max(0.05, tj - ti);
          const dw = stationDwell(l.dwellMin || 0, st[i].name, span);
          const elapsed = w.min - ti;
          const dwelling = elapsed < dw;
          const f = dwelling ? 0 : Math.min(1, (elapsed - dw) / Math.max(0.05, span - dw));
          out.push({ id: t.id, d: t.d, lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f,
            from: st[i].name, to: st[j].name, lineId, dwelling, dwellStation: dwelling ? st[i].name : '',
            sourceKind: 'simulasi', sourceLabel: 'Simulasi Timetable' });
          break;
        }
      }
      return out;
    }
  }
  return { RailSched, wib, fmtHM };
}));
