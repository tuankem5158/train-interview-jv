/* Chat nhanh: phần lõi không phụ thuộc Vue.
   - keys(q): rút 5-6 "ý chính" từ đáp án mẫu (từ hiếm trong kho đáp án = quan trọng)
   - score(q, text): chấm theo số ý chính bạn nhắc tới (khớp theo gốc từ, nên inject ~ injection)
   - quiz(card, pool, dir): tạo câu trắc nghiệm 4 đáp án (ưu tiên đáp án nhiễu cùng nhóm) */
window.CHAT = (function () {
  const STOP = new Set(('a an the and or but if then so of to in on at for from by with without as is are was were be been being am do does did done have has had i you he she it we they me my our your their its his her ' +
    'this that these those there here not no yes can could would should will shall may might must also very just more most much many some any all each every other another such than too into out up down over under about after before ' +
    'when while because which who whom what why how use used using like get got make made take takes one two let us them him then now so still even only own same per way ways thing things example examples often usually sometimes always ' +
    'first second next last well good bad big small new old long short high low right need needs needed want wants know knows think look looks see sees say says tell give gives find finds put keep keeps start starts end ends fine back nothing something anything everything quite really actually maybe sure okay part parts person people time times day days work works working help helps improve improves ' +
    'we\'re i\'m it\'s don\'t doesn\'t can\'t won\'t isn\'t aren\'t didn\'t').split(/\s+/));
  const tok = (s) => (s || '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9'+#.\s]/g, ' ').replace(/\.(?=\s|$)/g, ' ').split(/\s+/).map(w => w.replace(/^['.]+|['.]+$/g, '')).filter(Boolean);
  const stem = (w) => { w = w.replace(/'s$/, ''); if (w.length > 5) w = w.replace(/(ing|ed|es|ly|s)$/, ''); else if (w.length > 3) w = w.replace(/s$/, ''); return w; };
  const same = (a, b) => {
    if (a === b) return true;
    const m = Math.min(a.length, b.length); if (m < 4) return false;
    let p = 0; while (p < m && a[p] === b[p]) p++;
    return p >= Math.max(4, m - 1);
  };
  const NUMW = { '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '10': 'ten', '20': 'twenty' };

  let DF = null, N = 0;
  function buildDF() {
    DF = new Map(); N = 0;
    Object.values(ANS).forEach(t => { N++; new Set(tok(t).map(stem)).forEach(s => DF.set(s, (DF.get(s) || 0) + 1)); });
  }
  const cache = new Map();
  function keys(q) {
    if (cache.has(q)) return cache.get(q);
    if (!DF) buildDF();
    const full = ANS[q] || '', short = (window.ANS_SHORT || {})[q] || '';
    const qs = new Set(tok(q).map(stem)), sh = new Set(tok(short).map(stem));
    const seen = new Map(); // stem -> {w, score}
    tok(full + ' ' + short).forEach((w, i) => {
      if (STOP.has(w) || w.length < 3) return;
      const s = stem(w); if (STOP.has(s) || qs.has(s)) return;
      const idf = Math.log((N + 1) / ((DF.get(s) || 1) + 0.5));
      const sc = idf * (sh.has(s) ? 1.5 : 1);
      const cur = seen.get(s);
      if (!cur) seen.set(s, { w, s, sc: sc + 0.35 / (1 + i * 0.05) }); else cur.sc += 0.25; // lặp lại = quan trọng hơn chút
    });
    const out = [...seen.values()].sort((a, b) => b.sc - a.sc).slice(0, 6);
    cache.set(q, out);
    return out;
  }
  function score(q, text) {
    const ks = keys(q);
    const have = tok(text).map(stem);
    const hit = ks.map(k => ({ w: k.w, hit: have.some(h => same(h, k.s) || NUMW[h] === k.s || NUMW[k.s] === h) }));
    const n = hit.filter(x => x.hit).length;
    const need = Math.max(2, Math.ceil(ks.length * 0.6)); // nói đủ ~60% ý chính là đạt tối đa
    const r = Math.min(1, n / need);
    const words = tok(text).length;
    const stars = n === 0 ? 0 : r >= 0.99 ? 3 : r >= 0.5 ? 2 : 1;
    return { keys: hit, hit: n, total: ks.length, need, ratio: r, stars, words };
  }

  /* ---- trắc nghiệm từ vựng ---- */
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const POOLS = {
    all: { n: 'Tất cả', f: () => true },
    tech: { n: 'Kỹ thuật', f: c => /^4\./.test(c.group) },
    talk: { n: 'Câu giao tiếp', f: c => c.kind === 'rescue' || c.kind === 'frame' },
    it30: { n: 'IT 30 ngày', f: c => c.level === 'IT' },
    A2: { n: 'A2', f: c => c.level === 'A2' },
    B1: { n: 'B1', f: c => c.level === 'B1' },
    B2: { n: 'B2', f: c => c.level === 'B2' },
  };
  const okCard = (c) => ['word', 'rescue', 'verb'].includes(c.kind) && c.en && c.vi && c.en.length < 90 && c.vi.length < 110;
  function cards(pool) { const f = (POOLS[pool] || POOLS.all).f; const a = (window.VOCAB || []).filter(c => okCard(c) && f(c)); return a.length >= 8 ? a : (window.VOCAB || []).filter(okCard); }
  function quiz(card, pool, dir) {
    const all = cards(pool);
    const side = dir === 'vi2en' ? 'en' : 'vi', ask = dir === 'vi2en' ? 'vi' : 'en';
    const bad = new Set([card[side].toLowerCase()]);
    const near = shuffle(all.filter(c => c.id !== card.id && c.group === card.group));
    const far = shuffle(all.filter(c => c.id !== card.id && c.group !== card.group));
    const opts = [];
    for (const c of [...near, ...far]) {
      const t = c[side]; const k = t.toLowerCase();
      if (bad.has(k) || c[ask].toLowerCase() === card[ask].toLowerCase()) continue;
      bad.add(k); opts.push({ t, id: c.id, ok: false });
      if (opts.length >= 3) break;
    }
    opts.push({ t: card[side], id: card.id, ok: true });
    return { card, dir, opts: shuffle(opts), prompt: card[ask] };
  }
  /* bộ rút từ không lặp, ưu tiên từ đang yếu (tháng trước sai) */
  function deck(pool, weak) {
    const all = cards(pool);
    const w = all.filter(c => weak && weak[c.id]); const r = all.filter(c => !(weak && weak[c.id]));
    return [...shuffle(w), ...shuffle(r)].slice(0, Math.max(40, w.length));
  }
  const IV = {
    all: { n: 'Tất cả', f: () => true },
    c30: { n: 'Case 30 ngày', f: q => q.g === 'c30' },
    tech: { n: 'Kỹ thuật', f: q => q.g === 'tech' || (!q.g && ['def', 'cmp', 'how', 'why', 'design', 'choose', 'follow'].includes(q.t)) },
    lead: { n: 'Team Lead', f: q => q.g === 'lead' },
    beh: { n: 'Kinh nghiệm & hành vi', f: q => ['beh', 'story', 'exp', 'hyp'].includes(q.t) },
  };
  function ivPool(pool, done, weak) {
    const f = (IV[pool] || IV.all).f;
    const qs = (window.QUESTIONS || []).filter(q => ANS[q.q] && f(q));
    const fresh = qs.filter(q => !done[q.q]), w = qs.filter(q => weak[q.q]);
    const rest = qs.filter(q => done[q.q] && !weak[q.q]);
    // câu chưa làm trước, câu yếu xen vào, câu đã tốt để cuối
    return [...shuffle(fresh), ...shuffle(w), ...shuffle(rest)];
  }

  /* ---- Hỏi Alex: tìm chủ đề trong kho kiến thức (cheat sheet + câu hỏi phỏng vấn), không cần AI bên ngoài ---- */
  const VSTOP = new Set('la gi the nao va cua co khong de cho nhu lam sao tai vi mot cac nay kia duoc o trong khi thi ma hay hoac voi tu den ve ra vao len xuong khac nhau giua cai nhung do ban toi minh anh em hoi giai thich noi biet giup muon can phai se da dang roi cung nua rat qua thuc su thay ai bao gom dung nghia y la sao nhi ha a oi ne'.split(' '));
  const fold = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const ktok = (s) => fold(s).replace(/[^a-z0-9+#\s]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && !STOP.has(w) && !VSTOP.has(w)).map(stem);
  let KBD = null, POST = null, VOC = null;
  function kbDocs() {
    if (KBD) return KBD; KBD = [];
    (window.KB || []).concat(window.KB_EXTRA || []).forEach(sec => sec.items.forEach(it => KBD.push({ id: 'cs' + it.n, sec: sec.t, secId: sec.id, q: it.q, a: it.a, v: it.v, e: it.e, pts: it.pts || [], code: it.code, fu: it.fu, full: it.a, src: 'cs' })));
    const seen = new Set(KBD.map(d => d.q.toLowerCase()));
    (window.QUESTIONS || []).forEach((x, i) => {
      const full = (typeof ANS !== 'undefined' ? ANS : {})[x.q]; if (!full || seen.has(x.q.toLowerCase())) return;
      KBD.push({ id: 'qa' + i, sec: 'Hỏi đáp phỏng vấn', secId: 'qa', q: x.q, a: (window.ANS_SHORT || {})[x.q] || full, full, v: (window.ANS_VI || {})[x.q] || '', e: '', pts: [], code: null, fu: '', src: 'qa', t: x.t });
    });
    KBD.forEach(d => { // đăng ký đáp án để chế độ "Kiểm tra tôi" chấm được
      if (typeof ANS !== 'undefined' && !ANS[d.q]) ANS[d.q] = d.full + ' ' + d.pts.join(' ');
      const W = window; W.ANS_SHORT = W.ANS_SHORT || {}; W.ANS_VI = W.ANS_VI || {};
      if (!W.ANS_SHORT[d.q]) W.ANS_SHORT[d.q] = d.a; if (!W.ANS_VI[d.q] && d.v) W.ANS_VI[d.q] = d.v;
    });
    return KBD;
  }
  const KB_GROUPS = [
    { id: 'core', n: 'Java Core', ids: ['core', 'jx'] },
    { id: 'spring', n: 'Spring', ids: ['spring', 'anno', 'rest', 'data', 'sec'] },
    { id: 'boot', n: 'Spring Boot', ids: ['boot', 'sx'] },
    { id: 'sys', n: 'Hệ thống và Lead', ids: ['arch', 'test', 'devops', 'lead', 'base'] },
    { id: 'qa', n: 'Hỏi đáp phỏng vấn', ids: ['qa'] },
  ];
  function kbGroup(id) { const g = KB_GROUPS.find(x => x.id === id); return g ? kbDocs().filter(d => g.ids.includes(d.secId)) : []; }
  function kbSuggest(n) { const ids = ['core', 'jx', 'spring', 'anno', 'boot', 'sx', 'data']; return shuffle(kbDocs().filter(d => ids.includes(d.secId))).slice(0, n || 6).map(d => ({ label: d.q.length > 64 ? d.q.slice(0, 61) + '…' : d.q, q: d.q })); }
  function kbIndex() {
    if (POST) return; const docs = kbDocs(); POST = new Map();
    const F = [['q', 5], ['sec', 1], ['a', 2], ['v', 2], ['e', 1], ['fu', 1]];
    docs.forEach((d, i) => {
      const tw = new Map(); const add = (txt, w) => { const c = new Map(); ktok(txt).forEach(t => c.set(t, (c.get(t) || 0) + 1)); c.forEach((n, t) => tw.set(t, (tw.get(t) || 0) + w * Math.min(n, 3))); };
      F.forEach(([f, w]) => add(d[f], w)); add(d.pts.join(' '), 1.5); if (d.code) add(d.code.c, 0.4);
      d.qset = new Set(ktok(d.q));
      tw.forEach((w, t) => { if (!POST.has(t)) POST.set(t, []); POST.get(t).push([i, w]); });
    });
    VOC = [...POST.keys()];
  }
  function kbSearch(query, n) {
    kbIndex(); const docs = kbDocs(); const qt = [...new Set(ktok(query))]; if (!qt.length) return [];
    const sc = new Map(), hit = new Map(); let maxS = 0;
    qt.forEach(t => {
      let terms = POST.has(t) ? [t] : (t.length >= 5 ? VOC.filter(v => same(v, t)) : []);
      terms.forEach(tm => {
        const p = POST.get(tm), idf = Math.log(1 + docs.length / p.length);
        maxS += idf * (tm === t ? 1 : 0); // chỉ tính tối đa cho từ khớp đúng
        p.forEach(([i, w]) => { const v = idf * (w * 4 / (w + 3)) * (tm === t ? 1 : 0.7); sc.set(i, (sc.get(i) || 0) + v); if (!hit.has(i)) hit.set(i, new Set()); hit.get(i).add(t); });
      });
    });
    const res = [...sc.entries()].map(([i, s]) => {
      const d = docs[i], cov = qt.filter(t => d.qset.has(t)).length / qt.length, all = (hit.get(i) || new Set()).size / qt.length;
      const def = /(^|\s)(la gi|what is|what are|nghia la)/.test(fold(query)) && /^what (is|exactly is)\b/i.test(d.q) ? 1.25 : /pitfall|differen|\bvs\b|compare/i.test(d.q) ? 0.85 : 1;
      return { d, s: s * (1 + cov) * (0.6 + 0.4 * all) * (1 + 1.2 / (3 + d.qset.size)) * def, cov, all };
    }).sort((a, b) => b.s - a.s);
    return res.slice(0, n || 4);
  }
  function kbSecs() { return (window.KB || []).concat(window.KB_EXTRA || []).map(s => ({ id: s.id, t: s.t, n: s.items.length })).concat([{ id: 'qa', t: 'Hỏi đáp phỏng vấn', n: kbDocs().filter(d => d.src === 'qa').length }]); }
  return { keys, score, quiz, deck, ivPool, POOLS, IV, cards, shuffle, rnd, kbSearch, kbDocs, kbSecs, KB_GROUPS, kbGroup, kbSuggest };
})();
