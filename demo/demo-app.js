/* ============================================================================
   Tipsyn Demo Engine (Offline-Capable GTFS Transjakarta + Rail Timetable + OSM)
   Zero realtime tracking backend. Uses real GTFS routes, tj_gtfs.json schedules,
   rail_timetables.json + krl_trips.json (WIB), and Photon/Nominatim OSM search.
   ============================================================================ */
(function () {
  'use strict';

  // Minimal geo helper expected by rail_sched.js (TJRailSched)
  function haversine(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  window.TJGeo = window.TJGeo || { haversine };

  const I18N = {
    id: {
      loading: 'Memuat data GTFS dan jadwal kereta…',
      ready: 'Jadwal GTFS & Kereta aktif',
      noRoute: 'Rute belum ditemukan antara dua titik ini. Coba titik lain di area Jabodetabek.',
      samePoint: 'Titik awal dan tujuan terlalu dekat (bisa ditempuh jalan kaki langsung).',
      walk: 'Jalan kaki',
      stops: 'perhentian',
      transfer: 'transit',
      direct: 'Langsung',
      min: 'mnt',
      estFare: 'Estimasi',
      nextTrain: 'Kereta berikutnya',
      depart: 'Berangkat',
      arrive: 'Tiba',
      gtfsHeadway: 'Jadwal GTFS',
      every: 'tiap',
      noTrainNow: 'Luar jam operasional kereta',
      myLoc: 'Lokasi saya',
      locFail: 'Izin lokasi tidak aktif',
      searching: 'Mencari di OSM & GTFS…',
      osmTag: 'Peta OSM',
      railTag: 'Stasiun',
      busTag: 'Halte',
      fastest: 'Tercepat',
      alt: 'Alternatif',
      fewest: 'Sedikit Transit',
      demoBadge: 'Mode Demo: GTFS & Jadwal Kereta (tanpa tracking live)',
      trainsOnTrack: 'kereta terjadwal'
    },
    en: {
      loading: 'Loading GTFS data and rail timetables…',
      ready: 'GTFS & rail timetables loaded',
      noRoute: 'No transit route found between these points. Try locations within Greater Jakarta.',
      samePoint: 'Origin and destination are within easy walking distance.',
      walk: 'Walk',
      stops: 'stops',
      transfer: 'transfers',
      direct: 'Direct',
      min: 'min',
      estFare: 'Est.',
      nextTrain: 'Next train',
      depart: 'Dep',
      arrive: 'Arr',
      gtfsHeadway: 'GTFS schedule',
      every: 'every',
      noTrainNow: 'Outside rail service hours',
      myLoc: 'My location',
      locFail: 'Location permission unavailable',
      searching: 'Searching OSM & GTFS…',
      osmTag: 'OSM Place',
      railTag: 'Station',
      busTag: 'Bus Stop',
      fastest: 'Fastest',
      alt: 'Alternative',
      fewest: 'Fewer Transfers',
      demoBadge: 'Demo Mode: GTFS & Rail Timetable (no live tracking)',
      trainsOnTrack: 'scheduled trains'
    }
  };

  let lang = 'id';
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.id[k] || k;

  // Graph & schedule stores
  let ready = false;
  let nodes = [];          // { idx, id, name, lat, lng, kind: 'bus'|'rail', lines: Set, meta }
  let nodeById = new Map();
  let adj = [];            // adjacency list: { to, costMin, distM, mode, routeIdx, dirIdx, segIdx, isWalk }
  let routes = [];         // unified list of bus & rail lines
  let railSched = null;
  let railTracks = {};
  let tjGtfs = null;
  let railCoordsMap = new Map();
  let spatialGrid = new Map();

  // Map & UI state
  let map = null;
  let tileLayer = null;
  let routeLayerGroup = null;
  let trainLayerGroup = null;
  let railBaseGroup = null;
  let isDark = false;
  let originPt = null;
  let destPt = null;
  let lastPlans = [];
  let selectedPlanIdx = 0;
  let trainTimer = null;

  const CELL = 0.005; // ~550m grid cell
  const cellKey = (lat, lng) => `${Math.floor(lat / CELL)},${Math.floor(lng / CELL)}`;

  function addNode(id, name, lat, lng, kind) {
    if (nodeById.has(id)) return nodeById.get(id);
    const idx = nodes.length;
    const node = { idx, id, name, lat, lng, kind, codes: new Set() };
    nodes.push(node);
    adj.push([]);
    nodeById.set(id, node);
    const ck = cellKey(lat, lng);
    if (!spatialGrid.has(ck)) spatialGrid.set(ck, []);
    spatialGrid.get(ck).push(idx);
    return node;
  }

  function nearbyNodeIndices(lat, lng, maxDistM) {
    const rCells = Math.ceil((maxDistM / 111000) / CELL) + 1;
    const cx = Math.floor(lat / CELL);
    const cy = Math.floor(lng / CELL);
    const out = [];
    for (let dx = -rCells; dx <= rCells; dx++) {
      for (let dy = -rCells; dy <= rCells; dy++) {
        const list = spatialGrid.get(`${cx + dx},${cy + dy}`);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const nd = nodes[list[i]];
          const d = haversine(lat, lng, nd.lat, nd.lng);
          if (d <= maxDistM) out.push({ idx: nd.idx, distM: d });
        }
      }
    }
    out.sort((a, b) => a.distM - b.distM);
    return out;
  }

  function gtfsHeadwayInfo(routeCode) {
    if (!tjGtfs || !tjGtfs.routes) return { headway: 10, fare: 3500, hours: '05:00-22:00' };
    const r = tjGtfs.routes[routeCode];
    if (!r) return { headway: 10, fare: 3500, hours: '05:00-22:00' };
    let minHw = 12;
    if (r.trips) {
      for (const tr of Object.values(r.trips)) {
        if (Array.isArray(tr.f)) {
          for (const seg of tr.f) {
            if (seg[2] && seg[2] < minHw) minHw = seg[2];
          }
        }
      }
    }
    let sch = '05:00-22:00';
    if (Array.isArray(r.sch) && r.sch.length) {
      let bestSpan = -1;
      for (const s of r.sch) {
        if (!s.from || !s.to) continue;
        const fH = parseInt(s.from.slice(0, 2), 10) || 0;
        const tH = parseInt(s.to.slice(0, 2), 10) || 22;
        const span = (tH >= fH ? tH - fH : tH + 24 - fH) + ((s.days && s.days.length) || 0) * 0.5;
        if (span > bestSpan) {
          bestSpan = span;
          sch = `${s.from}-${s.to}`;
        }
      }
    }
    return {
      headway: Math.max(4, Math.min(35, Math.round(minHw))),
      fare: typeof r.fare === 'number' ? r.fare : 3500,
      hours: sch
    };
  }

  async function loadTransitData() {
    if (ready) return;
    const [gtfsRoutes, tjSched, railTT, krlTrips, tracks] = await Promise.all([
      fetch('demo/gtfs_routes.json').then((r) => r.json()),
      fetch('demo/tj_gtfs.json').then((r) => r.json()).catch(() => null),
      fetch('demo/rail_timetables.json').then((r) => r.json()).catch(() => null),
      fetch('demo/krl_trips.json').then((r) => r.json()).catch(() => null),
      fetch('demo/rail_tracks.json').then((r) => r.json()).catch(() => ({}))
    ]);

    tjGtfs = tjSched;
    railTracks = tracks || {};

    if (window.TJRailSched && railTT) {
      const SchedCls = window.TJRailSched.RailSched || window.TJRailSched;
      railSched = new SchedCls(railTT);
      if (krlTrips) railSched.merge(krlTrips);
    }

    // 1. Ingest Rail Network (MRT, LRT Jakarta, LRT Jabodebek, KRL Commuter Line)
    const railLines = (window.TJ_RAIL && window.TJ_RAIL.LINES) || [];
    const railTransferLinks = [];
    for (const line of railLines) {
      const rIdx = routes.length;
      routes.push({
        id: line.id,
        code: line.code || line.ticker || line.id,
        name: line.name,
        mode: line.mode || 'krl',
        color: line.color || '#0057B8',
        textColor: line.textColor || '#111111',
        isRail: true,
        speedKmh: line.speedKmh || 42,
        headwayMin: line.headwayMin || 10,
        fareBase: line.fareBase || 3000,
        farePerKm: line.farePerKm || 400
      });

      const stList = line.stations || [];
      let prevIdx = -1;
      for (let i = 0; i < stList.length; i++) {
        const st = stList[i];
        const nd = addNode(st.id, st.name, st.lat, st.lng, 'rail');
        nd.codes.add(line.code || line.ticker);
        railCoordsMap.set(st.id, { lat: st.lat, lng: st.lng });

        if (Array.isArray(st.transferLinks)) {
          for (const lk of st.transferLinks) {
            railTransferLinks.push({ fromId: st.id, toId: lk.id, distM: lk.walkM || 250, min: lk.min || 4 });
          }
        }

        if (prevIdx >= 0) {
          const prevNd = nodes[prevIdx];
          const distM = haversine(prevNd.lat, prevNd.lng, nd.lat, nd.lng);
          const rideMin = Math.max(1.4, (distM / 1000) / ((line.speedKmh || 42) / 60) + 0.6);
          adj[prevIdx].push({ to: nd.idx, costMin: rideMin, distM, routeIdx: rIdx, isWalk: false });
          adj[nd.idx].push({ to: prevIdx, costMin: rideMin, distM, routeIdx: rIdx, isWalk: false });
        }
        prevIdx = nd.idx;
      }
    }

    // 2. Ingest GTFS Transjakarta Routes (BRT, Integrasi, Jabodetabek, Royaltrans)
    for (const gr of gtfsRoutes) {
      const rIdx = routes.length;
      const hw = gtfsHeadwayInfo(gr.c);
      const speedKmh = gr.k === 'brt' ? 23 : gr.k === 'jabodetabek' ? 26 : 17;
      routes.push({
        id: 'TJ_' + gr.id,
        code: gr.c,
        name: gr.l || ('Koridor ' + gr.c),
        mode: gr.k,
        color: gr.bg || '#0057B8',
        textColor: gr.fg || '#FFFFFF',
        isRail: false,
        speedKmh,
        headwayMin: hw.headway,
        fareBase: hw.fare,
        farePerKm: 0,
        hours: hw.hours
      });

      for (const tr of (gr.t || [])) {
        let prevIdx = -1;
        for (const s of (tr.s || [])) {
          const sid = s[0] || `${s[1]}_${s[2]}_${s[3]}`;
          const nd = addNode(sid, s[1], s[2], s[3], 'bus');
          nd.codes.add(gr.c);
          if (prevIdx >= 0 && prevIdx !== nd.idx) {
            const prevNd = nodes[prevIdx];
            const distM = haversine(prevNd.lat, prevNd.lng, nd.lat, nd.lng);
            if (distM > 15 && distM < 18000) {
              const rideMin = Math.max(1.0, (distM / 1000) / (speedKmh / 60) + 0.45);
              adj[prevIdx].push({ to: nd.idx, costMin: rideMin, distM, routeIdx: rIdx, isWalk: false });
            }
          }
          prevIdx = nd.idx;
        }
      }
    }

    // 3. Explicit Rail Transfer Links
    for (const lk of railTransferLinks) {
      const a = nodeById.get(lk.fromId);
      const b = nodeById.get(lk.toId);
      if (a && b && a.idx !== b.idx) {
        adj[a.idx].push({ to: b.idx, costMin: lk.min, distM: lk.distM, routeIdx: -1, isWalk: true });
        adj[b.idx].push({ to: a.idx, costMin: lk.min, distM: lk.distM, routeIdx: -1, isWalk: true });
      }
    }

    // 4. Spatial Proximity Transfer Links (<= 340m between stops/stations for seamless BRT <-> Rail <-> Feeder transfer)
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const near = nearbyNodeIndices(a.lat, a.lng, 340);
      let added = 0;
      for (const nb of near) {
        if (nb.idx <= i) continue;
        const walkMin = Math.max(1.2, nb.distM / 72);
        adj[i].push({ to: nb.idx, costMin: walkMin, distM: nb.distM, routeIdx: -1, isWalk: true });
        adj[nb.idx].push({ to: i, costMin: walkMin, distM: nb.distM, routeIdx: -1, isWalk: true });
        added++;
        if (added >= 8) break;
      }
    }

    ready = true;
  }

  /* --------------------------------------------------------------------------
     Binary Min-Heap for Fast Multi-Modal Dijkstra (<30 ms in browser)
     -------------------------------------------------------------------------- */
  class MinHeap {
    constructor() { this.a = []; }
    get size() { return this.a.length; }
    push(item) {
      const a = this.a;
      a.push(item);
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[p].cost <= a[i].cost) break;
        [a[p], a[i]] = [a[i], a[p]];
        i = p;
      }
    }
    pop() {
      const a = this.a;
      if (!a.length) return null;
      const top = a[0];
      const last = a.pop();
      if (a.length) {
        a[0] = last;
        let i = 0;
        const n = a.length;
        while (true) {
          let s = i;
          const l = (i << 1) + 1;
          const r = l + 1;
          if (l < n && a[l].cost < a[s].cost) s = l;
          if (r < n && a[r].cost < a[s].cost) s = r;
          if (s === i) break;
          [a[i], a[s]] = [a[s], a[i]];
          i = s;
        }
      }
      return top;
    }
  }

  function runDijkstra(fromPt, toPt, opts) {
    const { transferPenalty = 7.5, railBonus = 0.92, bannedRoute = -1 } = opts || {};
    const directDist = haversine(fromPt.lat, fromPt.lng, toPt.lat, toPt.lng);
    if (directDist < 420) {
      return {
        totalMin: Math.max(2, Math.round(directDist / 75)),
        walkM: Math.round(directDist),
        fareRp: 0,
        transfers: 0,
        legs: [{
          type: 'walk',
          from: fromPt.name,
          to: toPt.name,
          distM: Math.round(directDist),
          min: Math.max(2, Math.round(directDist / 75)),
          pts: [[fromPt.lat, fromPt.lng], [toPt.lat, toPt.lng]]
        }]
      };
    }

    let starts = nearbyNodeIndices(fromPt.lat, fromPt.lng, 1400).slice(0, 14);
    let ends = nearbyNodeIndices(toPt.lat, toPt.lng, 1400).slice(0, 14);
    if (!starts.length) starts = nearbyNodeIndices(fromPt.lat, fromPt.lng, 5000).slice(0, 8);
    if (!ends.length) ends = nearbyNodeIndices(toPt.lat, toPt.lng, 5000).slice(0, 8);
    if (!starts.length || !ends.length) return null;

    const endMap = new Map();
    for (const e of ends) endMap.set(e.idx, e.distM);

    // State key: nodeIdx * 2048 + (routeIdx + 1)
    const best = new Map();
    const prev = new Map();
    const heap = new MinHeap();

    for (const s of starts) {
      const walkMin = Math.max(1, s.distM / 75);
      const key = s.idx * 2048;
      best.set(key, walkMin);
      prev.set(key, { fromKey: -1, nodeIdx: s.idx, routeIdx: -1, walkDistM: s.distM, rideMin: walkMin, isStart: true });
      heap.push({ key, cost: walkMin, nodeIdx: s.idx, routeIdx: -1, transfers: 0 });
    }

    let goalKey = -1;
    let goalCost = Infinity;
    let goalEndDist = 0;

    while (heap.size) {
      const cur = heap.pop();
      if (cur.cost > goalCost) break;
      if (cur.cost > (best.get(cur.key) ?? Infinity)) continue;

      if (endMap.has(cur.nodeIdx)) {
        const endDist = endMap.get(cur.nodeIdx);
        const endWalkMin = Math.max(1, endDist / 75);
        const total = cur.cost + endWalkMin;
        if (total < goalCost) {
          goalCost = total;
          goalKey = cur.key;
          goalEndDist = endDist;
        }
      }

      const edges = adj[cur.nodeIdx];
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (e.routeIdx === bannedRoute && bannedRoute >= 0) continue;

        let stepCost = e.costMin;
        let nextTransfers = cur.transfers;
        if (!e.isWalk) {
          const r = routes[e.routeIdx];
          if (r.isRail) stepCost *= railBonus;
          if (cur.routeIdx !== e.routeIdx) {
            if (cur.routeIdx >= 0) nextTransfers += 1;
            if (nextTransfers > 3) continue;
            const waitMin = Math.min(12, (r.headwayMin || 10) * 0.48);
            stepCost += waitMin + (cur.routeIdx >= 0 ? transferPenalty : 1.5);
          }
        } else {
          // Avoid double consecutive walk hops
          if (cur.routeIdx === -1 && prev.get(cur.key)?.isWalkHop) continue;
          stepCost += 1.0;
        }

        const nCost = cur.cost + stepCost;
        if (nCost >= goalCost) continue;
        const nKey = e.to * 2048 + (e.routeIdx + 1);
        if (nCost < (best.get(nKey) ?? Infinity)) {
          best.set(nKey, nCost);
          prev.set(nKey, {
            fromKey: cur.key,
            nodeIdx: e.to,
            routeIdx: e.routeIdx,
            distM: e.distM,
            rideMin: e.costMin,
            isWalkHop: e.isWalk
          });
          heap.push({ key: nKey, cost: nCost, nodeIdx: e.to, routeIdx: e.routeIdx, transfers: nextTransfers });
        }
      }
    }

    if (goalKey < 0) return null;

    // Reconstruct path
    const chain = [];
    let k = goalKey;
    while (k >= 0) {
      const rec = prev.get(k);
      if (!rec) break;
      chain.push(rec);
      k = rec.fromKey;
    }
    chain.reverse();

    // Group consecutive steps into human-readable legs
    const legs = [];
    const firstNd = nodes[chain[0].nodeIdx];
    const startDist = Math.round(chain[0].walkDistM || 0);
    if (startDist >= 45) {
      legs.push({
        type: 'walk',
        from: fromPt.name,
        to: firstNd.name,
        distM: startDist,
        min: Math.max(1, Math.round(startDist / 75)),
        pts: [[fromPt.lat, fromPt.lng], [firstNd.lat, firstNd.lng]]
      });
    }

    let curLeg = null;
    for (let i = 1; i < chain.length; i++) {
      const step = chain[i];
      const prevNd = nodes[chain[i - 1].nodeIdx];
      const nd = nodes[step.nodeIdx];

      if (step.routeIdx < 0) {
        if (curLeg) { legs.push(curLeg); curLeg = null; }
        const d = Math.round(step.distM || haversine(prevNd.lat, prevNd.lng, nd.lat, nd.lng));
        if (d >= 30) {
          legs.push({
            type: 'walk',
            from: prevNd.name,
            to: nd.name,
            distM: d,
            min: Math.max(1, Math.round(d / 75)),
            pts: [[prevNd.lat, prevNd.lng], [nd.lat, nd.lng]]
          });
        }
      } else {
        if (!curLeg || curLeg.routeIdx !== step.routeIdx) {
          if (curLeg) legs.push(curLeg);
          const r = routes[step.routeIdx];
          curLeg = {
            type: 'transit',
            routeIdx: step.routeIdx,
            routeId: r.id,
            mode: r.mode,
            isRail: r.isRail,
            code: r.code,
            name: r.name,
            color: r.color,
            textColor: r.textColor,
            fromId: prevNd.id,
            toId: nd.id,
            from: prevNd.name,
            to: nd.name,
            stopsCount: 1,
            distM: step.distM,
            min: step.rideMin,
            pts: [[prevNd.lat, prevNd.lng], [nd.lat, nd.lng]]
          };
        } else {
          curLeg.toId = nd.id;
          curLeg.to = nd.name;
          curLeg.stopsCount += 1;
          curLeg.distM += step.distM;
          curLeg.min += step.rideMin;
          curLeg.pts.push([nd.lat, nd.lng]);
        }
      }
    }
    if (curLeg) legs.push(curLeg);

    const lastNd = nodes[chain[chain.length - 1].nodeIdx];
    const endDist = Math.round(goalEndDist);
    if (endDist >= 45) {
      legs.push({
        type: 'walk',
        from: lastNd.name,
        to: toPt.name,
        distM: endDist,
        min: Math.max(1, Math.round(endDist / 75)),
        pts: [[lastNd.lat, lastNd.lng], [toPt.lat, toPt.lng]]
      });
    }

    // Attach real Rail Timetable (WIB) & GTFS headway details + compute totals
    const nowMs = Date.now();
    let totalMin = 0;
    let walkM = 0;
    let fareRp = 0;
    let tjPaid = false;
    let transitCount = 0;

    for (const lg of legs) {
      if (lg.type === 'walk') {
        walkM += lg.distM;
        totalMin += lg.min;
      } else {
        transitCount += 1;
        const r = routes[lg.routeIdx];
        lg.min = Math.max(2, Math.round(lg.min));

        if (r.isRail && railSched) {
          const res = railSched.nextTrips(r.id, lg.fromId, lg.toId, nowMs, { n: 2 });
          if (res.status === 'ok' && res.trips.length) {
            const tr = res.trips[0];
            lg.schedule = {
              kind: 'rail',
              dep: window.TJRailSched.fmtHM(tr.depMin),
              arr: window.TJRailSched.fmtHM(tr.arrMin),
              waitMin: Math.max(0, Math.round(tr.waitMin)),
              rideMin: Math.max(2, Math.round(tr.rideMin)),
              dest: tr.dest
            };
            lg.min = lg.schedule.rideMin;
            totalMin += Math.min(18, lg.schedule.waitMin) + lg.min;
          } else {
            lg.schedule = { kind: 'rail_est', headway: r.headwayMin };
            totalMin += Math.round(r.headwayMin * 0.5) + lg.min;
          }
          const km = lg.distM / 1000;
          fareRp += Math.round((r.fareBase + km * r.farePerKm) / 1000) * 1000;
        } else {
          lg.schedule = { kind: 'gtfs', headway: r.headwayMin, hours: r.hours || '05:00-22:00' };
          totalMin += Math.round(r.headwayMin * 0.45) + lg.min;
          if (!tjPaid || r.fareBase > 3500) {
            fareRp += r.fareBase;
            if (r.fareBase <= 3500) tjPaid = true;
          }
        }
      }
    }

    return {
      totalMin: Math.max(3, Math.round(totalMin)),
      walkM: Math.round(walkM),
      fareRp,
      transfers: Math.max(0, transitCount - 1),
      legs
    };
  }

  function planMultiOptions(fromPt, toPt) {
    const p1 = runDijkstra(fromPt, toPt, { transferPenalty: 7.5, railBonus: 0.9 });
    if (!p1) return [];
    const results = [Object.assign({ labelKey: 'fastest' }, p1)];

    // Try alternative by banning primary transit leg of p1
    const firstTransit = p1.legs.find((l) => l.type === 'transit');
    if (firstTransit) {
      const p2 = runDijkstra(fromPt, toPt, { transferPenalty: 10, railBonus: 0.95, bannedRoute: firstTransit.routeIdx });
      if (p2 && p2.totalMin <= p1.totalMin * 1.65) {
        const sig1 = p1.legs.filter((l) => l.type === 'transit').map((l) => l.code).join('>');
        const sig2 = p2.legs.filter((l) => l.type === 'transit').map((l) => l.code).join('>');
        if (sig2 && sig2 !== sig1) {
          results.push(Object.assign({ labelKey: p2.transfers < p1.transfers ? 'fewest' : 'alt' }, p2));
        }
      }
    }
    return results;
  }

  /* --------------------------------------------------------------------------
     OSM (Photon + Nominatim) + Local GTFS & Rail Search
     -------------------------------------------------------------------------- */
  let searchSeq = 0;
  async function searchPlaces(query) {
    const q = (query || '').trim();
    if (q.length < 2) return [];
    const seq = ++searchSeq;
    const ql = q.toLowerCase();

    // 1. Local GTFS & Rail stops (instant)
    const localHits = [];
    const seenName = new Set();
    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i];
      const nl = nd.name.toLowerCase();
      if (!nl.includes(ql)) continue;
      if (seenName.has(nl)) continue;
      seenName.add(nl);
      const starts = nl.startsWith(ql) ? 0 : 1;
      const prio = nd.kind === 'rail' ? 0 : 1;
      localHits.push({
        name: nd.name,
        lat: nd.lat,
        lng: nd.lng,
        kind: nd.kind,
        codes: Array.from(nd.codes).slice(0, 3),
        score: starts * 10 + prio * 2 + nd.name.length * 0.01
      });
    }
    localHits.sort((a, b) => a.score - b.score);
    const merged = localHits.slice(0, 5);

    // 2. Live OSM Search via Photon (Jabodetabek bbox) with Nominatim fallback
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3200);
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&bbox=106.55,-6.50,107.15,-6.05&limit=5`;
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (seq !== searchSeq) return merged;
      if (res.ok) {
        const data = await res.json();
        for (const feat of (data.features || [])) {
          const pr = feat.properties || {};
          const c = feat.geometry && feat.geometry.coordinates;
          if (!c || c.length < 2) continue;
          const nm = pr.name || pr.street || pr.district;
          if (!nm || seenName.has(nm.toLowerCase())) continue;
          seenName.add(nm.toLowerCase());
          const sub = [pr.district || pr.locality, pr.city || pr.state].filter(Boolean).join(', ');
          merged.push({
            name: nm,
            sub,
            lat: c[1],
            lng: c[0],
            kind: 'osm',
            codes: []
          });
        }
      }
    } catch (e) {
      // Fallback to Nominatim if Photon blocked
      try {
        const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&viewbox=106.55,-6.05,107.15,-6.50&bounded=1&limit=4&q=${encodeURIComponent(q)}`;
        const r2 = await fetch(nomUrl);
        if (r2.ok && seq === searchSeq) {
          const arr = await r2.json();
          for (const item of arr) {
            const nm = (item.display_name || '').split(',')[0].trim();
            if (!nm || seenName.has(nm.toLowerCase())) continue;
            seenName.add(nm.toLowerCase());
            merged.push({
              name: nm,
              sub: (item.display_name || '').split(',').slice(1, 3).join(',').trim(),
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
              kind: 'osm',
              codes: []
            });
          }
        }
      } catch (e2) {}
    }

    return merged.slice(0, 8);
  }

  /* --------------------------------------------------------------------------
     Leaflet Map + Timetable Scheduled Trains Overlay (No Live GPS Server)
     -------------------------------------------------------------------------- */
  function setBasemap(dark) {
    isDark = !!dark;
    const mapEl = document.getElementById('demo-map');
    if (mapEl) mapEl.classList.toggle('is-dark-map', isDark);
    if (!map || !window.L) return;
    if (!tileLayer) {
      tileLayer = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);
    }
    if (lastPlans.length) {
      renderPlanOnMap(lastPlans[selectedPlanIdx] || lastPlans[0]);
    }
  }

  function drawRailBaseTracks() {
    if (!map || !railBaseGroup || !window.L) return;
    railBaseGroup.clearLayers();
    const lines = (window.TJ_RAIL && window.TJ_RAIL.LINES) || [];
    for (const line of lines) {
      const pts = (line.stations || []).map((s) => [s.lat, s.lng]);
      if (pts.length >= 2) {
        window.L.polyline(pts, {
          color: line.color || '#0057B8',
          weight: 2.5,
          opacity: 0.35,
          interactive: false
        }).addTo(railBaseGroup);
      }
    }
  }

  function updateScheduledTrains() {
    if (!map || !trainLayerGroup || !railSched || !window.L) return;
    trainLayerGroup.clearLayers();
    const nowMs = Date.now();
    const lines = (window.TJ_RAIL && window.TJ_RAIL.LINES) || [];
    let count = 0;

    for (const line of lines) {
      const active = railSched.activeTrains(line.id, nowMs, (id) => railCoordsMap.get(id));
      for (const tr of active) {
        if (!tr.lat || !tr.lng) continue;
        count++;
        window.L.circleMarker([tr.lat, tr.lng], {
          radius: 4.5,
          color: '#111111',
          weight: 1.5,
          fillColor: line.color || '#FFD23F',
          fillOpacity: 0.95
        })
          .bindTooltip(`${line.code} → ${tr.dest || line.name}`, { direction: 'top', offset: [0, -5] })
          .addTo(trainLayerGroup);
      }
    }

    const statEl = document.getElementById('demo-sched-stat');
    if (statEl) {
      statEl.textContent = count > 0
        ? `${count} ${t('trainsOnTrack')} (WIB)`
        : t('ready');
    }
  }

  function renderPlanOnMap(plan) {
    if (!map || !routeLayerGroup || !window.L) return;
    routeLayerGroup.clearLayers();
    if (!plan || !plan.legs || !plan.legs.length) return;

    const allPts = [];
    for (const lg of plan.legs) {
      if (!lg.pts || lg.pts.length < 2) continue;
      for (const p of lg.pts) allPts.push(p);

      if (lg.type === 'walk') {
        window.L.polyline(lg.pts, {
          color: isDark ? '#F2EDE3' : '#111111',
          weight: 4,
          dashArray: '6 8',
          opacity: 0.85
        }).addTo(routeLayerGroup);
      } else {
        // Bold outline + inner corridor color
        window.L.polyline(lg.pts, { color: '#111111', weight: 8, opacity: 0.85 }).addTo(routeLayerGroup);
        window.L.polyline(lg.pts, { color: lg.color || '#0057B8', weight: 5, opacity: 1 }).addTo(routeLayerGroup);

        const startP = lg.pts[0];
        const endP = lg.pts[lg.pts.length - 1];
        window.L.circleMarker(startP, { radius: 6, color: '#111111', weight: 2, fillColor: '#FFD23F', fillOpacity: 1 })
          .bindTooltip(`${lg.code}: ${lg.from}`).addTo(routeLayerGroup);
        window.L.circleMarker(endP, { radius: 6, color: '#111111', weight: 2, fillColor: '#FFFFFF', fillOpacity: 1 })
          .bindTooltip(`${lg.code}: ${lg.to}`).addTo(routeLayerGroup);
      }
    }

    if (originPt) {
      window.L.circleMarker([originPt.lat, originPt.lng], {
        radius: 8, color: '#111111', weight: 2.5, fillColor: '#16A34A', fillOpacity: 1
      }).bindTooltip(originPt.name).addTo(routeLayerGroup);
    }
    if (destPt) {
      window.L.circleMarker([destPt.lat, destPt.lng], {
        radius: 8, color: '#111111', weight: 2.5, fillColor: '#E5484D', fillOpacity: 1
      }).bindTooltip(destPt.name).addTo(routeLayerGroup);
    }

    if (allPts.length >= 2) {
      map.fitBounds(window.L.latLngBounds(allPts), { padding: [36, 36], maxZoom: 15 });
    }
  }

  /* --------------------------------------------------------------------------
     UI Rendering & Interaction Wiring
     -------------------------------------------------------------------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function renderPlanResults() {
    const outEl = document.getElementById('demo-results');
    if (!outEl) return;

    if (!lastPlans.length) {
      outEl.innerHTML = `<div class="demo-empty">${esc(t('noRoute'))}</div>`;
      if (routeLayerGroup) routeLayerGroup.clearLayers();
      return;
    }

    const plan = lastPlans[selectedPlanIdx] || lastPlans[0];
    renderPlanOnMap(plan);

    let tabsHtml = '';
    if (lastPlans.length > 1) {
      tabsHtml = '<div class="demo-opt-tabs" role="tablist">';
      lastPlans.forEach((p, idx) => {
        tabsHtml += `<button type="button" class="demo-opt-tab" data-plan-idx="${idx}" aria-selected="${idx === selectedPlanIdx}">
          <span>${esc(t(p.labelKey))}</span>
          <strong>${p.totalMin} ${esc(t('min'))}</strong>
        </button>`;
      });
      tabsHtml += '</div>';
    }

    const fareStr = plan.fareRp > 0 ? 'Rp ' + plan.fareRp.toLocaleString('id-ID') : 'Rp 0';
    const xferWord = lang === 'en' ? (plan.transfers === 1 ? 'transfer' : 'transfers') : t('transfer');
    const xferStr = plan.transfers === 0 ? t('direct') : `${plan.transfers} ${xferWord}`;

    const legsHtml = plan.legs.map((lg) => {
      if (lg.type === 'walk') {
        return `<li class="demo-leg is-walk">
          <span class="leg-badge is-walk">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="m9 20 2-6 3 2v4M13 11l-2.5 1L9 15"/></svg>
          </span>
          <div class="leg-info">
            <strong>${esc(t('walk'))} ${lg.distM} m (${lg.min} ${esc(t('min'))})</strong>
            <span>${esc(lg.from)} &rarr; ${esc(lg.to)}</span>
          </div>
        </li>`;
      }

      let schedLine = '';
      if (lg.schedule) {
        if (lg.schedule.kind === 'rail') {
          schedLine = `${esc(t('depart'))} ${esc(lg.schedule.dep)} WIB &rarr; ${esc(t('arrive'))} ${esc(lg.schedule.arr)} WIB`;
        } else if (lg.schedule.kind === 'rail_est') {
          schedLine = `${esc(t('every'))} ~${lg.schedule.headway} ${esc(t('min'))}`;
        } else if (lg.schedule.kind === 'gtfs') {
          schedLine = `${esc(t('gtfsHeadway'))} ${esc(lg.schedule.hours)} (${esc(t('every'))} ~${lg.schedule.headway} ${esc(t('min'))})`;
        }
      }

      const stopWord = lang === 'en' ? (lg.stopsCount === 1 ? 'stop' : 'stops') : t('stops');
      const bgStyle = `background:${esc(lg.color)};color:${esc(lg.textColor)};`;
      return `<li class="demo-leg">
        <span class="leg-badge" style="${bgStyle}">${esc(lg.code)}</span>
        <div class="leg-info">
          <strong>${esc(lg.from)} &rarr; ${esc(lg.to)}</strong>
          <span>${esc(lg.name)} (${lg.stopsCount} ${esc(stopWord)}, ${lg.min} ${esc(t('min'))})</span>
          ${schedLine ? `<small class="leg-sched">${schedLine}</small>` : ''}
        </div>
      </li>`;
    }).join('');

    outEl.innerHTML = `
      ${tabsHtml}
      <div class="demo-summary">
        <div>
          <strong class="demo-total-min">${plan.totalMin} ${esc(t('min'))}</strong>
          <span>${esc(xferStr)}, ${esc(t('walk'))} ${plan.walkM} m</span>
        </div>
        <span class="demo-fare">${esc(t('estFare'))} ${esc(fareStr)}</span>
      </div>
      <ol class="demo-legs">${legsHtml}</ol>
    `;

    outEl.querySelectorAll('[data-plan-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPlanIdx = Number(btn.dataset.planIdx) || 0;
        renderPlanResults();
      });
    });
  }

  function runRouteNow() {
    if (!ready || !originPt || !destPt) return;
    selectedPlanIdx = 0;
    lastPlans = planMultiOptions(originPt, destPt);
    renderPlanResults();
  }

  function wireSearchInput(inputId, listId, onPick) {
    const inp = document.getElementById(inputId);
    const list = document.getElementById(listId);
    if (!inp || !list) return;
    let timer = null;

    inp.addEventListener('input', () => {
      clearTimeout(timer);
      const q = inp.value.trim();
      if (q.length < 2) {
        list.innerHTML = '';
        list.hidden = true;
        return;
      }
      list.innerHTML = `<div class="demo-ac-status">${esc(t('searching'))}</div>`;
      list.hidden = false;
      timer = setTimeout(async () => {
        const hits = await searchPlaces(q);
        if (!hits.length) {
          list.innerHTML = '';
          list.hidden = true;
          return;
        }
        list.innerHTML = hits.map((h, i) => {
          const tag = h.kind === 'rail' ? t('railTag') : h.kind === 'bus' ? t('busTag') : t('osmTag');
          const sub = h.codes && h.codes.length ? h.codes.join(', ') : (h.sub || '');
          return `<button type="button" class="demo-ac-item" data-i="${i}">
            <span class="demo-ac-name">${esc(h.name)}</span>
            <span class="demo-ac-meta">${esc(tag)}${sub ? ' (' + esc(sub) + ')' : ''}</span>
          </button>`;
        }).join('');
        list.querySelectorAll('.demo-ac-item').forEach((btn, idx) => {
          btn.addEventListener('click', () => {
            const pick = hits[idx];
            inp.value = pick.name;
            list.innerHTML = '';
            list.hidden = true;
            onPick(pick);
          });
        });
      }, 260);
    });

    document.addEventListener('click', (e) => {
      if (!list.contains(e.target) && e.target !== inp) {
        list.hidden = true;
      }
    });
  }

  async function initDemo() {
    const mapEl = document.getElementById('demo-map');
    if (!mapEl) return;

    const statEl = document.getElementById('demo-sched-stat');
    if (statEl) statEl.textContent = t('loading');

    if (window.L) {
      map = window.L.map(mapEl, {
        center: [-6.2015, 106.8228],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: false
      });
      setBasemap(isDark);
      railBaseGroup = window.L.layerGroup().addTo(map);
      trainLayerGroup = window.L.layerGroup().addTo(map);
      routeLayerGroup = window.L.layerGroup().addTo(map);
    }

    await loadTransitData();
    drawRailBaseTracks();
    updateScheduledTrains();
    clearInterval(trainTimer);
    trainTimer = setInterval(updateScheduledTrains, 15000);

    // Wire autocomplete inputs
    wireSearchInput('demo-from', 'demo-from-list', (pick) => {
      originPt = pick;
      if (destPt) runRouteNow();
    });
    wireSearchInput('demo-to', 'demo-to-list', (pick) => {
      destPt = pick;
      if (originPt) runRouteNow();
    });

    const swapBtn = document.getElementById('demo-swap');
    if (swapBtn) {
      swapBtn.addEventListener('click', () => {
        const tmp = originPt; originPt = destPt; destPt = tmp;
        const fInp = document.getElementById('demo-from');
        const tInp = document.getElementById('demo-to');
        if (fInp) fInp.value = originPt ? originPt.name : '';
        if (tInp) tInp.value = destPt ? destPt.name : '';
        if (originPt && destPt) runRouteNow();
      });
    }

    const gpsBtn = document.getElementById('demo-gps');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            originPt = { name: t('myLoc'), lat: pos.coords.latitude, lng: pos.coords.longitude };
            const fInp = document.getElementById('demo-from');
            if (fInp) fInp.value = originPt.name;
            if (destPt) runRouteNow();
          },
          () => {
            const outEl = document.getElementById('demo-results');
            if (outEl) outEl.innerHTML = `<div class="demo-empty">${esc(t('locFail'))}</div>`;
          },
          { timeout: 6500 }
        );
      });
    }

    // Preset trips so visitor sees GTFS + Rail timetable routing immediately
    const PRESETS = {
      blokm_monas: [
        { name: 'Blok M', lat: -6.24322, lng: 106.80172 },
        { name: 'Monumen Nasional', lat: -6.17625, lng: 106.82286 }
      ],
      manggarai_hi: [
        { name: 'Stasiun Manggarai', lat: -6.2099, lng: 106.8502 },
        { name: 'Bundaran HI Astra', lat: -6.19305, lng: 106.82301 }
      ],
      lebak_dukuh: [
        { name: 'Stasiun MRT Lebak Bulus', lat: -6.2894, lng: 106.7749 },
        { name: 'Dukuh Atas', lat: -6.20079, lng: 106.82284 }
      ]
    };

    function applyPreset(key) {
      const pair = PRESETS[key];
      if (!pair) return;
      originPt = pair[0];
      destPt = pair[1];
      const fInp = document.getElementById('demo-from');
      const tInp = document.getElementById('demo-to');
      if (fInp) fInp.value = originPt.name;
      if (tInp) tInp.value = destPt.name;
      runRouteNow();
    }

    document.querySelectorAll('[data-demo-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.demoPreset));
    });

    // Load default preset right away so map & route panel are alive on arrival!
    applyPreset('lebak_dukuh');
  }

  window.TipsynDemo = {
    init: initDemo,
    setLang: (nextLang) => {
      lang = nextLang === 'en' ? 'en' : 'id';
      if (ready) {
        updateScheduledTrains();
        if (lastPlans.length) renderPlanResults();
      }
    },
    setDark: (dark) => setBasemap(dark)
  };
})();
