/* Mine Logic — pembuat papan tanpa tebakan & pemecah logika.
   Papan Pemula, Sedang, dan Sulit nomor 1–15 memakai seed yang sama dengan Arena Logika,
   jadi papannya identik dan progres dari Arena bisa dipindahkan. */
(function (root) {
  'use strict';
  function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return (h >>> 0) || 1; }
  function rng(seed) { let a = typeof seed === 'number' ? seed >>> 0 : hashStr(String(seed)); return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nb8(i, w, h) { const r = (i / w) | 0, c = i % w, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < h && cc >= 0 && cc < w) o.push(rr * w + cc); } return o; }

  function mineSolve(w, h, mines, start, stopAtFirst) {
    const N = w * h, isM = new Uint8Array(N); mines.forEach((m) => (isM[m] = 1));
    const num = new Uint8Array(N); for (let i = 0; i < N; i++) if (!isM[i]) num[i] = nb8(i, w, h).filter((j) => isM[j]).length;
    const st = new Uint8Array(N); // 0 tertutup, 1 terbuka, 2 bendera
    const steps = [];
    function open(i) { const q = [i]; while (q.length) { const x = q.pop(); if (st[x]) continue; st[x] = 1; if (num[x] === 0) for (const y of nb8(x, w, h)) if (!st[y]) q.push(y); } }
    return { isM, num, st, open, run };
    function run(fromState) {
      if (fromState) st.set(fromState); else open(start);
      let safeLeft = 0; const total = N - mines.length;
      let progress = true;
      while (progress) {
        progress = false;
        const cons = [];
        for (let i = 0; i < N; i++) {
          if (st[i] !== 1 || !num[i]) continue;
          const nb = nb8(i, w, h); const U = nb.filter((j) => st[j] === 0); if (!U.length) continue;
          const need = num[i] - nb.filter((j) => st[j] === 2).length;
          if (need === 0) { steps.push({ kind: 'safe', cells: U, from: i, why: `Angka ${num[i]} ini sudah punya ${num[i]} bendera di sekitarnya, jadi sel tertutup lainnya aman.` }); if (stopAtFirst) return steps; U.forEach(open); progress = true; continue; }
          if (need === U.length) { steps.push({ kind: 'mine', cells: U, from: i, why: `Angka ${num[i]} ini hanya punya ${U.length} sel tertutup lagi, jadi semuanya pasti ranjau.` }); if (stopAtFirst) return steps; U.forEach((j) => (st[j] = 2)); progress = true; continue; }
          cons.push({ i, U, need });
        }
        if (progress) continue;
        // aturan himpunan bagian
        outer: for (const a of cons) for (const b of cons) {
          if (a === b || a.U.length >= b.U.length) continue;
          if (!a.U.every((x) => b.U.includes(x))) continue;
          const diff = b.U.filter((x) => !a.U.includes(x)), d = b.need - a.need;
          if (d === 0) { steps.push({ kind: 'safe', cells: diff, from: b.i, why: `Bandingkan dua angka yang bertetangga: ranjau angka ${num[b.i]} sudah pasti ada di sel yang juga milik angka ${num[a.i]}, jadi sel sisanya aman.` }); if (stopAtFirst) return steps; diff.forEach(open); progress = true; break outer; }
          if (d === diff.length) { steps.push({ kind: 'mine', cells: diff, from: b.i, why: `Bandingkan dua angka yang bertetangga: angka ${num[b.i]} butuh ${d} ranjau lagi di luar wilayah angka ${num[a.i]}, dan hanya ada ${d} sel di sana.` }); if (stopAtFirst) return steps; diff.forEach((j) => (st[j] = 2)); progress = true; break outer; }
        }
        if (progress) continue;
        const closed = []; let flags = 0; for (let i = 0; i < N; i++) { if (st[i] === 0) closed.push(i); else if (st[i] === 2) flags++; }
        const left = mines.length - flags;
        if (closed.length && left === 0) { steps.push({ kind: 'safe', cells: closed, why: 'Semua ranjau sudah ditandai, jadi sisa sel aman.' }); if (stopAtFirst) return steps; closed.forEach(open); progress = true; }
        else if (closed.length && left === closed.length) { steps.push({ kind: 'mine', cells: closed, why: 'Jumlah sel tertutup sama dengan sisa ranjau.' }); if (stopAtFirst) return steps; closed.forEach((j) => (st[j] = 2)); progress = true; }
      }
      for (let i = 0; i < N; i++) if (st[i] === 1) safeLeft++;
      return safeLeft === total ? true : false;
    }
  }

  const TIERS = [
    { id: 'pemula', name: 'Pemula', label: '8×8', w: 8, h: 8, m: 10, count: 30 },
    { id: 'sedang', name: 'Sedang', label: '10×10', w: 10, h: 10, m: 17, count: 30 },
    { id: 'sulit', name: 'Sulit', label: '12×12', w: 12, h: 12, m: 26, count: 30 },
    { id: 'ahli', name: 'Ahli', label: '16×16', w: 16, h: 16, m: 40, count: 30 }
  ];
  const TOTAL = TIERS.reduce((a, t) => a + t.count, 0);
  function tierOf(level) { let from = 0; for (let i = 0; i < TIERS.length; i++) { const t = TIERS[i]; if (level < from + t.count) return { tier: t, ti: i, idx: level - from, from }; from += t.count; } return { tier: TIERS[3], ti: 3, idx: 29, from: 90 }; }
  // Nomor level Arena (0–44) untuk papan yang identik, atau -1
  function arenaLevel(level) { const { ti, idx } = tierOf(level); return ti < 3 && idx < 15 ? ti * 15 + idx : -1; }
  function generate(w, h, m0, seedBase) {
    let m = m0;
    for (let att = 0; att < 600; att++) {
      if (att && att % 200 === 0) m--;
      const r = rng(`${seedBase}-${att}`); const N = w * h;
      const start = Math.floor(h / 2 - 1 + r() * 2) * w + Math.floor(w / 2 - 1 + r() * 2);
      const ban = new Set([start, ...nb8(start, w, h)]);
      const cand = shuffle([...Array(N).keys()].filter((i) => !ban.has(i)), r);
      const mines = cand.slice(0, m).sort((a, b) => a - b);
      const sv = mineSolve(w, h, mines, start); if (sv.run() === true) return { w, h, mines, start };
    }
    return null;
  }
  const cache = {};
  function level(lv) {
    if (cache[lv]) return cache[lv];
    const { tier, ti, idx } = tierOf(lv), a = arenaLevel(lv);
    const p = generate(tier.w, tier.h, tier.m, a >= 0 ? `mine-${a}` : `mine-s${ti}-${idx}`); p.size = tier.label;
    return (cache[lv] = p);
  }
  function daily(key) { const p = generate(10, 10, 17, 'mined-' + key); p.size = '10×10'; return p; }
  function random(seed, w = 8, m = 10) { const p = generate(w, w, m, seed); p.size = `${w}×${w}`; return p; }
  // Info papan: angka & ranjau
  function info(p) { const s = mineSolve(p.w, p.h, p.mines, p.start); return { num: Array.from(s.num), isM: Array.from(s.isM) }; }
  function startState(p, num) { const N = p.w * p.h, st = new Array(N).fill(0), q = [p.start]; while (q.length) { const x = q.pop(); if (st[x]) continue; st[x] = 1; if (!num[x]) for (const y of nb8(x, p.w, p.h)) if (!st[y]) q.push(y); } return st; }
  // Langkah logika berikutnya dari keadaan sekarang
  function nextStep(p, st) { const sv = mineSolve(p.w, p.h, p.mines, p.start, true); const s = sv.run(Uint8Array.from(st)); return Array.isArray(s) && s.length ? s[0] : null; }

  const api = { TIERS, TOTAL, tierOf, arenaLevel, level, daily, random, info, startState, nextStep, nb8, rng, hashStr };
  root.MineEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
