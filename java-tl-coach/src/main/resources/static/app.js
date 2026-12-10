/* Luyện phỏng vấn Java TL, 30 ngày. Vue 3 (build global). Dữ liệu lưu trong localStorage. */
(function () {
  const { createApp, reactive } = Vue;
  const KEY = 'tl30-v1';
  const ymd = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
  const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const INTERVALS = [0, 1, 3, 7, 14, 30];

  const DEF = () => ({
    v: 2, start: '2026-12-08', interview: '',
    cfg: { rate: 0.8, voice: '', dayMin: 120, newPerDay: 10, hideText: true, showStress: true, ansMode: 'short', showVi: true, useSR: true },
    stats: {}, dp: {}, focusDay: 0, dpMig: false, srs: {}, newToday: { d: '', n: 0 }, typeAcc: {}, missed: {}, checks: {}, answers: {}, stories: {}, mocks: [], log: [], offDays: [], profile: {}, selfChecks: [],
    chat: { xp: 0, days: {}, best: {}, played: 0, right: 0, wrong: 0, weak: {}, weakV: {}, ivDone: {}, readDone: {}, ivPool: 'all', vPool: 'all', goal: 100, speak: true, vib: true, sfx: false, autoMic: false, autoSend: true, hideText: true, miss: [] },
  });
  const GOAL_LABELS = [['type', 'Nghe nhận dạng câu hỏi'], ['dict', 'Nghe chép'], ['gist', 'Nghe ý chính'], ['shadow', 'Nhại theo'], ['vocab', 'Thẻ từ vựng'], ['speak', 'Ghi âm trả lời'], ['link', 'Nối âm'], ['mock', 'Mock interview']];
  const GOAL_IDX = { type: 1, dict: 2, gist: 3, shadow: 4, link: 5, vocab: 6, speak: 7, mock: 8 };
  const PF = [
    { k: 'intro', t: 'Tự giới thiệu', q: 'Can you introduce yourself?', tip: 'Khoảng 60–90 giây: tên, số năm kinh nghiệm, công nghệ chính, vai trò lead, và lý do bạn ở đây.' },
    { k: 'why', t: 'Vì sao muốn vị trí này', q: 'Why do you want this job?', tip: '2–3 lý do: muốn dẫn dắt team, công nghệ/dự án phù hợp, giá trị bạn mang lại.' },
    { k: 'strength', t: 'Điểm mạnh', q: 'What are your strengths?', tip: '2 điểm mạnh, mỗi điểm có một ví dụ ngắn.' },
    { k: 'weakness', t: 'Điểm yếu (và cách cải thiện)', q: 'What is your weakness?', tip: 'Một điểm yếu thật, không quá nặng, kèm việc bạn đang làm để cải thiện.' },
    { k: 'goal', t: 'Mục tiêu 3 năm', q: 'Where do you see yourself in three years?', tip: 'Gắn với kỹ thuật, dẫn dắt team và phát triển cùng công ty.' },
    { k: 'lead', t: 'Phong cách lãnh đạo', q: 'What is your leadership style?', tip: 'Mô tả cách bạn đặt mục tiêu, tin tưởng, phản hồi và hỗ trợ team.' },
    { k: 'ai', t: 'Dùng AI trong công việc', q: 'How do you use AI in your daily work?', tip: 'Dùng AI như trợ lý, luôn tự kiểm tra, không đưa dữ liệu bí mật.' },
  ];
  let TOKEN = localStorage.getItem('tl30-token') || '';
  function merge(raw) {
    const d = DEF(); Object.assign(d, raw || {}); d.cfg = Object.assign(DEF().cfg, (raw && raw.cfg) || {}); d.chat = Object.assign(DEF().chat, (raw && raw.chat) || {});
    if (((raw && raw.v) || 1) < 2) { d.start = '2026-12-08'; d.v = 2; }
    return d;
  }
  /* diff theo từ (LCS): trả về token theo thứ tự câu đúng */
  function diffWords(target, typed) {
    const a = norm(target), b = norm(typed), n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = []; let i = 0, j = 0, ok = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { out.push({ w: a[i], st: 'ok' }); i++; j++; ok++; }
      else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) { out.push({ w: b[j], st: 'extra' }); j++; }
      else { out.push({ w: a[i], st: 'miss' }); i++; }
    }
    return { tokens: out, score: n ? Math.round((ok / n) * 100) : 0, missed: out.filter(t => t.st === 'miss').map(t => t.w) };
  }
  const sentences = (t) => t.split(/(?<=[.?!])\s+/).map(s => s.trim()).filter(Boolean);
  const typeById = (id) => TYPES.find(t => t.id === id);
  const firstWords = (q, n = 3) => q.split(/\s+/).slice(0, n).join(' ');

  const R = { rec: false, url: '', blob: null, mime: '', saved: false, saving: false, saveMsg: '', secs: 0, heard: '', err: '', mr: null, rc: null, stream: null };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const app = createApp({
    data() {
      const S = reactive(DEF());
      const pool = [];
      TYPES.forEach(t => sentences(t.example).forEach(s => pool.push({ text: s, kind: 'Câu trả lời mẫu', tid: t.id })));
      QUESTIONS.forEach(q => { if (ANS[q.q]) sentences(ANS[q.q]).forEach(x => pool.push({ text: x, kind: 'Câu trả lời mẫu', tid: q.t, src: q.q })); });
      QUESTIONS.filter(q => q.q.split(' ').length <= 12).forEach(q => pool.push({ text: q.q, kind: 'Câu hỏi', tid: q.t }));
      VOCAB.filter(c => c.kind === 'rescue').forEach(c => pool.push({ text: c.en, kind: 'Câu cứu nguy', tid: '', vi: c.vi, ex: c.ex }));
      ASK_BACK.forEach((q, i) => pool.push({ text: q, kind: 'Câu hỏi ngược', tid: '', vi: (window.ASK_VI || [])[i] || '' }));
      return {
        CHAT: window.CHAT, IT30: window.IT30, PREP: window.PREP, pp: { mode: 'list', f: '', q: '', it: null, opts: [], picked: -1, right: 0, total: 0, order: [], i: 0 }, S, R: reactive(R), DELIV: window.DELIV, DELIV_ST: window.DELIV_ST, VOCAB, TIPS, CONNECT, ABBR, TYPES, GRAMMAR, PLAN, WEEKS, STAR_PROMPTS, ASK_BACK, ASK_VI, STAR_EX, ANS, ANS_VI, QUESTIONS, PF, TENSES, INTRO_PATTERNS, INTRO_SAMPLE, PREPS, ADJ,
        booting: true, user: null, ready: false, saveState: 'saved', auth: { mode: 'login', username: '', password: '', err: '', busy: false },
        page: 'home', lmode: 'type', voices: [], today: ymd(), tick: 0, lastAct: Date.now(),
        ty: { q: null, picked: '', done: false, opener: false, show: false, plays: 0 },
        di: { q: '', input: '', res: null, plays: 0 },
        gi: { it: null, opts: [], picked: -1 },
        sh: { pool, kind: 'Tất cả', cur: null, score: null, plays: 0 },
        v: { group: 'Tất cả', queue: [], i: 0, flip: false, active: false, listenFirst: false, search: '', done: 0, tab: 'map', mm: { src: 'it30', grp: '', sel: null, full: false, z: 1, px: 0, py: 0, vw: 1000, vh: 800 } },
        sp: { tab: 'frame', tid: 'def', q: null, showEx: false, starIdx: 0 },
        M: { autosave: true, on: false, n: 8, mix: 'all', rate: 0.8, show: false, i: 0, qs: [], results: [], phase: 'setup', t: 0, plays: 0, understood: true, score: 3 },
        cp: { group: 'all', it: null, input: '', res: null, n: 0, ok: 0, pool: null },
        fl: { on: false, paused: false, group: 'all', gap: 6, ans: 'full', showText: false, order: [], i: 0, phase: '', tok: 0, rep: 1 },
        lk: { tab: 'tips', it: null, input: '', res: null, plays: 0, ab: null, opts: [], picked: -1, showSp: false, q: '', cat: 0, open: {}, aq: '', showAbList: true },
        fq: { kind: 'tense', item: null, picked: -1, n: 0, ok: 0, order: [] },
        gm: { tab: 'tense', item: null, order: [], picked: -1, vi: null, vin: '', vres: '' },
        bk: { tab: 'q', type: '', g: '', q: '', open: '' },
        pf: { sel: 'p:intro', hide: false, score: null, missed: [] },
        dl: { tab: 'learn', i: 0, st: {}, ps: {}, done: false },
        recs: { items: [], total: 0, max: 0, loading: false, err: '', msg: '', playing: null, url: '' },
        pw: { old: '', neu: '', msg: '', ok: false, busy: false }, bu: { busy: false, msg: '' },
        ch: { mode: '', msgs: [], typing: false, qi: 0, rounds: 5, queue: [], deck: [], q: null, cur: null, input: '', phase: '', opts: [], pick: -1, timeLeft: 60, combo: 0, maxCombo: 0, score: 0, right: 0, wrong: 0, gained: 0, stars: 0, missed: [], hints: 0, listening: false, micErr: '', pop: null, res: null, sendIn: 0, ask: '', sub: '', takes: 0, recOn: false, recSecs: 0, typeMode: !(window.SpeechRecognition || window.webkitSpeechRecognition), rd: null, rq: 0, readIntro: false },
        planDay: 0, note: '', importMsg: '', off: { d: '', why: '', err: '' },
      };
    },
    computed: {
      lkTips() {
        const q = this.lk.q.trim().toLowerCase(), c = this.lk.cat;
        return TIPS.map((t, i) => ({ t, i, n: i + 1, title: t.t.replace(/^\d+\.\s*/, ''), ex: q ? t.ex.filter(e => e.join(' ').toLowerCase().includes(q)) : t.ex }))
          .filter(o => (!c || o.n === c) && (!q || o.ex.length || o.title.toLowerCase().includes(q) || o.t.body.toLowerCase().includes(q)));
      },
      lkExCount() { return TIPS.reduce((n, t) => n + t.ex.length, 0); },
      abF() { const q = this.lk.aq.trim().toLowerCase(); return q ? ABBR.filter(a => a.join(' ').toLowerCase().includes(q)) : ABBR; },
      scAvg() {
        const L = (this.S.selfChecks || []).slice(0, 5);
        return window.SC_ITEMS.map(it => ({ it, n: L.length, avg: L.length ? Math.round(L.reduce((a, x) => a + (x[it.k] || 0), 0) / L.length * 10) / 10 : null }));
      },
      dlItem() { return window.DELIV[this.dl.i]; },
      dlWords() { return this.dlParse(this.dlItem.s); },
      dlSt() { return (window.DELIV_ST || [])[this.dl.i] || null; },
      dlWhy() {
        const seen = new Set(), out = [];
        this.dlWords.forEach(w => {
          if (!w.st) return; const k = w.w.replace(/[^\w]/g, '').toLowerCase(); if (!k || seen.has(k)) return; seen.add(k);
          const why = /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|half|twice|years)$/.test(k) ? 'con số: người nghe cần nghe chính xác'
            : /^(java|spring|kafka|rabbitmq|redis|p99|cache|index|logs|database|bean|interface|abstract|throughput)$/.test(k) ? 'thuật ngữ / tên công nghệ: từ khóa của câu'
            : /^(down|up|slow|clear|good|think|repeat|recommend|trust|feedback|speed|difference|goals|class|query)$/.test(k) ? 'ý chính của câu (động từ, tính từ hoặc kết quả)'
            : 'từ mang ý chính của cụm này';
          out.push([w.w.replace(/[.,?!]$/, ''), why]);
        });
        return out;
      },
      dlText() { return this.dlWords.map(w => w.w).join(' '); },
      dlPlain() { return this.dlWords.map(w => w.w + (w.p && !/[.,?!]$/.test(w.w) ? ',' : '')).join(' '); },
      dlScore() {
        const W = this.dlWords; let ok = 0, tot = 0;
        W.forEach((w, k) => { if (w.st || this.dl.st[k]) { tot++; if (w.st && this.dl.st[k]) ok++; } if (w.p || this.dl.ps[k]) { tot++; if (w.p && this.dl.ps[k]) ok++; } });
        return tot ? Math.round(ok * 100 / tot) : 0;
      },
      offList() { return (this.S.offDays || []).slice().sort((a, b) => (a.d < b.d ? -1 : 1)); },
      isOffToday() { return (this.S.offDays || []).some(o => o.d === this.today); },
      offToday() { return (this.S.offDays || []).find(o => o.d === this.today) || null; },
      finishDate() { return addDays(this.S.start, 29 + (this.S.offDays || []).filter(o => o.d >= this.S.start).length); },
      curDay() {
        const off = (this.S.offDays || []).filter(o => o.d >= this.S.start && o.d <= this.today).length;
        const n = Math.floor((new Date(this.today) - new Date(this.S.start)) / 86400000) + 1 - off;
        return Math.min(30, Math.max(1, n));
      },
      daysToInterview() { return this.S.interview ? Math.ceil((new Date(this.S.interview) - new Date(this.today)) / 86400000) : null; },
      activeDay() { const f = this.S.focusDay | 0; return f >= 1 && f <= 30 ? f : this.curDay; },
      plan() { return PLAN[this.activeDay - 1]; },
      todayPlan() { return PLAN[this.curDay - 1]; },
      dayStat() { return (this.S.dp || {})[this.activeDay] || {}; },
      catchUp() {
        const out = [];
        for (let d = 1; d < this.curDay; d++) {
          const g = PLAN[d - 1].goals, s = (this.S.dp || {})[d] || {};
          const miss = GOAL_LABELS.filter(r => g[r[0]] > 0 && (s[r[0]] || 0) < g[r[0]] && !this.S.checks[d + ':' + GOAL_IDX[r[0]]]).map(r => ({ label: r[1], n: s[r[0]] || 0, goal: g[r[0]] }));
          if (miss.length) out.push({ day: d, focus: PLAN[d - 1].focus, miss });
        }
        return out;
      },
      shownDay() { return PLAN[(this.planDay || this.curDay) - 1]; },
      st() { return this.S.stats[this.today] || {}; },
      goalRows() {
        const g = this.plan.goals, s = this.dayStat;
        return [
          ['type', 'Nghe nhận dạng câu hỏi', g.type, 'listen', 'type'], ['dict', 'Dictation (nghe chép)', g.dict, 'listen', 'dict'],
          ['gist', 'Nghe lấy ý chính', g.gist, 'listen', 'gist'], ['shadow', 'Shadowing (nhại theo)', g.shadow, 'listen', 'shadow'],
          ['vocab', 'Thẻ từ vựng', g.vocab, 'vocab', ''], ['speak', 'Ghi âm câu trả lời', g.speak, 'speak', ''],
          ['link', 'Nối âm / rút gọn', g.link, 'link', ''],
          ...(g.mock ? [['mock', 'Mock interview', g.mock, 'mock', '']] : []),
        ].map(r => { const n = s[r[0]] || 0, checked = !!this.S.checks[this.activeDay + ':' + GOAL_IDX[r[0]]], real = Math.min(100, Math.round((n / r[2]) * 100)); return { k: r[0], label: r[1], goal: r[2], page: r[3], mode: r[4], n, idx: GOAL_IDX[r[0]], checked, done: real >= 100 || checked, pct: checked ? 100 : real, real }; });
      },
      dayMinutes() { return Math.round((this.dayStat.sec || 0) / 60); },
      completedDays() { let n = 0; for (let d = 1; d <= 30; d++) if (this.goalsDone(d)) n++; return n; },
      minutes() { return Math.round((this.st.sec || 0) / 60); },
      dueCount() { return VOCAB.filter(c => this.S.srs[c.id] && this.S.srs[c.id].due <= this.today).length; },
      perDay() { const n = parseInt(this.S.cfg.newPerDay, 10); return Number.isFinite(n) && n >= 0 ? n : 10; },
      newUsed() { const t = this.S.newToday || {}; const n = Number(t.n); return t.d === this.today && Number.isFinite(n) ? n : 0; },
      newLeft() {
        const unseen = VOCAB.filter(c => !this.S.srs[c.id]).length;
        return Math.max(0, Math.min(this.perDay - this.newUsed, unseen));
      },
      groups() { return ['Tất cả', ...Array.from(new Set(VOCAB.map(c => c.group)))]; },
      vcard() { return this.v.queue[this.v.i] || null; },
      /* ===== Bản đồ từ vựng ===== */
      vmSources() {
        const talk = c => !/^(A2|B1|B2|IT30) · /.test(c.group) && !/^4\./.test(c.group);
        return [
          { id: 'it30', n: 'IT 30 ngày', f: c => c.level === 'IT' }, { id: 'tech', n: 'Kỹ thuật', f: c => /^4\./.test(c.group) },
          { id: 'talk', n: 'Giao tiếp', f: talk }, { id: 'A2', n: 'A2', f: c => c.level === 'A2' }, { id: 'B1', n: 'B1', f: c => c.level === 'B1' }, { id: 'B2', n: 'B2', f: c => c.level === 'B2' },
        ].map(s => { const cards = VOCAB.filter(s.f); return Object.assign(s, { cards, st: this.vmStat(cards) }); });
      },
      vmSrc() { return this.vmSources.find(s => s.id === this.v.mm.src) || this.vmSources[0]; },
      vmGroups() {
        const m = new Map(); this.vmSrc.cards.forEach(c => { if (!m.has(c.group)) m.set(c.group, []); m.get(c.group).push(c); });
        return [...m.entries()].map(([name, cards], i) => ({ name, title: name.replace(/^(IT30|A2|B1|B2) · (D\d+ )?/, ''), tag: (name.match(/^IT30 · (D\d+)/) || [])[1] || '', cards, st: this.vmStat(cards), i }));
      },
      vmGrp() { return this.vmGroups.find(g => g.name === this.v.mm.grp) || null; },
      vmLayout() {
        const g = this.vmGrp, items = g ? g.cards : this.vmGroups, n = items.length;
        const w = g ? 118 : 168, h = g ? 44 : 58;
        const R = Math.max(g ? 200 : 300, n * (g ? 11 : 15)), gap = g ? 64 : 84;
        const nodes = items.map((it, i) => {
          const a = -Math.PI / 2 + 2 * Math.PI * i / n, r = R + (i % 2 ? gap : 0);
          const key = g ? it.id : it.name, p = (this.S.vmPos || {})[(g ? 'w' : 'g') + key];
          return { key, it, x: p ? p[0] : Math.round(r * Math.cos(a)), y: p ? p[1] : Math.round(r * Math.sin(a)), w, h };
        });
        return { nodes, w, h, ext: R + gap + w, g };
      },
      vmView() { const m = this.v.mm, z = m.z; return [m.px - m.vw / 2 / z, m.py - m.vh / 2 / z, m.vw / z, m.vh / z].map(x => Math.round(x * 10) / 10).join(' '); },
      vmRel() {
        const s = this.v.mm.sel, g = this.vmGrp; if (!s || !g) return [];
        const stop = new Set(['with', 'from', 'that', 'this', 'have', 'into', 'your', 'about', 'for', 'the', 'and', 'out']);
        const tk = t => String(t).toLowerCase().match(/[a-z]{3,}/g)?.filter(x => !stop.has(x)) || [];
        const mine = new Set(tk(s.en)); return g.cards.filter(c => c.id !== s.id && tk(c.en).some(x => mine.has(x)));
      },
      vmSel() { const c = this.v.mm.sel; return c ? { c, ipa: this.ipaLine(c.en), state: this.vmState(c) } : null; },
      vocabList() {
        const q = this.v.search.trim().toLowerCase();
        return VOCAB.filter(c => (this.v.group === 'Tất cả' || c.group === this.v.group) && (!q || c.en.toLowerCase().includes(q) || c.vi.toLowerCase().includes(q)));
      },
      known() { return VOCAB.filter(c => (this.S.srs[c.id] || {}).box >= 3).length; },
      bkList() {
        const q = this.bk.q.trim().toLowerCase();
        return QUESTIONS.filter(x => (!this.bk.type || x.t === this.bk.type) && (!this.bk.g || (this.bk.g === 'lead' ? x.g === 'lead' : this.bk.g === 'tech' ? x.g === 'tech' : !x.g)) && (!q || x.q.toLowerCase().includes(q) || (ANS[x.q] || '').toLowerCase().includes(q)));
      },
      pfStar() { return this.pf.sel.startsWith('s:'); },
      pfIdx() { return this.pfStar ? Number(this.pf.sel.slice(2)) : -1; },
      pfSlot() { return this.pfStar ? null : PF.find(x => x.k === this.pf.sel.slice(2)); },
      pfTitle() { return this.pfStar ? (this.pfIdx + 1) + '. ' + STAR_PROMPTS[this.pfIdx] : this.pfSlot.t; },
      pfText() { if (this.pfStar) return this.starTextAt(this.pfIdx); return this.S.profile[this.pfSlot.k] || ''; },
      pfModel() { if (this.pfStar) { const e = STAR_EX[this.pfIdx]; return e ? [e.s, e.t, e.a, e.r].join(' ') : ''; } return ANS[this.pfSlot.q] || ''; },
      pfWords() { const t = this.pfText.trim(); return t ? t.split(/\s+/).length : 0; },
      pfLint() { return this.lint(this.pfText, this.pfStar ? 'story' : 'beh'); },
      spQuestions() { return QUESTIONS.filter(q => q.t === this.sp.tid); },
      spType() { return typeById(this.sp.tid); },
      spText: {
        get() { return this.sp.q ? (this.S.answers[this.sp.q.q] || '') : ''; },
        set(v) { if (this.sp.q) this.S.answers[this.sp.q.q] = v; },
      },
      spLint() { return this.lint(this.spText, this.sp.tid); },
      starLint() { const s = this.S.stories[this.sp.starIdx] || {}; return this.lint([s.s, s.t, s.a, s.r].join(' '), 'story'); },
      starCount() { return Object.values(this.S.stories).filter(s => s && (s.s || s.a)).length; },
      tyAcc() { return TYPES.map(t => { const a = this.S.typeAcc[t.id] || { r: 0, w: 0 }; return { t, r: a.r, w: a.w, pct: a.r + a.w ? Math.round(a.r * 100 / (a.r + a.w)) : null }; }); },
      topMissed() { return Object.entries(this.S.missed).sort((a, b) => b[1] - a[1]).slice(0, 20); },
      history() {
        const rows = [];
        for (let i = 0; i < 14; i++) { const d = addDays(this.today, -i); rows.push({ d, ...(this.S.stats[d] || {}) }); }
        return rows;
      },
      totals() { const t = {}; Object.values(this.S.stats).forEach(s => Object.keys(s).forEach(k => t[k] = (t[k] || 0) + s[k])); return t; },
      streak() { let n = 0; for (let i = 0; i < 60; i++) { const s = this.S.stats[addDays(this.today, -i)]; if (s && ((s.sec || 0) > 600 || (s.type || 0) + (s.dict || 0) > 0)) n++; else if (i > 0 && !(this.S.offDays || []).some(o => o.d === addDays(this.today, -i))) break; } return n; },
      chHasMic() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
      /* gói bài thêm của ngày đang học (giáo trình IT30 gộp vào lộ trình) */
      it30Today() { return this.it30Day(this.activeDay); },
      chToday() { return (this.S.chat.days || {})[this.today] || 0; },
      chLevel() { return this.chLevelOf(this.S.chat.xp); },
      chMult() { return Math.min(4, 1 + Math.floor(this.ch.combo / 3)); },
      chStreak() { const d = this.S.chat.days || {}; let n = 0, i = d[this.today] > 0 ? 0 : 1; for (; i < 70; i++) { if (d[addDays(this.today, -i)] > 0) n++; else break; } return n; },
      chGreet() { const h = new Date().getHours(); return h < 11 ? 'Chào buổi sáng' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'; },
      chProg() { const c = this.ch; if (c.mode === 'rush') return Math.max(0, c.timeLeft) * 100 / 60; return c.rounds ? Math.min(100, (c.qi + (c.phase === 'result' || c.phase === 'next' || c.phase === 'done' ? 1 : 0)) * 100 / c.rounds) : 0; },
      chSub() { const c = this.ch; return ({ '': 'Sẵn sàng · ~3 phút là đủ', ask: 'Hỏi kiến thức Java · Spring', intro: 'Tự giới thiệu · bản ghi tạm', read: 'Đọc hiểu', iv: 'Phỏng vấn nhanh', talk: 'Trò chuyện phỏng vấn', quiz: 'Từ vựng 10 câu', listen: 'Nghe và chọn', rush: 'Rush 60 giây' })[c.mode] + (c.typing ? ' · đang gõ…' : ''); },
      chAcc() { const s = this.S.chat, t = s.right + s.wrong; return t ? Math.round(s.right * 100 / t) + '%' : '0%'; },
      vsel() { return this.voices.filter(v => /^en/i.test(v.lang)); },
    },
    methods: {
      vmState(c) { const s = this.S.srs[c.id]; if (!s) return 'new'; if (s.box >= 3) return 'known'; return s.due <= this.today ? 'due' : 'learn'; },
      vmStat(cards) {
        const r = { n: cards.length, new: 0, learn: 0, due: 0, known: 0 };
        cards.forEach(c => { r[this.vmState(c)]++; });
        r.pctKnown = r.n ? Math.round(r.known * 100 / r.n) : 0; r.pctSeen = r.n ? Math.round((r.n - r.new) * 100 / r.n) : 0; return r;
      },
      ipaLine(t) {
        const D = window.IPA || {}, ws = String(t).match(/[A-Za-z]+(?:'[A-Za-z]+)*/g) || [];
        if (!ws.length || !ws.some(w => Object.prototype.hasOwnProperty.call(D, w.toLowerCase()))) return '';
        return ws.map(w => { const k = w.toLowerCase(); return Object.prototype.hasOwnProperty.call(D, k) ? D[k] : w; }).join(' ');
      },
      vmFit(all) {
        const el = this.$refs.vmSvg; if (!el) return; const m = this.v.mm, L = this.vmLayout;
        const cw = el.clientWidth || 360, ch = el.clientHeight || 520; m.vw = cw; m.vh = ch; m.px = 0; m.py = 0;
        const fit = Math.min(cw, ch) / (2 * L.ext + 40); m.z = all ? Math.max(0.08, fit) : Math.max(fit, Math.min(0.62, 1.2 * Math.min(cw, ch) / 400));
      },
      vmZoom(f) { const m = this.v.mm; m.z = Math.max(0.15, Math.min(3, m.z * f)); },
      vmWheel(e) { this.vmZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); },
      vmNDown(e, n) { this._dragN = { n, x0: n.x, y0: n.y }; },
      vmFull() { const m = this.v.mm; m.full = !m.full; this.$nextTick(() => this.vmFit()); },
      vmReset() { const p = this.S.vmPos || {}, pre = this.vmGrp ? 'w' : 'g', keys = new Set(this.vmLayout.nodes.map(n => pre + n.key)); Object.keys(p).forEach(k => { if (keys.has(k)) delete p[k]; }); },
      vmDown(e) {
        const P = this._vp = this._vp || new Map(); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
        this._vmMoved = 0; this._vmPinch = 0;
      },
      vmMove(e) {
        const P = this._vp; if (!P || !P.has(e.pointerId)) return; const o = P.get(e.pointerId), m = this.v.mm, el = this.$refs.vmSvg;
        const k = m.vw / el.clientWidth / m.z;
        if (P.size === 1 && this._dragN) {
          const dx = e.clientX - o.x, dy = e.clientY - o.y; this._vmMoved += Math.abs(dx) + Math.abs(dy);
          if (this._vmMoved > 6) { const d = this._dragN; d.n.x += dx * k; d.n.y += dy * k; if (!this.S.vmPos) this.S.vmPos = {}; this.S.vmPos[(this.vmGrp ? 'w' : 'g') + d.n.key] = [Math.round(d.n.x), Math.round(d.n.y)]; }
        } else if (P.size === 1) {
          const dx = e.clientX - o.x, dy = e.clientY - o.y; this._vmMoved += Math.abs(dx) + Math.abs(dy);
          if (this._vmMoved > 6) { m.px -= dx * k; m.py -= dy * k; }
        } else if (P.size === 2) {
          const other = [...P.entries()].find(([id]) => id !== e.pointerId)[1];
          const d0 = Math.hypot(o.x - other.x, o.y - other.y), d1 = Math.hypot(e.clientX - other.x, e.clientY - other.y);
          if (d0 > 0) { this._vmMoved = 99; m.z = Math.max(0.15, Math.min(3, m.z * d1 / d0)); }
        }
        P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      },
      vmUp(e) { if (this._vp) this._vp.delete(e.pointerId); this._dragN = null; },
      vmNode(n) {
        if (this._vmMoved > 6) return;
        if (this.vmGrp) this.vmPick(n.it, true); else this.vmOpen(n.it);
      },
      vmMark(c, st) {
        const cur = this.S.srs[c.id];
        if (st === 'new') { delete this.S.srs[c.id]; return; }
        const o = cur || { box: 0, due: this.today, seen: 0 };
        if (st === 'known') { o.box = Math.max(3, o.box); o.due = addDays(this.today, INTERVALS[o.box]); }
        else { o.box = Math.min(o.box, 1); o.due = addDays(this.today, 1); }
        o.seen = (o.seen || 0) + 1; this.S.srs[c.id] = o;
      },
      vmPick(c, say) { this.v.mm.sel = c; if (say) this.speak(c.en.replace(/ \/ /g, ', ').replace(/…/g, ''), 0.85); },
      vmOpen(g) { this.v.mm.grp = g.name; this.v.mm.sel = null; this.$nextTick(() => { this.vmFit(); const e = document.querySelector('.vm-bc'); if (e) e.scrollIntoView({ block: 'start' }); }); },
      vmSrcSet(id) { this.v.mm.src = id; this.v.mm.grp = ''; this.v.mm.sel = null; this.$nextTick(() => this.vmFit()); },
      vmStudy(g) { this.v.group = g.name; this.v.tab = 'study'; this.vStart(); },
      /* ===== tài khoản + lưu dữ liệu trên server ===== */
      async api(path, method = 'GET', body) {
        const headers = {}; if (TOKEN) headers.Authorization = 'Bearer ' + TOKEN;
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        const r = await fetch('/api' + path, { method, headers, body });
        const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* không phải JSON */ }
        if (!r.ok) { const err = new Error((j && j.error) || ('Lỗi ' + r.status)); err.status = r.status; throw err; }
        return j;
      },
      async submitAuth() {
        this.auth.err = ''; this.auth.busy = true;
        try {
          const r = await this.api('/auth/' + this.auth.mode, 'POST', JSON.stringify({ username: this.auth.username, password: this.auth.password }));
          TOKEN = r.token; localStorage.setItem('tl30-token', TOKEN); this.auth.password = '';
          await this.enter(r.username);
        } catch (e) { this.auth.err = e.message === 'Failed to fetch' ? 'Không kết nối được máy chủ. Hãy chạy chay.bat.' : e.message; }
        finally { this.auth.busy = false; }
      },
      async enter(username) {
        this.ready = false; this.user = { username };
        const raw = await this.api('/state');
        let st = raw && Object.keys(raw).length ? raw : null, imported = false;
        if (!st) { const old = localStorage.getItem(KEY); if (old) { try { st = JSON.parse(old); imported = true; } catch (e) { /* bỏ qua */ } } }
        Object.keys(this.S).forEach(k => delete this.S[k]); Object.assign(this.S, merge(st));
        await this.$nextTick(); this.ready = true; this.page = 'home'; this.saveState = 'saved';
        if (imported) this.saveNow();
      },
      async saveNow() {
        if (!this.ready || !this.user) return; clearTimeout(this._t);
        try { await this.api('/state', 'PUT', JSON.stringify(this.S)); this.saveState = 'saved'; }
        catch (e) { if (e.status === 401) this.clearSession(); else this.saveState = 'error'; }
      },
      flush() {
        if (!this.ready || !TOKEN || this.saveState !== 'saving') return;
        try { fetch('/api/state', { method: 'PUT', keepalive: true, headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(this.S) }); } catch (e) { /* bỏ qua */ }
      },
      clearSession() {
        TOKEN = ''; localStorage.removeItem('tl30-token'); this.ready = false; this.user = null; this.recReset();
        Object.keys(this.S).forEach(k => delete this.S[k]); Object.assign(this.S, DEF()); this.page = 'home';
      },
      async logout() { await this.saveNow(); try { await this.api('/auth/logout', 'POST'); } catch (e) { /* bỏ qua */ } this.clearSession(); },

      /* ===== tiện ích ===== */
      stat(k, n = 1) {
        if (!this.ready) return; const d = this.today; if (!this.S.stats[d]) this.S.stats[d] = {}; this.S.stats[d][k] = (this.S.stats[d][k] || 0) + n;
        const ad = this.activeDay; if (!this.S.dp) this.S.dp = {}; if (!this.S.dp[ad]) this.S.dp[ad] = {}; this.S.dp[ad][k] = (this.S.dp[ad][k] || 0) + n;
      },
      studyDay(d) { this.S.focusDay = d === this.curDay ? 0 : d; this.planDay = d; this.go('home'); },
      dayOfDate(date) {
        const off = (this.S.offDays || []).filter(o => o.d >= this.S.start && o.d <= date).length;
        return Math.floor((new Date(date) - new Date(this.S.start)) / 86400000) + 1 - off;
      },
      go(p, mode) { if (p !== 'chat') this.chStop(); else this.chHub(); this.page = p; if (p === 'link' && !this.lk.it) { this.lkNext(); this.abNext(); } if (mode) this.lmode = mode; this.recReset(); window.scrollTo(0, 0); if (p === 'listen') this.ensureLisn(); if (p === 'recordings') this.loadRecs(); if (p === 'compose' && !this.cp.it) this.cpNext(); },
      typeName(id) { const t = typeById(id); return t ? t.name : ''; },
      typeOf(id) { return typeById(id); },
      lint(t, tid) {
        t = t || ''; if (t.trim().length < 4) return [];
        const out = LINT.filter(l => l.re.test(t)).map(l => l.msg);
        if ((tid === 'story' || tid === 'exp') && PAST_TELL.test(t) && PRESENT_BAD.test(t)) out.push('Kể chuyện thì dùng quá khứ đơn: I fixed, I found, I built.');
        return out;
      },
      pct(r, w) { return r + w ? Math.round(r * 100 / (r + w)) : 0; },
      fmt(s) { s = s || 0; return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); },

      /* ===== giọng đọc ===== */
      loadVoices() { this.voices = (window.speechSynthesis ? speechSynthesis.getVoices() : []) || []; },
      pickVoice() {
        const vs = this.voices.filter(v => /^en/i.test(v.lang));
        return vs.find(v => v.voiceURI === this.S.cfg.voice) ||
          vs.find(v => /en-US/i.test(v.lang) && /Natural|Online/i.test(v.name)) || vs.find(v => /Google US/i.test(v.name)) ||
          vs.find(v => /en-US/i.test(v.lang)) || vs[0] || null;
      },
      speak(text, rate) {
        if (!window.speechSynthesis) { alert('Trình duyệt này không hỗ trợ đọc giọng nói. Hãy dùng Chrome hoặc Edge.'); return; }
        this.chCancelSend(); if (this._rec) { try { this._rec.abort(); } catch (e) { /* bo qua */ } this._rec = null; this.ch.listening = false; }
        speechSynthesis.cancel();
        setTimeout(() => {
          const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US';
          const v = this.pickVoice(); if (v) u.voice = v;
          u.rate = rate || this.S.cfg.rate; speechSynthesis.speak(u);
        }, 40);
      },
      slow(text) { this.speak(text, 0.6); },

      /* ===== ghi âm + nhận giọng ===== */
      recReset() { if (R.rec) this.recStop(); if (R.url) URL.revokeObjectURL(R.url); R.url = ''; R.blob = null; R.saved = false; R.saving = false; R.saveMsg = ''; R.heard = ''; R.err = ''; R.secs = 0; },
      async recStart() {
        this.recReset();
        if (!navigator.mediaDevices) { R.err = 'Trình duyệt không cho dùng micro ở đây. Hãy mở bằng chay.bat (localhost).'; return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          R.stream = stream; const chunks = []; const mr = new MediaRecorder(stream);
          mr.ondataavailable = e => chunks.push(e.data);
          mr.onstop = () => { R.blob = new Blob(chunks, { type: mr.mimeType }); R.mime = mr.mimeType || 'audio/webm'; R.saved = false; R.saveMsg = ''; R.url = URL.createObjectURL(R.blob); stream.getTracks().forEach(t => t.stop()); R.rec = false; if (R.rc) { try { R.rc.stop(); } catch (e) { } } if (this.onRecDone) this.onRecDone(); };
          mr.start(); R.mr = mr; R.rec = true; R.secs = 0;
          if (SR && this.S.cfg.useSR) {
            const rc = new SR(); rc.lang = 'en-US'; rc.continuous = true; rc.interimResults = true; let base = '';
            rc.onresult = e => { let s = ''; for (const r of e.results) s += r[0].transcript + ' '; R.heard = (base + ' ' + s).trim(); };
            rc.onend = () => { if (R.rec) { base = R.heard; try { rc.start(); } catch (e) { } } };
            rc.onerror = () => { };
            try { rc.start(); R.rc = rc; } catch (e) { }
          }
        } catch (e) { R.err = 'Không mở được micro: ' + (e.message || e); R.rec = false; }
      },
      recStop() { if (R.mr && R.mr.state !== 'inactive') R.mr.stop(); R.rec = false; },

      /* ===== Nghe: nhận dạng dạng câu hỏi ===== */
      ensureLisn() { if (this.lmode === 'type' && !this.ty.q) this.tyNext(); if (this.lmode === 'dict' && !this.di.q) this.diNext(); if (this.lmode === 'gist' && !this.gi.it) this.giNext(); if (this.lmode === 'shadow' && !this.sh.cur) this.shNext(); },
      /* ===== Tự đặt câu: đọc tiếng Việt, tự viết tiếng Anh ===== */
      cpSplit(t) { return (t.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [t]).map(x => x.trim()).filter(Boolean); },
      cpPool() {
        const g = this.cp.group, out = [];
        QUESTIONS.forEach(q => {
          if (!(g === 'all' || (g === 'lead' ? q.g === 'lead' : g === 'tech' ? q.g === 'tech' : !q.g))) return;
          const a = ANS[q.q], v = ANS_VI[q.q]; if (!a || !v) return;
          const A = this.cpSplit(a), V = this.cpSplit(v); if (A.length !== V.length) return;
          A.forEach((en, i) => { if (en.split(' ').length >= 5 && en.split(' ').length <= 26) out.push({ q: q.q, vi: V[i], en }); });
        });
        return out;
      },
      cpKeys(en) {
        const stop = new Set('this that with from have your they them then than what when where which will would could should about into also very more most some many much only just like because there their these those been being were does done make made take took want need first after before while still even each other such over under again always never often usually really'.split(' '));
        const seen = new Set(); return en.toLowerCase().replace(/[^a-z' -]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stop.has(w) && !seen.has(w) && seen.add(w));
      },
      cpNext() {
        const pool = this.cpPool(); if (!pool.length) { this.cp.it = null; return; }
        this.cp.it = pool[Math.floor(Math.random() * pool.length)]; this.cp.input = ''; this.cp.res = null;
      },
      cpCheck() {
        const it = this.cp.it; if (!it) return;
        const txt = this.cp.input.toLowerCase(), keys = this.cpKeys(it.en);
        const hit = [], miss = [];
        keys.forEach(k => { const stem = k.length > 5 ? k.slice(0, k.length - 2) : k; (txt.includes(stem) ? hit : miss).push(k); });
        this.cp.res = { hit, miss, pct: keys.length ? Math.round(hit.length * 100 / keys.length) : 0, empty: !this.cp.input.trim() };
        this.cp.n++; if (this.cp.res.pct >= 50) this.cp.ok++;
        this.stat('compose', 1); this.speak(it.en);
      },
      /* ===== Nghe liền mạch ===== */
      flPool() { const g = this.fl.group; return QUESTIONS.filter(x => g === 'all' || (g === 'lead' ? x.g === 'lead' : g === 'tech' ? x.g === 'tech' : !x.g)); },
      flText(q) { return this.fl.ans === 'short' && ANS_SHORT[q] ? ANS_SHORT[q] : (ANS[q] || ''); },
      flCur() { return this.fl.order[this.fl.i] || null; },
      flSay(text, rate) {
        return new Promise(res => {
          const tok = this.fl.tok; let done = false;
          const fin = () => { if (!done) { done = true; res(); } };
          const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US';
          const v = this.pickVoice(); if (v) u.voice = v; u.rate = rate;
          u.onend = fin; u.onerror = fin;
          setTimeout(fin, Math.max(4000, text.length * 120 / rate + 3000));
          speechSynthesis.speak(u);
        });
      },
      flWait(ms) { return new Promise(res => setTimeout(res, ms)); },
      flSentences(t) { return (t.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [t]).map(x => x.trim()).filter(Boolean); },
      flStart() {
        if (!window.speechSynthesis) { alert('Trình duyệt này không hỗ trợ đọc giọng nói. Hãy dùng Chrome hoặc Edge.'); return; }
        const pool = this.flPool().slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        this.fl.order = pool; this.fl.i = 0; this.fl.on = true; this.fl.paused = false; this.flRun();
      },
      flStop() { this.fl.tok++; this.fl.on = false; this.fl.paused = false; this.fl.phase = ''; if (window.speechSynthesis) speechSynthesis.cancel(); },
      flTogglePause() {
        if (!this.fl.on) return;
        if (this.fl.paused) { this.fl.paused = false; this.flRun(); }
        else { this.fl.paused = true; this.fl.tok++; speechSynthesis.cancel(); }
      },
      flGo(d) { if (!this.fl.on) return; this.fl.i = Math.max(0, Math.min(this.fl.order.length - 1, this.fl.i + d)); this.fl.paused = false; this.flRun(); },
      async flRun() {
        const tok = ++this.fl.tok; speechSynthesis.cancel(); await this.flWait(150);
        while (this.fl.on && !this.fl.paused && tok === this.fl.tok) {
          const it = this.flCur(); if (!it) { this.flStop(); return; }
          this.lastAct = Date.now();
          this.fl.phase = 'q'; await this.flSay(it.q, this.S.cfg.rate); if (tok !== this.fl.tok) return;
          this.fl.phase = 'think'; await this.flWait(this.fl.gap * 1000); if (tok !== this.fl.tok) return;
          this.fl.phase = 'a';
          const txt = this.flText(it.q);
          for (let r = 0; r < this.fl.rep; r++) {
            for (const sen of this.flSentences(txt)) { if (tok !== this.fl.tok) return; await this.flSay(sen, this.S.cfg.rate); await this.flWait(250); }
            if (r + 1 < this.fl.rep) await this.flWait(1500);
          }
          if (tok !== this.fl.tok) return;
          this.stat('type', 1); this.fl.phase = 'gap'; await this.flWait(1800); if (tok !== this.fl.tok) return;
          if (this.fl.i + 1 >= this.fl.order.length) { this.flStop(); return; }
          this.fl.i++;
        }
      },
      setLmode(m) { if (m !== 'flow') this.flStop(); this.lmode = m; this.recReset(); this.ensureLisn(); },
      tyNext() {
        const ws = TYPES.map(t => { const a = this.S.typeAcc[t.id] || { r: 0, w: 0 }; return 1 + 3 * (a.w / (a.r + a.w + 1)); });
        let x = Math.random() * ws.reduce((a, b) => a + b, 0), idx = 0;
        for (; idx < ws.length; idx++) { x -= ws[idx]; if (x <= 0) break; }
        const t = TYPES[Math.min(idx, TYPES.length - 1)];
        const list = QUESTIONS.filter(q => q.t === t.id && (!this.ty.q || q.q !== this.ty.q.q));
        this.ty.q = rnd(list.length ? list : QUESTIONS.filter(q => q.t === t.id));
        this.ty.picked = ''; this.ty.done = false; this.ty.show = false; this.ty.plays = 0;
        this.tyPlay();
      },
      tyPlay(slow) {
        this.ty.plays++;
        const txt = this.ty.opener && !this.ty.done ? firstWords(this.ty.q.q, 3) : this.ty.q.q;
        this.speak(txt, slow ? 0.6 : null);
      },
      tyPick(id) {
        if (this.ty.done) return; this.ty.picked = id; this.ty.done = true;
        const ok = id === this.ty.q.t, a = this.S.typeAcc[this.ty.q.t] || { r: 0, w: 0 };
        if (ok) a.r++; else a.w++; this.S.typeAcc[this.ty.q.t] = a; this.stat('type');
      },
      /* ===== Dictation ===== */
      diNext() {
        const list = QUESTIONS.map(q => q.q).filter(q => q.split(' ').length <= 12 && q !== this.di.q);
        this.di.q = rnd(list); this.di.input = ''; this.di.res = null; this.di.plays = 0; this.diPlay();
      },
      diPlay(slow) { this.di.plays++; this.speak(this.di.q, slow ? 0.6 : null); },
      diCheck() {
        const first = !this.di.res; const r = diffWords(this.di.q, this.di.input); this.di.res = r;
        if (first) { this.stat('dict'); r.missed.forEach(w => { this.S.missed[w] = (this.S.missed[w] || 0) + 1; }); }
      },
      /* ===== Nghe ý chính ===== */
      giNext() {
        const it = rnd(GIST.filter(g => !this.gi.it || g.text !== this.gi.it.text));
        this.gi.it = it; this.gi.opts = shuffle(it.opts.map((o, i) => ({ o, ok: i === it.ok }))); this.gi.picked = -1; this.giPlay();
      },
      giPlay(slow) { this.speak(this.gi.it.text, slow ? 0.65 : null); },
      giPick(i) { if (this.gi.picked >= 0) return; this.gi.picked = i; this.stat('gist'); const t = this.gi.it.t, a = this.S.typeAcc[t] || { r: 0, w: 0 }; if (this.gi.opts[i].ok) a.r++; else a.w++; this.S.typeAcc[t] = a; },
      /* ===== Shadowing ===== */
      shList() { return this.sh.pool.filter(p => this.sh.kind === 'Tất cả' || p.kind === this.sh.kind); },
      shNext() { this.recReset(); const l = this.shList().filter(p => !this.sh.cur || p.text !== this.sh.cur.text); this.sh.cur = rnd(l); this.sh.score = null; this.sh.plays = 0; this.shPlay(); },
      shPlay(slow) { this.sh.plays++; this.speak(this.sh.cur.text, slow ? 0.65 : null); },
      shRec() { this.onRecDone = () => { this.stat('shadow'); setTimeout(() => { this.sh.score = R.heard ? diffWords(this.sh.cur.text, R.heard).score : -1; }, 400); }; this.recStart(); },

      /* ===== Từ vựng (lặp lại cách quãng) ===== */
      vStart() {
        const inG = c => this.v.group === 'Tất cả' || c.group === this.v.group;
        const due = shuffle(VOCAB.filter(c => inG(c) && this.S.srs[c.id] && this.S.srs[c.id].due <= this.today));
        const left = String(this.v.group).startsWith('IT30') ? 999 : Math.max(0, this.perDay - this.newUsed);
        const news = VOCAB.filter(c => inG(c) && !this.S.srs[c.id]).slice(0, left);
        this.v.queue = due.concat(news); this.v.i = 0; this.v.flip = false; this.v.active = true; this.v.done = 0;
        if (this.vcard) this.vSpeak();
      },
      vSpeak() { if (this.vcard) this.speak(this.vcard.en.replace(/ \/ /g, ', ').replace(/…/g, '').replace(/___/g, 'blank'), 0.85); },
      vFlip() { this.v.flip = true; },
      vRate(r) {
        const c = this.vcard; if (!c) return;
        const cur = this.S.srs[c.id] || { box: 0, due: this.today, seen: 0 };
        if (!this.S.srs[c.id]) { this.S.newToday = { d: this.today, n: this.newUsed + 1 }; }
        if (r === 'again') { cur.box = 1; cur.due = this.today; if ((c._re || 0) < 3) { c._re = (c._re || 0) + 1; this.v.queue.push(c); } }
        else if (r === 'hard') { cur.due = addDays(this.today, 1); }
        else { cur.box = Math.min(5, cur.box + 1); cur.due = addDays(this.today, INTERVALS[cur.box]); }
        cur.seen = (cur.seen || 0) + 1; this.S.srs[c.id] = cur; this.stat('vocab'); this.v.done++;
        this.v.i++; this.v.flip = false;
        if (this.vcard) this.vSpeak(); else this.v.active = false;
      },

      /* ===== Chat nhanh: hỏi đáp ngắn bằng giọng nói, chấm theo ý chính, trắc nghiệm từ vựng ===== */
      chHub() { this.chStop(); const c = this.ch; c.mode = ''; c.msgs = []; c.phase = ''; c.typing = false; c.combo = 0; c.timeLeft = 0; setTimeout(() => { const el = this.$refs.chBody; if (el) el.scrollTop = 0; }, 30); },
      chBack() { if (this.ch.mode) this.chHub(); else this.go('home'); },
      chStop() {
        this.chCancelSend(); clearInterval(this._recT);
        if (this._mr) { this._chDiscard = true; try { this._mr.stop(); } catch (e) { /* bỏ qua */ } this._mr = null; }
        if (this._stream) { this._stream.getTracks().forEach(t => t.stop()); this._stream = null; }
        (this._takeUrls || []).forEach(u => URL.revokeObjectURL(u)); this._takeUrls = []; this.ch.recOn = false;
        this._chTok = (this._chTok || 0) + 1; clearInterval(this._chI); this._chI = null;
        if (window.speechSynthesis) speechSynthesis.cancel();
        if (this._rec) { try { this._rec.abort(); } catch (e) { /* bỏ qua */ } this._rec = null; } this.ch.listening = false;
      },
      chSay(t) { if (this.S.chat.speak) this.speak(t, 0.9); },
      chScroll() { this.$nextTick(() => { const el = this.$refs.chBody; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); }); },
      chPush(m) { const c = this.ch; c.msgs.push(Object.assign({ id: ++this._chId, open: false, vi: false, full: false }, m)); if (c.msgs.length > 70) c.msgs.splice(0, c.msgs.length - 70); this.chScroll(); },
      async chBot(m, delay) {
        const t = this._chTok; this.ch.typing = true; this.chScroll();
        await new Promise(r => setTimeout(r, delay === undefined ? 600 : delay));
        if (t !== this._chTok) return false;
        this.ch.typing = false; this.chPush(Object.assign({ from: 'bot' }, m)); return true;
      },
      chAddXp(n) {
        if (!n) return; const c = this.S.chat, before = this.chLevelOf(c.xp).n;
        c.xp += n; c.days[this.today] = (c.days[this.today] || 0) + n;
        const ks = Object.keys(c.days).sort(); while (ks.length > 70) delete c.days[ks.shift()];
        this.ch.gained += n; this.ch.pop = { n, k: Date.now() };
        const lv = this.chLevelOf(c.xp); if (lv.n > before) this.chPush({ from: 'sys', text: 'Lên cấp ' + lv.n + ': ' + lv.title + '!' });
      },
      chLevelOf(xp) { const n = Math.floor(Math.sqrt(xp / 40)) + 1, lo = 40 * (n - 1) * (n - 1), hi = 40 * n * n; return { n, title: ['Intern', 'Junior', 'Mid', 'Senior', 'Tech Lead', 'Architect', 'Principal'][Math.min(n - 1, 6)], pct: Math.round((xp - lo) * 100 / (hi - lo)), left: hi - xp }; },
      chFx(ok) {
        if (this.S.chat.vib && navigator.vibrate) navigator.vibrate(ok ? 18 : [40, 40, 40]);
        if (!this.S.chat.sfx) return;
        try {
          const A = this._ac = this._ac || new (window.AudioContext || window.webkitAudioContext)(); const o = A.createOscillator(), g = A.createGain();
          o.type = 'sine'; o.frequency.value = ok ? 660 : 180; g.gain.setValueAtTime(.08, A.currentTime); g.gain.exponentialRampToValueAtTime(.001, A.currentTime + .22);
          if (ok) o.frequency.setValueAtTime(880, A.currentTime + .09); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + .22);
        } catch (e) { /* bỏ qua */ }
      },
      chStart(mode, opt) {
        this.chStop(); const c = this.ch, S = this.S.chat, t = this._chTok; opt = opt || {};
        Object.assign(c, { mode, msgs: [], typing: false, qi: 0, input: '', phase: '', opts: [], pick: -1, combo: 0, maxCombo: 0, score: 0, right: 0, wrong: 0, gained: 0, missed: [], hints: 0, stars: 0, micErr: '', pop: null, cur: null, q: null });
        c.rounds = mode === 'iv' ? (opt.force ? opt.force.length : 5) : mode === 'talk' ? 8 : mode === 'rush' ? 999 : 10;
        if (mode === 'ask') return this.chAskInit();
        if (mode === 'read') return this.chReadInit(opt.id);
        if (mode === 'intro') return this.chIntroInit();
        if (mode === 'iv' || mode === 'talk') {
          c.queue = opt.force ? opt.force.filter(Boolean) : CHAT.ivPool(S.ivPool, S.ivDone, S.weak);
          const fu = (window.QUESTIONS || []).filter(q => q.t === 'follow' && ANS[q.q]);
          if (mode === 'talk') { const pick = CHAT.shuffle(fu).slice(0, 2); c.queue = c.queue.filter(q => !pick.includes(q)); c.queue.splice(3, 0, pick[0]); c.queue.splice(6, 0, pick[1]); c.queue = c.queue.filter(Boolean); }
          this.chBot({ t: 'txt', text: mode === 'iv' ? "Hi! I'm Alex. Five quick questions. Short answers are fine." : "Hi, I'm Alex. Let's have a short interview chat. Answer in one or two sentences.", vi: mode === 'iv' ? 'Chào bạn! 5 câu hỏi nhanh. Trả lời ngắn, đúng ý là được.' : 'Trò chuyện phỏng vấn ngắn, 8 lượt. Mỗi lượt nói 1 đến 2 câu.' }, 350).then(ok => { if (ok) this.chAsk(); });
        } else {
          c.deck = CHAT.deck(S.vPool, S.weakV); c.timeLeft = 60;
          const intro = { quiz: ['Ten quick word checks. Tap the right meaning.', '10 câu hỏi từ vựng. Chạm nghĩa đúng.'], listen: ['Listen, then pick the meaning. Earphones on!', 'Nghe rồi chọn nghĩa. Hợp lúc đi đường.'], rush: ['60 seconds. Build a combo. Ready?', '60 giây. Đúng liên tiếp để nhân điểm.'] }[mode];
          this.chBot({ t: 'txt', text: intro[0], vi: intro[1] }, 350).then(ok => { if (ok) this.chQuizNext(); });
        }
        if (t !== this._chTok) return;
      },
      /* --- phỏng vấn: hỏi bằng giọng nói, trả lời ngắn --- */
      async chAsk() {
        const c = this.ch; const q = c.queue[c.qi % c.queue.length]; c.q = q; c.hints = 0; c.input = ''; c.res = null;
        const lead = c.mode === 'talk' && c.qi > 0 ? (q.t === 'follow' ? 'Interesting. Let me follow up. ' : rnd(['Okay. ', 'Got it. ', 'Thanks. Next question. ', 'Alright. '])) : '';
        const ok = await this.chBot({ t: 'q', text: q.q, lead, vi: false, show: false, hide: this.chHide(), viText: (window.Q_VI || {})[q.q] || '', n: c.qi + 1, of: c.rounds, follow: q.t === 'follow' }, c.qi ? 700 : 500);
        if (!ok) return; c.phase = 'answer'; this.chSay(lead + q.q);
        if (!c.typeMode && this.chHasMic && this.S.chat.autoMic) {
          const t = this._chTok; await new Promise(r => setTimeout(r, 500));
          for (let i = 0; i < 80 && window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending); i++) await new Promise(r => setTimeout(r, 200));
          await new Promise(r => setTimeout(r, 600)); // cho het tieng vang cua loa
          if (t === this._chTok && c.phase === 'answer' && !c.input && !c.listening) this.chMic();
        }
      },
      chCountSend() {
        this.chCancelSend(); const c = this.ch; c.sendIn = 3;
        this._chSend = setInterval(() => { c.sendIn--; if (c.sendIn <= 0) { this.chCancelSend(); if (c.phase === 'answer' && c.input.trim()) this.chSend(); } }, 1000);
      },
      chCancelSend() { clearInterval(this._chSend); this._chSend = null; this.ch.sendIn = 0; },
      chScoreText(q, text) { return CHAT.score(q, text); },
      async chSend() {
        const c = this.ch, text = (c.input || '').trim(); if (!text || c.phase !== 'answer') return; this.chCancelSend();
        if (this._rec) { try { this._rec.abort(); } catch (e) { /* bỏ qua */ } this._rec = null; c.listening = false; }
        if ((text.match(/[à-ỹ]/gi) || []).length >= 3) { this.chPush({ from: 'me', text }); c.input = ''; await this.chBot({ t: 'txt', text: 'Please answer in English. Even three or four words are OK.', vi: 'Hãy trả lời bằng tiếng Anh nhé, 3 đến 4 từ khóa cũng được.' }, 400); return; }
        c.phase = 'wait'; this.chPush({ from: 'me', text }); c.input = '';
        const q = c.q, r = CHAT.score(q.q, text);
        const base = [0, 5, 12, 20][r.stars], xp = r.stars ? Math.max(3, base - c.hints * 2) : 0;
        const reac = [['No worries. Let us learn this one.', 'Không sao, cùng học câu này.'], ['Hmm, you touched one idea. Here is the full picture.', 'Mới chạm một ý. Xem đầy đủ nhé.'], [rnd(['Good! One more idea would make it perfect.', 'Nice start. Add a little more.']), 'Khá tốt! Thêm một ý nữa là hoàn hảo.'], [rnd(['Spot on!', 'Exactly. Clear and short.', 'Great answer!']), 'Chuẩn ý!']][r.stars];
        const ok = await this.chBot({ t: 'txt', text: reac[0], vi: reac[1] }, 450); if (!ok) return;
        this.chAddXp(xp); this.chFx(r.stars >= 2);
        const S = this.S.chat; S.ivDone[q.q] = 1; if (r.stars >= 3) delete S.weak[q.q]; else if (r.stars < 2) S.weak[q.q] = (S.weak[q.q] || 0) + 1;
        if (r.stars >= 2) c.right++; else c.wrong++; c.stars += r.stars; c.score += xp; this.stat('chat');
        c.res = { stars: r.stars, xp };
        await this.chBot({ t: 'res', q: q.q, keys: r.keys, hit: r.hit, total: r.total, stars: r.stars, xp, ans: (window.ANS_SHORT || {})[q.q] || ANS[q.q] || '', fullAns: ANS[q.q] || '', viAns: (window.ANS_VI || {})[q.q] || '', open: r.stars < 3 }, 350);
        c.phase = 'result';
      },
      async chIdk() {
        const c = this.ch; if (c.phase !== 'answer') return; c.phase = 'wait'; const q = c.q;
        if (this._rec) { try { this._rec.abort(); } catch (e) { /* bỏ qua */ } this._rec = null; c.listening = false; }
        this.chPush({ from: 'me', text: "I don't know." }); c.wrong++;
        this.S.chat.weak[q.q] = (this.S.chat.weak[q.q] || 0) + 1; this.S.chat.ivDone[q.q] = 1;
        const ks = CHAT.keys(q.q).map(k => ({ w: k.w, hit: false }));
        if (!(await this.chBot({ t: 'txt', text: 'No problem. Listen to the idea, then say it back.', vi: 'Không sao. Nghe ý chính rồi nói lại.' }, 400))) return;
        await this.chBot({ t: 'res', q: q.q, keys: ks, hit: 0, total: ks.length, stars: 0, xp: 0, ans: (window.ANS_SHORT || {})[q.q] || ANS[q.q] || '', fullAns: ANS[q.q] || '', viAns: (window.ANS_VI || {})[q.q] || '', open: true }, 300);
        c.phase = 'result'; this.chSay((window.ANS_SHORT || {})[q.q] || '');
      },
      chHint() {
        const c = this.ch; if (c.phase !== 'answer' || c.hints >= 3) return; const k = CHAT.keys(c.q.q)[c.hints]; if (!k) return; c.hints++;
        this.chPush({ from: 'bot', t: 'txt', text: 'Hint: mention "' + k.w + '".', vi: 'Gợi ý: nhắc tới "' + k.w + '". (trừ 2 điểm)' });
      },
      chOverride() {
        const c = this.ch; if (c.phase !== 'result' || !c.res || c.res.stars >= 3 || c.res.over) return;
        const old = c.res.stars, add = 20 - [0, 5, 12][old]; c.res.over = true; c.res.stars = 3; this.chAddXp(Math.round(add / 2)); c.stars += 3 - old; if (c.wrong) c.wrong--; c.right++;
        delete this.S.chat.weak[c.q.q]; this.chPush({ from: 'sys', text: 'Đã tính là đúng ý' });
      },
      chNext() {
        const c = this.ch; if (c.phase !== 'result' && c.phase !== 'next') return;
        if (c.mode === 'ask') { c.phase = 'ask'; c.sub = ''; return; }
        if (c.mode === 'read') return this.chReadNext();
        c.qi++;
        if (c.qi >= c.rounds) return this.chFinish();
        c.mode === 'iv' || c.mode === 'talk' ? this.chAsk() : this.chQuizNext();
      },
      /* --- trắc nghiệm từ vựng --- */
      async chQuizNext() {
        const c = this.ch, card = c.deck[c.qi % c.deck.length];
        const dir = c.mode === 'listen' ? 'listen' : Math.random() < 0.6 ? 'en2vi' : 'vi2en';
        const qz = CHAT.quiz(card, this.S.chat.vPool, dir === 'listen' ? 'en2vi' : dir); qz.dir = dir; c.cur = qz; c.opts = qz.opts; c.pick = -1; c.phase = 'wait';
        const fast = c.mode === 'rush';
        const ok = await this.chBot({ t: 'quiz', dir, prompt: qz.prompt, n: c.qi + 1, of: c.mode === 'rush' ? 0 : c.rounds }, fast ? 120 : 400); if (!ok) return;
        c.phase = 'pick'; this.chScroll(); setTimeout(() => this.chScroll(), 120);
        if (c.mode === 'rush' && !this._chI) { c.timeLeft = 60; this._chI = setInterval(() => { if (c.phase === 'done') return; c.timeLeft--; if (c.timeLeft <= 0) this.chFinish(); }, 1000); }
        if (dir === 'listen' || (dir === 'en2vi' && this.S.chat.speak && c.mode !== 'rush')) this.chSay(card.en.replace(/ \/ /g, ', ').replace(/…/g, ''));
      },
      async chPick(i) {
        const c = this.ch; if (c.phase !== 'pick') return; if (c.mode === 'read') return this.chRPick(i); c.phase = 'wait'; c.pick = i; const o = c.opts[i], card = c.cur.card, t = this._chTok, S = this.S.chat;
        this.chPush({ from: 'me', text: o.t });
        if (o.ok) {
          c.combo++; c.maxCombo = Math.max(c.maxCombo, c.combo); const mult = Math.min(4, 1 + Math.floor(c.combo / 3)), xp = c.mode === 'rush' ? 10 * mult : 8;
          c.right++; c.score += xp; this.chAddXp(xp); this.chFx(true); delete S.weakV[card.id]; this.stat('chat');
          if (c.mode === 'rush') { if (c.combo % 3 === 0) this.chPush({ from: 'sys', text: 'Combo x' + mult }); await new Promise(r => setTimeout(r, 380)); }
          else { if (!(await this.chBot({ t: 'ok', text: rnd(['Correct!', 'Nice one!', 'Exactly!', 'You got it!']), card, combo: c.combo }, 250))) return; await new Promise(r => setTimeout(r, 500)); }
          if (t !== this._chTok || c.phase === 'done') return; this.chNext2();
        } else {
          c.combo = 0; c.wrong++; this.chFx(false); S.weakV[card.id] = 1; c.missed.push(card); this.stat('chat');
          const cur = this.S.srs[card.id]; if (cur) { cur.due = this.today; cur.box = Math.min(cur.box, 1); }
          this.chPush({ from: 'bot', t: 'fix', card, dir: c.cur.dir });
          if (c.mode === 'rush') { await new Promise(r => setTimeout(r, 1300)); if (t !== this._chTok || c.phase === 'done') return; this.chNext2(); } else { c.phase = 'next'; this.chSay(card.en.replace(/ \/ /g, ', ').replace(/…/g, '')); }
        }
      },
      chNext2() { const c = this.ch; c.qi++; if (c.mode !== 'rush' && c.qi >= c.rounds) return this.chFinish(); this.chQuizNext(); },
      async chFinish() {
        const c = this.ch, S = this.S.chat; if (c.phase === 'done') return; clearInterval(this._chI); this._chI = null; const mode = c.mode; c.phase = 'done'; c.typing = false;
        const total = c.right + c.wrong, acc = total ? Math.round(c.right * 100 / total) : 0; let newBest = false;
        if (mode === 'rush' && c.score > (S.best.rush || 0)) { S.best.rush = c.score; newBest = true; }
        S.played++; S.right += c.right; S.wrong += c.wrong; const bonus = mode === 'rush' ? 0 : 10; this.chAddXp(bonus);
        this.chPush({ from: 'bot', t: 'sum', mode, score: c.score + bonus, right: c.right, total, acc, stars: c.stars, maxStars: c.rounds * 3, maxCombo: c.maxCombo, newBest, best: S.best.rush || 0, missed: c.missed.slice(0, 8), goal: this.chToday >= S.goal });
        this.chFx(true);
      },

      /* --- Đọc hiểu: đọc đoạn ngắn, chạm từ khó, trả lời 2 câu --- */
      async chReadInit(id) {
        const c = this.ch, S = this.S.chat, R = IT30.READS;
        const rd = R.find(r => r.id === id) || R.find(r => !S.readDone[r.id]) || CHAT.rnd(R);
        c.rd = rd; c.rq = 0; c.rounds = rd.qs.length; c.phase = 'wait';
        if (!(await this.chBot({ t: 'txt', text: 'Read this short text. Tap any hard word, then answer two questions.', vi: 'Đọc đoạn ngắn này. Chạm vào từ khó để xem nghĩa, rồi trả lời 2 câu hỏi.' }, 350))) return;
        this.chPush({ from: 'bot', t: 'read', rd, gl: false, trn: false });
        this.chPush({ from: 'bot', t: 'txt', text: 'Ready for the questions?', vi: 'Đọc xong rồi thì bấm "Tiếp" để trả lời.' });
        c.phase = 'next'; c.readIntro = true;
      },
      async chReadNext() {
        const c = this.ch, rd = c.rd; c.readIntro = false;
        if (c.rq >= rd.qs.length) { this.S.chat.readDone[rd.id] = 1; return this.chFinish(); }
        const q = rd.qs[c.rq]; c.phase = 'wait'; c.pick = -1;
        c.opts = CHAT.shuffle(q[1].map((t, i) => ({ t, ok: i === q[2] })));
        if (!(await this.chBot({ t: 'quiz', dir: 'read', prompt: q[0], n: c.rq + 1, of: rd.qs.length }, 400))) return;
        c.phase = 'pick'; this.chScroll(); setTimeout(() => this.chScroll(), 120);
      },
      async chRPick(i) {
        const c = this.ch, q = c.rd.qs[c.rq], o = c.opts[i], S = this.S.chat; c.phase = 'wait'; c.pick = i;
        this.chPush({ from: 'me', text: o.t });
        if (o.ok) { c.right++; c.score += 12; this.chAddXp(12); this.chFx(true); } else { c.wrong++; this.chFx(false); }
        this.stat('chat');
        await this.chBot({ t: 'txt', text: o.ok ? 'Correct!' : 'Not quite. Check the text again.', vi: q[3] }, 300);
        c.rq++; c.phase = 'next';
      },

      /* --- Hỏi Alex: kiến thức Java Core, Spring, Spring Boot (tìm trong kho cheat sheet + hỏi đáp phỏng vấn) --- */
      chHide() { return !!(this.S.chat.hideText && this.S.chat.speak && window.speechSynthesis); },
      chFmt(n) { n = Math.max(0, n | 0); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); },
      async chAskInit() {
        const c = this.ch; c.phase = 'wait';
        const ok = await this.chBot({ t: 'txt', text: 'Hi! Ask me anything about Java Core, Spring or Spring Boot.', vi: 'Hỏi mình bất cứ điều gì về Java Core, Spring, Spring Boot. Hỏi bằng tiếng Việt hay tiếng Anh đều được.' }, 350); if (!ok) return;
        this.chPush({ from: 'bot', t: 'chips', text: 'Thử hỏi:', chips: CHAT.kbSuggest(6) }); c.phase = 'ask';
      },
      chGroup(id) {
        const g = CHAT.KB_GROUPS.find(x => x.id === id); if (!g || this.ch.phase !== 'ask') return;
        this.chPush({ from: 'me', text: g.n }); const docs = CHAT.kbGroup(id);
        this.chPush({ from: 'bot', t: 'chips', text: g.n + ': ' + docs.length + ' chủ đề. Chạm để xem.', chips: docs.map(d => ({ label: d.q.length > 80 ? d.q.slice(0, 77) + '…' : d.q, q: d.q })), long: true });
      },
      async chAskSend(text) {
        const c = this.ch; text = (text || c.ask || '').trim(); if (!text || c.phase !== 'ask') return; c.ask = ''; c.phase = 'wait';
        this.chPush({ from: 'me', text });
        const r = CHAT.kbSearch(text, 4), top = r[0], ok = top && (top.cov > 0 || top.s >= 15) && top.s >= 6;
        if (ok) {
          const rel = r.slice(1).filter(x => x.s >= top.s * 0.45).slice(0, 3).map(x => ({ label: x.d.q.length > 70 ? x.d.q.slice(0, 67) + '…' : x.d.q, q: x.d.q }));
          await this.chBot({ t: 'kb', d: top.d, rel, more: { e: false, pts: false, code: false, full: false } }, 700);
        } else {
          const M = this.S.chat.miss; if (!M.some(x => x.q.toLowerCase() === text.toLowerCase())) { M.unshift({ q: text, d: this.today }); if (M.length > 40) M.pop(); }
          if (await this.chBot({ t: 'txt', text: "I don't have a good answer for that yet. I saved your question.", vi: 'Mình chưa có đáp án tốt cho câu này, đã ghi lại câu hỏi để bổ sung. Thử gõ từ khóa ngắn (ví dụ: bean, transactional, hashmap) hoặc chọn một chủ đề bên dưới.' }, 600))
            this.chPush({ from: 'bot', t: 'chips', text: 'Có thể bạn muốn hỏi:', chips: r.length ? r.slice(0, 3).map(x => ({ label: x.d.q.length > 70 ? x.d.q.slice(0, 67) + '…' : x.d.q, q: x.d.q })) : CHAT.kbSuggest(4) });
        }
        c.phase = 'ask';
      },
      chFu(fu) { return String(fu || '').replace(/\s*\(.*$/, '').trim(); },
      async chCheck(d) {
        const c = this.ch; if (c.phase !== 'ask') return; c.phase = 'wait'; c.q = { q: d.q, t: 'def' }; c.hints = 0; c.input = ''; c.res = null; c.sub = 'check';
        const ok = await this.chBot({ t: 'q', text: d.q, lead: 'Your turn. Say it in your own words. ', vi: false, show: false, hide: this.chHide(), viText: (window.Q_VI || {})[d.q] || '', n: 1, of: 1, check: true }, 450);
        if (!ok) return; c.phase = 'answer'; this.chSay('Your turn. ' + d.q);
      },
      /* --- Tự giới thiệu: ghi âm, nghe lại. Bản ghi chỉ nằm trong bộ nhớ của cuộc trò chuyện, thoát là xóa --- */
      async chIntroInit() {
        const c = this.ch; c.phase = 'wait'; this._takeUrls = [];
        if (!(await this.chBot({ t: 'txt', text: "Let's practise your self-introduction. Press the mic and talk for about one minute.", vi: 'Luyện tự giới thiệu: bấm micro và nói khoảng 1 phút, rồi nghe lại. Bản ghi chỉ nằm trong cuộc trò chuyện này, thoát ra là xóa hết.' }, 350))) return;
        if (!(await this.chBot({ t: 'q', text: 'Can you introduce yourself?', lead: '', vi: false, show: true, hide: false, viText: 'Bạn giới thiệu về bản thân được không?', n: 1, of: 1, intro: true }, 500))) return;
        c.phase = 'iready'; this.chSay('Can you introduce yourself?');
      },
      chIntroHelp() {
        const sample = (this.INTRO_SAMPLE || []).map(x => x[0]), mine = (this.S.profile && this.S.profile.intro) || '';
        this.chPush({ from: 'bot', t: 'ihelp', mine, sample, tip: (PF.find(x => x.k === 'intro') || {}).tip || '' });
      },
      async chRecToggle() {
        const c = this.ch;
        if (c.recOn) { try { this._mr.stop(); } catch (e) { /* bỏ qua */ } return; }
        if (!navigator.mediaDevices || !window.MediaRecorder) { c.micErr = 'Trình duyệt chưa hỗ trợ ghi âm. Hãy mở bằng Chrome, qua HTTPS hoặc localhost.'; return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); if (window.speechSynthesis) speechSynthesis.cancel();
          const mr = new MediaRecorder(stream), chunks = []; this._mr = mr; this._stream = stream; this._chDiscard = false;
          mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
          mr.onstop = () => {
            clearInterval(this._recT); stream.getTracks().forEach(t => t.stop()); this._stream = null; c.recOn = false; this._mr = null;
            if (this._chDiscard) { this._chDiscard = false; return; }
            const secs = c.recSecs; if (secs < 2) { c.micErr = 'Bản ghi quá ngắn, hãy thử lại.'; return; }
            const url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); (this._takeUrls = this._takeUrls || []).push(url); c.takes++;
            this.chPush({ from: 'me', t: 'take', url, secs, n: c.takes }); this.chIntroFeedback(secs);
          };
          mr.start(); c.recOn = true; c.recSecs = 0; c.micErr = ''; c.phase = 'irec';
          this._recT = setInterval(() => { c.recSecs++; if (c.recSecs >= 180) { try { mr.stop(); } catch (e) { /* bỏ qua */ } } }, 1000);
        } catch (e) { c.micErr = 'Chưa dùng được micro. Trên điện thoại cần HTTPS và cho phép micro.'; }
      },
      async chIntroFeedback(secs) {
        const c = this.ch, t = this._chTok; c.phase = 'wait';
        const f = secs < 25 ? ['That was short. Add your experience, your tech stack and one project.', 'Hơi ngắn: thêm số năm kinh nghiệm, công nghệ và một dự án nổi bật.'] : secs <= 100 ? ['Good length! Now listen to yourself.', 'Độ dài tốt (khoảng 1 phút). Nghe lại để chỉnh nhịp và chỗ vấp.'] : ['That is a bit long. Try to stay under ninety seconds.', 'Hơi dài: cố gắng dưới 90 giây, bỏ chi tiết phụ.'];
        if (secs >= 20 && c.takes <= 3) this.chAddXp(10);
        if (await this.chBot({ t: 'txt', text: f[0], vi: f[1] }, 500)) this.chPush({ from: 'bot', t: 'selfchk' });
        if (t === this._chTok) c.phase = 'iready';
      },
      chSelf(k) {
        const L = { ok: ['Great. Record again and try to keep this rhythm.', 'Tốt. Ghi lại lần nữa và giữ nhịp này.'], stuck: ['Stuck words are normal. Write the hard sentence, say it three times slowly, then record again.', 'Vấp là bình thường. Chọn câu khó, nói chậm 3 lần rồi ghi lại.'], forget: ['Use the 5 steps: name, years, tech, last project, goal. Tap "Gợi ý khung bài" and look once.', 'Nhớ 5 bước: tên, số năm, công nghệ, dự án gần nhất, mục tiêu. Bấm "Gợi ý khung bài" xem một lần.'] }[k];
        this.chPush({ from: 'me', text: { ok: 'Trôi chảy', stuck: 'Hay bị vấp', forget: 'Quên ý' }[k] }); this.chPush({ from: 'bot', t: 'txt', text: L[0], vi: L[1] });
      },
      /* --- micro: nói rồi tự chuyển thành chữ --- */
      chMic() {
        const c = this.ch; const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { c.micErr = 'Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy dùng Chrome, hoặc bấm nút micro trên bàn phím điện thoại.'; c.typeMode = true; return; }
        if (c.listening) { try { this._rec.stop(); } catch (e) { /* bỏ qua */ } return; }
        if (c.phase !== 'answer') return; c.micErr = ''; this.chCancelSend(); if (window.speechSynthesis) speechSynthesis.cancel();
        const r = this._rec = new SR(); r.lang = 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1; let got = '';
        r.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; got = t; c.input = t; };
        r.onerror = e => { c.listening = false; c.micErr = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Chưa dùng được micro. Trên điện thoại cần mở bằng HTTPS và cho phép micro. Bạn vẫn có thể gõ, hoặc dùng micro của bàn phím.' : e.error === 'no-speech' ? 'Chưa nghe thấy giọng. Bấm micro và nói lại.' : e.error === 'network' ? 'Nhận giọng nói cần mạng. Hãy kiểm tra kết nối.' : ''; };
        r.onend = () => { c.listening = false; if (this._rec === r) { this._rec = null; if (got.trim().split(/\s+/).length >= 2 && this.S.chat.autoSend && c.phase === 'answer') this.chCountSend(); } };
        try { r.start(); c.listening = true; } catch (e) { c.listening = false; }
      },

      /* ===== Lưu bản ghi âm lên server (theo tài khoản) ===== */
      async saveRec(label) {
        if (!R.blob || R.saving || R.saved) return;
        R.saving = true; R.saveMsg = '';
        try {
          const headers = { 'Content-Type': (R.mime || 'audio/webm').split(';')[0] + (/codecs=/.test(R.mime || '') ? ';' + R.mime.split(';').slice(1).join(';') : '') };
          if (TOKEN) headers.Authorization = 'Bearer ' + TOKEN;
          const r = await fetch('/api/recordings?label=' + encodeURIComponent((label || 'Bản ghi').slice(0, 190)) + '&secs=' + (R.secs || 0), { method: 'POST', headers, body: R.blob });
          if (!r.ok) { let m = 'Lỗi ' + r.status; try { m = (await r.json()).error || m; } catch (e) { } throw new Error(m); }
          R.saved = true; R.saveMsg = 'Đã lưu vào "Bản ghi âm".';
        } catch (e) { R.saveMsg = 'Chưa lưu được: ' + e.message; } finally { R.saving = false; }
      },
      async loadRecs() {
        this.recs.loading = true; this.recs.err = '';
        try { const j = await this.api('/recordings'); this.recs.items = j.items; this.recs.total = j.totalBytes; this.recs.max = j.maxBytes; } catch (e) { this.recs.err = e.message; }
        this.recs.loading = false;
      },
      async playRec(it) {
        this.recs.err = '';
        try {
          const r = await fetch('/api/recordings/' + it.id + '/audio', { headers: { Authorization: 'Bearer ' + TOKEN } });
          if (!r.ok) throw new Error('Lỗi ' + r.status);
          const b = await r.blob(); if (this.recs.url) URL.revokeObjectURL(this.recs.url);
          this.recs.url = URL.createObjectURL(b); this.recs.playing = it.id;
        } catch (e) { this.recs.err = 'Không mở được bản ghi: ' + e.message; }
      },
      async delRec(it) {
        if (!confirm('Xóa bản ghi này?')) return;
        try { await this.api('/recordings/' + it.id, 'DELETE'); if (this.recs.playing === it.id) { this.recs.playing = null; this.recs.url = ''; } await this.loadRecs(); } catch (e) { this.recs.err = e.message; }
      },
      mb(b) { return (b / 1048576).toFixed(b > 10485760 ? 0 : 1) + ' MB'; },
      practiceQ(q) { this.go('speak'); this.sp.tab = 'frame'; this.sp.tid = q.t; this.sp.q = q; this.sp.showEx = false; this.speak(q.q); },

      /* ===== Ngắt nghỉ & nhấn từ ===== */
      dlParse(raw) {
        const out = [];
        raw.split(/\s+/).forEach(t => { if (t === '|') { if (out.length) out[out.length - 1].p = true; } else out.push({ w: t.replace(/\*/g, ''), st: /\*/.test(t), p: false }); });
        return out;
      },
      dlPick(i) { this.recReset(); this.dl.i = i; this.dl.st = {}; this.dl.ps = {}; this.dl.done = false; },
      dlNext() { this.dlPick((this.dl.i + 1) % window.DELIV.length); },
      dlReset() { this.dl.st = {}; this.dl.ps = {}; this.dl.done = false; },
      /* đọc mẫu có nhấn (chậm hơn, cao giọng hơn) và có nghỉ ~1 giây ở dấu | */
      dlSpeak(slow) {
        if (!window.speechSynthesis) { alert('Trình duyệt này không hỗ trợ đọc giọng nói. Hãy dùng Chrome hoặc Edge.'); return; }
        speechSynthesis.cancel(); const tok = (this.dl.tok = (this.dl.tok || 0) + 1);
        const segs = []; let cur = null;
        this.dlWords.forEach(w => {
          if (!cur || cur.st !== w.st) { cur = { st: w.st, t: '', pause: false }; segs.push(cur); }
          cur.t += (cur.t ? ' ' : '') + w.w;
          if (w.p) { cur.pause = true; cur = null; }
        });
        const base = slow ? 0.65 : this.S.cfg.rate; const v = this.pickVoice(); let i = 0;
        const next = () => {
          if (tok !== this.dl.tok || i >= segs.length) return;
          const s = segs[i++], u = new SpeechSynthesisUtterance(s.t); u.lang = 'en-US'; if (v) u.voice = v;
          u.rate = s.st ? base * 0.8 : base; u.pitch = s.st ? 1.3 : 0.95; u.volume = s.st ? 1 : 0.85;
          u.onend = () => { if (s.pause) setTimeout(next, slow ? 1000 : 700); else next(); };
          speechSynthesis.speak(u);
        };
        setTimeout(next, 40);
      },
      dlTogSt(k) { if (!this.dl.done) this.dl.st[k] = !this.dl.st[k]; },
      dlTogP(k) { if (!this.dl.done) this.dl.ps[k] = !this.dl.ps[k]; },
      dlCheck() { this.dl.done = true; },
      dlRec() { this.onRecDone = () => this.stat('speak'); this.recStart(); },
      scSave(label, v) {
        if (!this.S.selfChecks) this.S.selfChecks = [];
        this.S.selfChecks.unshift({ d: this.today, l: label, pace: v.pace, pause: v.pause, stress: v.stress, struct: v.struct });
        this.S.selfChecks.splice(60);
        const weak = window.SC_ITEMS.filter(it => v[it.k] === 1).map(it => it.t);
        if (weak.length) this.S.log.unshift({ d: this.today, t: 'Tự chấm bản ghi, cần sửa: ' + weak.join(', ') });
      },

      /* ===== Nói: trả lời theo khung + kho STAR ===== */
      spPick(tid) { this.sp.tid = tid; this.spNext(); },
      spNext() { this.recReset(); const l = this.spQuestions.filter(q => !this.sp.q || q.q !== this.sp.q.q); this.sp.q = rnd(l.length ? l : this.spQuestions); this.sp.showEx = false; this.speak(this.sp.q.q); },
      spRec() { this.onRecDone = () => this.stat('speak'); this.recStart(); },
      starSet(f, v) { const s = this.S.stories[this.sp.starIdx] || {}; s[f] = v; this.S.stories[this.sp.starIdx] = s; },
      starTextAt(i) { const s = this.S.stories[i] || {}; return [s.s, s.t, s.a, s.r].filter(Boolean).join(' '); },
      starTextFilled(i) { const s = this.S.stories[i] || {}; return !!(s.s || s.a); },
      pfFilled(sel) { return sel.startsWith('s:') ? this.starTextFilled(Number(sel.slice(2))) : !!(this.S.profile[sel.slice(2)] || '').trim(); },
      pfSelect(sel) { this.recReset(); this.pf.sel = sel; this.pf.score = null; this.pf.missed = []; this.pf.hide = false; },
      pfSet(v) { if (!this.pfStar) this.S.profile[this.pfSlot.k] = v; },
      pfStarSet(f, v) { const s = this.S.stories[this.pfIdx] || {}; s[f] = v; this.S.stories[this.pfIdx] = s; },
      pfUseModel() { if (!this.pfModel) return; if (this.pfStar) { const e = STAR_EX[this.pfIdx]; this.S.stories[this.pfIdx] = { s: e.s, t: e.t, a: e.a, r: e.r }; } else this.pfSet(this.pfModel); },
      pfRead(slow) { if (this.pfText.trim()) this.speak(this.pfText, slow ? 0.65 : null); },
      pfRec() {
        const text = this.pfText; this.pf.score = null; this.pf.missed = [];
        this.onRecDone = () => { this.stat('speak'); setTimeout(() => { if (R.heard && text.trim()) { const d = diffWords(text, R.heard); this.pf.score = d.score; this.pf.missed = d.missed.slice(0, 20); } else this.pf.score = -1; }, 400); };
        this.recStart();
      },
      starText() { const s = this.S.stories[this.sp.starIdx] || {}; return [s.s, s.t, s.a, s.r].filter(Boolean).join(' '); },

      /* ===== Mock interview ===== */
      mockStart() {
        const tech = ['def', 'cmp', 'how', 'why', 'exp', 'hyp', 'design', 'choose'], beh = ['story', 'beh', 'follow', 'hyp'];
        const allowed = this.M.mix === 'tech' ? tech : this.M.mix === 'beh' ? beh : null, onlyLead = this.M.mix === 'lead';
        let pool = QUESTIONS.filter(q => q.q !== 'Can you introduce yourself?' && q.q !== 'Do you have any questions for us?' && (!allowed || allowed.includes(q.t)) && (!onlyLead || q.g === 'lead'));
        const mid = shuffle(pool).slice(0, Math.max(1, this.M.n - 2));
        const qs = [QUESTIONS.find(q => q.q === 'Can you introduce yourself?'), ...mid, QUESTIONS.find(q => q.q === 'Do you have any questions for us?')];
        Object.assign(this.M, { on: true, qs, i: 0, results: [], phase: 'answer', t: 0, plays: 0, understood: true, score: 3 });
        this.recReset(); this.mockAsk();
      },
      mockAsk() { this.M.phase = 'answer'; this.M.t = 0; this.M.plays = 0; this.M.understood = true; this.M.score = 3; this.recReset(); this.mockPlay(); },
      mockPlay(slow) { this.M.plays++; this.speak(this.M.qs[this.M.i].q, slow ? 0.6 : this.M.rate); },
      mockRec() { const q = this.M.qs[this.M.i].q; this.onRecDone = () => { if (this.M.autosave) this.saveRec('Mock · ' + q); }; this.recStart(); },
      mockDone() { if (R.rec) this.recStop(); this.M.phase = 'rate'; },
      mockNext() {
        const q = this.M.qs[this.M.i];
        this.M.results.push({ q: q.q, t: q.t, secs: this.M.t, plays: this.M.plays, understood: this.M.understood, score: Number(this.M.score), heard: R.heard });
        if (this.M.i + 1 >= this.M.qs.length) {
          const r = this.M.results, avg = r.reduce((a, b) => a + b.score, 0) / r.length;
          this.S.mocks.push({ d: this.today, n: r.length, avg: Math.round(avg * 10) / 10, und: Math.round(r.filter(x => x.understood).length * 100 / r.length) });
          this.stat('mock'); this.M.phase = 'summary'; this.recReset();
        } else { this.M.i++; this.mockAsk(); }
      },
      mockQuit() { this.M.on = false; this.M.phase = 'setup'; this.recReset(); speechSynthesis.cancel(); },

      /* ===== Nối âm, rút gọn, viết tắt ===== */
      lkNext() { const l = CONNECT.filter(c => !this.lk.it || c !== this.lk.it); this.lk.it = rnd(l); this.lk.input = ''; this.lk.res = null; this.lk.plays = 0; this.lk.showSp = false; this.lkPlay(1.2); },
      ppItems() {
        const q = this.pp.q.trim().toLowerCase();
        return this.PREP.ITEMS.filter(x => (!this.pp.f || x[0] === this.pp.f) && (!q || (x[1] + ' ' + x[2] + ' ' + x[3]).toLowerCase().includes(q)));
      },
      ppStart() { this.pp.order = shuffle(this.PREP.ITEMS.filter(x => !this.pp.f || x[0] === this.pp.f)); this.pp.i = -1; this.pp.right = 0; this.pp.total = 0; this.ppNext(); },
      ppNext() {
        const o = this.pp.order; if (!o.length) return; this.pp.i = (this.pp.i + 1) % o.length;
        const it = o[this.pp.i], all = ['in', 'on', 'at', 'for', 'with', 'to', 'of', 'from'];
        this.pp.it = it; this.pp.picked = -1; this.pp.opts = shuffle([it[0], ...shuffle(all.filter(x => x !== it[0])).slice(0, 4)]);
      },
      ppPick(p) {
        if (this.pp.picked >= 0) return; this.pp.picked = this.pp.opts.indexOf(p); this.pp.total++;
        const ok = p === this.pp.it[0]; if (ok) this.pp.right++; this.speak(this.pp.it[3].replace('___', this.pp.it[0]), 0.9);
      },
      lkToggle(i) { this.lk.open = { ...this.lk.open, [i]: !this.lk.open[i] }; },
      lkSteps(b) { const p = b.split(/\s*\(\d\)\s*/).filter(Boolean); return p.length > 2 ? p : null; },
      lkPlay(rate) { this.lk.plays++; this.speak(this.lk.it.full, rate || 1.2); },
      lkCheck() { this.lk.res = diffWords(this.lk.it.full, this.lk.input); this.stat('link'); this.lk.res.missed.forEach(w => { this.S.missed[w] = (this.S.missed[w] || 0) + 1; }); },
      abNext() {
        const a = rnd(ABBR.filter(x => !this.lk.ab || x !== this.lk.ab));
        const others = shuffle(ABBR.filter(x => x !== a)).slice(0, 3);
        this.lk.ab = a; this.lk.opts = shuffle([a, ...others]); this.lk.picked = -1;
      },
      abPick(i) { if (this.lk.picked >= 0) return; this.lk.picked = i; this.stat('link'); },

      /* ===== Ngữ pháp ===== */
      gmNext() {
        const g = rnd(GRAMMAR), it = rnd(g.items);
        this.gm.item = { cat: g.cat, ok: it[0], bad: it[1] }; this.gm.order = shuffle([it[0], it[1]]); this.gm.picked = -1;
      },
      gmPick(i) { if (this.gm.picked >= 0) return; this.gm.picked = i; this.stat('gram'); if (this.gm.order[i] === this.gm.item.ok) this.speak(this.gm.item.ok); },
      vbNext() { this.gm.vi = rnd(VERBS.filter(v => !this.gm.vi || v !== this.gm.vi)); this.gm.vin = ''; this.gm.vres = ''; },
      vbCheck() { const ok = this.gm.vin.trim().toLowerCase() === this.gm.vi[1]; this.gm.vres = ok ? 'ok' : 'bad'; this.stat('gram'); this.speak(this.gm.vi[1], 0.8); },
      fqBank(kind) { return kind === 'prep' ? PREP_QUIZ : kind === 'adj' ? ADJ_QUIZ : TENSE_QUIZ; },
      fqNext(kind) {
        kind = kind || this.fq.kind; const bank = this.fqBank(kind);
        let it; for (let i = 0; i < 6; i++) { it = rnd(bank); if (!this.fq.item || it.s !== this.fq.item.s || it.o[it.a] !== this.fq.item.o[this.fq.item.a]) break; }
        this.fq.kind = kind; this.fq.item = it; this.fq.picked = -1;
        this.fq.order = shuffle(it.o.map((t, i) => ({ t, i })));
      },
      fqPick(k) {
        if (this.fq.picked >= 0) return; this.fq.picked = k; this.fq.n++; this.stat('gram');
        if (this.fq.order[k].i === this.fq.item.a) { this.fq.ok++; this.speak(this.fq.item.s.replace('___', this.fq.item.o[this.fq.item.a]).replace(/ \/ /g, ' ')); }
      },
      fqReset(kind) { this.fq.n = 0; this.fq.ok = 0; this.fqNext(kind); },
      ansText(q) { return this.S.cfg.ansMode === 'short' && ANS_SHORT[q] ? ANS_SHORT[q] : (ANS[q] || ''); },
      tn(id) { const t = TENSES.find(x => x.id === id); return t ? t.name : id; },
      gramTab(t) { this.gm.tab = t; if (['tense', 'prep', 'adj'].includes(t) && (this.fq.kind !== t || !this.fq.item)) this.fqReset(t); if (t === 'choose' && !this.gm.item) this.gmNext(); if (t === 'verb' && !this.gm.vi) this.vbNext(); },

      /* ===== Lộ trình ===== */
      /* việc của lộ trình tự được tick khi ngày đó đạt chỉ tiêu (chỉ số theo tasksFor) */
      autoIdxFor(day) {
        if (!(day >= 1 && day <= 30)) return [];
        const g = PLAN[day - 1].goals, s = (this.S.dp || {})[day] || {}, r = [];
        const ok = (k, goal) => goal > 0 && (s[k] || 0) >= goal;
        if ((s.vocab || 0) > 0 && (day !== this.curDay || this.dueCount === 0)) r.push(0);
        ['type', 'dict', 'gist', 'shadow', 'link', 'vocab', 'speak'].forEach((k, n) => { if (ok(k, g[k])) r.push(n + 1); });
        if (g.mock && ok('mock', g.mock)) r.push(8);
        return r;
      },
      goalsDone(day) {
        const g = PLAN[day - 1].goals, s = (this.S.dp || {})[day] || {};
        return GOAL_LABELS.every(r => !(g[r[0]] > 0) || (s[r[0]] || 0) >= g[r[0]] || !!this.S.checks[day + ':' + GOAL_IDX[r[0]]]);
      },
      toggleGoal(g) { const k = this.activeDay + ':' + g.idx; this.S.checks[k] = !this.S.checks[k]; },
      taskProg(d, i) {
        const k = [null, 'type', 'dict', 'gist', 'shadow', 'link', 'vocab', 'speak', d.goals.mock ? 'mock' : null][i];
        if (!k) return '';
        return ((this.S.dp || {})[d.day] || {})[k] > 0 || d.goals[k] > 0 ? (((this.S.dp || {})[d.day] || {})[k] || 0) + '/' + d.goals[k] : '';
      },
      it30Day(day) {
        const D = (window.IT30 && IT30.DAY[day]) || null; if (!D) return null;
        const byId = id => IT30.TOPICS.find(t => t.id === id), S = this.S;
        const done = t => !t || t.ids.every(i => S.srs[i]);
        const topic = D.topic ? byId(D.topic) : null, review = D.review ? D.review.map(byId).filter(Boolean) : null;
        const cs = IT30.CASES[D.c - 1], rd = D.read ? IT30.READS.find(r => r.id === D.read) : null;
        return { day, topic, topicDone: done(topic), review, cs, caseDone: !!S.chat.ivDone[cs.q], rd, readDone: !!(rd && S.chat.readDone[rd.id]) };
      },
      it30Tasks(day) {
        const x = this.it30Day(day), out = []; if (!x) return out;
        if (x.topic) out.push({ label: 'Từ mới IT chủ đề D' + x.topic.id + ': ' + x.topic.title + ' (' + x.topic.total + ' từ, mỗi từ đặt 1 câu)', done: x.topicDone });
        else if (x.review) out.push({ label: 'Ôn lại các chủ đề từ vựng IT của tuần: ' + x.review.map(t => 'D' + t.id).join(', '), done: false });
        out.push({ label: 'Case nói: ' + x.cs.q + ' (ghi âm 45–60 giây, nghe lại, nói lần 2)', done: x.caseDone });
        if (x.rd) out.push({ label: 'Đọc hiểu: ' + x.rd.title + ' (2 câu hỏi)', done: x.readDone });
        return out;
      },
      baseTasks(d) {
        const g = d.goals;
        return ['Ôn thẻ từ đến hạn', `Nghe nhận dạng câu hỏi: ${g.type} câu`, `Nghe chép (dictation): ${g.dict} câu`, `Nghe ý chính: ${g.gist} câu`,
          `Shadowing: ${g.shadow} câu`, `Nối âm / rút gọn: ${g.link} bài (trang Nối âm)`, `Thẻ từ vựng: ${g.vocab} thẻ`, `Ghi âm trả lời: ${g.speak} câu`,
          ...(g.mock ? ['Mock interview 1 lượt'] : []), 'Việc riêng: ' + d.note, 'Ghi 1 lỗi lặp vào Nhật ký', d.speakNote];
      },
      tasksFor(d) { return this.baseTasks(d).concat(this.it30Tasks(d.day).map(t => t.label)); },
      isChecked(day, i) {
        if (this.S.checks[day + ':' + i]) return true;
        const b = this.baseTasks(PLAN[day - 1]).length; if (i < b) return false;
        const t = this.it30Tasks(day)[i - b]; return !!(t && t.done);
      },
      /* hành động từ thẻ "Bài thêm hôm nay" */
      it30Vocab(t) { if (!t) return; this.v.group = t.group; this.go('vocab'); this.vStart(); },
      it30Case(cs) { this.go('chat'); this.$nextTick(() => this.chStart('iv', { force: [QUESTIONS.find(q => q.q === cs.q)] })); },
      it30Read(rd) { this.go('chat'); this.$nextTick(() => this.chStart('read', { id: rd.id })); },
      toggleCheck(day, i) { const k = day + ':' + i; this.S.checks[k] = !this.S.checks[k]; },
      dayDone(d) { return this.tasksFor(d).filter((_, i) => this.isChecked(d.day, i)).length; },
      async changePw() {
        this.pw.msg = ''; this.pw.ok = false;
        if (this.pw.neu.length < 6) { this.pw.msg = 'Mật khẩu mới cần ít nhất 6 ký tự.'; return; }
        this.pw.busy = true;
        try {
          const r = await this.api('/auth/password', 'POST', JSON.stringify({ oldPassword: this.pw.old, newPassword: this.pw.neu }));
          TOKEN = r.token; localStorage.setItem('tl30-token', TOKEN);
          this.pw.old = ''; this.pw.neu = ''; this.pw.ok = true; this.pw.msg = 'Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.';
        } catch (e) { this.pw.msg = e.message; }
        this.pw.busy = false;
      },
      async downloadBackup() {
        this.bu.busy = true; this.bu.msg = '';
        try {
          await this.flush();
          const r = await fetch('/api/backup', { headers: { Authorization: 'Bearer ' + TOKEN } });
          if (!r.ok) throw new Error('Lỗi ' + r.status);
          const b = await r.blob(), a = document.createElement('a');
          a.href = URL.createObjectURL(b); a.download = 'tl-coach-backup-' + ymd() + '.zip'; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000); this.bu.msg = 'Đã tải bản sao lưu (tiến độ và toàn bộ bản ghi âm).';
        } catch (e) { this.bu.msg = 'Không tải được: ' + e.message; }
        this.bu.busy = false;
      },
      resetStart() { this.S.start = this.today; },
      addOff(d, why) {
        const date = d || this.today, reason = (why || '').trim();
        if (!reason) { this.off.err = 'Hãy ghi lý do nghỉ (ví dụ: ốm, việc gia đình, họp đột xuất).'; return; }
        if (date < this.S.start) { this.off.err = 'Ngày nghỉ phải sau ngày bắt đầu.'; return; }
        if ((this.S.offDays || []).some(o => o.d === date)) { this.off.err = 'Ngày này đã được đánh dấu nghỉ.'; return; }
        if (!this.S.offDays) this.S.offDays = [];
        this.S.offDays.push({ d: date, why: reason.slice(0, 200) });
        this.off.d = ''; this.off.why = ''; this.off.err = '';
      },
      removeOff(d) { this.S.offDays = (this.S.offDays || []).filter(o => o.d !== d); },
      addLog() { if (this.note.trim()) { this.S.log.unshift({ d: this.today, t: this.note.trim() }); this.note = ''; } },
      /* ===== Dữ liệu ===== */
      exportData() {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(this.S, null, 1)], { type: 'application/json' }));
        a.download = 'tl30-tien-do-' + this.today + '.json'; a.click();
      },
      importData(e) {
        const f = e.target.files[0]; if (!f) return; const r = new FileReader();
        r.onload = () => { try { const d = JSON.parse(r.result); Object.assign(this.S, DEF(), d); this.importMsg = 'Đã nhập dữ liệu.'; } catch (x) { this.importMsg = 'File không hợp lệ.'; } };
        r.readAsText(f);
      },
      resetAll() { if (confirm('Xóa toàn bộ tiến độ và câu trả lời đã lưu?')) { Object.assign(this.S, DEF()); } },
    },
    mounted() {
      if (window.speechSynthesis) { this.loadVoices(); speechSynthesis.onvoiceschanged = () => this.loadVoices(); }
      this.$watch(() => this.ready, r => {
        if (!r || this.S.dpMig) return;
        const dp = {}; Object.keys(this.S.stats || {}).forEach(d => {
          const n = this.dayOfDate(d); if (n < 1 || n > 30) return;
          dp[n] = dp[n] || {}; Object.entries(this.S.stats[d]).forEach(([k, v]) => { dp[n][k] = (dp[n][k] || 0) + v; });
        });
        this.S.dp = dp; this.S.dpMig = true;
      }, { immediate: true });
      this.$watch(() => this.ready && this.S.dpMig && Array.from({ length: 30 }, (_, i) => i + 1).map(d => d + ':' + this.autoIdxFor(d).join('.')).join(','), () => {
        if (!this.ready || !this.S.dpMig) return;
        for (let d = 1; d <= 30; d++) this.autoIdxFor(d).forEach(i => { const k = d + ':' + i; if (!this.S.checks[k]) this.S.checks[k] = true; });
      }, { immediate: true });
      this.$watch('S', () => { if (!this.ready) return; this.saveState = 'saving'; clearTimeout(this._t); this._t = setTimeout(() => this.saveNow(), 1500); }, { deep: true });
      window.addEventListener('pagehide', () => this.flush());
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.flush(); });
      ['click', 'keydown', 'mousemove', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { this.lastAct = Date.now(); }, { passive: true }));
      setInterval(() => {
        this.today = ymd();
        if (this.M.on && this.M.phase === 'answer') this.M.t++;
        if (R.rec) R.secs++;
      }, 1000);
      setInterval(() => { if ((document.visibilityState === 'visible' && Date.now() - this.lastAct < 60000) || (this.fl.on && !this.fl.paused)) this.stat('sec', 5); }, 5000);
      this._chId = 0; this._chTok = 0;
      if (window.visualViewport) { const vv = window.visualViewport, f = () => { const st = document.documentElement.style; st.setProperty('--vvh', vv.height + 'px'); st.setProperty('--vvt', vv.offsetTop + 'px'); if (this.page === 'chat') this.chScroll(); }; vv.addEventListener('resize', f); vv.addEventListener('scroll', f); f(); }
      this.gmNext(); this.vbNext(); this.fqNext('tense');
      (async () => {
        if (TOKEN) { try { const me = await this.api('/me'); await this.enter(me.username); } catch (e) { TOKEN = ''; localStorage.removeItem('tl30-token'); } }
        this.booting = false;
      })();
    },
  });
  /* ===== Gợi ý tự động: từ cần nhấn (gạch chân) và chỗ ngắt (|) cho một câu tiếng Anh ===== */
  const STOP = new Set('a an the i you he she it we they me my your our their its his her this that these those is am are was were be been being do does did have has had will would can could should may might shall must to of in on at for with from by as and or but if so because when while than then there here what who whom which how why where very just also too about into over under up out off per each every any some more most much many own same such only let get got us them him'.split(' '));
  const CONJ = new Set(['but', 'because', 'so', 'if', 'when', 'which', 'while', 'although', 'then']);
  const NUMW = /^(\d[\d,.]*%?|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|fifty|hundred|thousand|million|half|twice)$/;
  function stressMark(text) {
    const raw = String(text || '').split(/\s+/).filter(Boolean), toks = [];
    raw.forEach(t => { if (t === '/' || t === '|') { if (toks.length) toks[toks.length - 1].p = true; } else toks.push({ w: t, st: false, p: false, k: t.toLowerCase().replace(/[^a-z0-9']/g, '') }); });
    const clauses = []; let cur = [];
    toks.forEach((t, i) => {
      const nx = toks[i + 1];
      cur.push(i);
      if (/[,;:]$/.test(t.w)) { t.p = true; clauses.push(cur); cur = []; }
      else if (/[.?!]$/.test(t.w)) { clauses.push(cur); cur = []; }
      else if (t.p) { clauses.push(cur); cur = []; }
      else if (nx && cur.length >= 3 && CONJ.has(nx.k)) { t.p = true; clauses.push(cur); cur = []; }
    });
    if (cur.length) clauses.push(cur);
    clauses.forEach(cl => {
      const cand = [];
      cl.forEach((i, n) => {
        const t = toks[i], k = t.k; if (!k) return;
        const neg = /n't$|^(not|never|no|cannot)$/.test(k), num = NUMW.test(k), tech = (i > 0 && /^[A-Z]/.test(t.w) && k !== 'i') || /[A-Z].*[A-Z]|\d/.test(t.w.replace(/[.,;:?!]$/, ''));
        if (!neg && !num && !tech && (STOP.has(k) || k.length < 3)) return;
        cand.push({ i, s: (num || tech ? 3 : neg ? 2 : 1) + (n === cl.length - 1 ? 2 : 0) });
      });
      const cap = Math.min(3, Math.max(1, Math.floor(cl.length / 3)));
      cand.sort((a, b) => b.s - a.s || a.i - b.i).slice(0, cap).forEach(c => { toks[c.i].st = true; });
    });
    return toks;
  }
  window.stressMark = stressMark;
  /* ===== Rê chuột để xem nghĩa tiếng Việt của câu tiếng Anh ===== */
  const viNorm = t => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase();
  let VI_MAP = null;
  function viOf(text) {
    if (!VI_MAP) {
      VI_MAP = new Map();
      const put = (en, vi) => { if (en && vi) VI_MAP.set(viNorm(en), vi); };
      Object.entries(window.Q_VI || {}).forEach(([k, v]) => put(k, v));
      (window.CONNECT || []).forEach(c => put(c.full, c.vi));
      (window.DELIV || []).forEach(d => put(d.s.replace(/\*/g, '').replace(/\s*\|\s*/g, ' '), d.vi));
      (window.ASK_BACK || []).forEach((q, i) => put(q, (window.ASK_VI || [])[i]));
      (window.VOCAB || []).forEach(c => put(c.en, c.vi));
      [window.ANS_EXPL, window.ANS_EXPL_FULL].forEach(D => Object.values(D || {}).forEach(a => (a || []).forEach(x => put(x.en, x.vi))));
    }
    return VI_MAP.get(viNorm(text)) || '';
  }
  window.viOf = viOf;
  document.addEventListener('mouseover', e => {
    const el = e.target.closest && e.target.closest('.qtext, [data-en]');
    if (!el || el.dataset.viDone === viNorm(el.textContent)) return;
    const en = el.dataset.en || el.textContent;
    const vi = viOf(en);
    el.title = vi ? 'Nghĩa: ' + vi : 'Chưa có bản dịch cho câu này';
    el.dataset.viDone = viNorm(el.textContent);
  });
  app.config.errorHandler = (e, vm, info) => { console.error('APPERR ' + info + ' ' + (e && e.stack ? e.stack.slice(0, 700) : e)); };
  const ipaOf = t => (String(t).match(/[A-Za-z]+(?:'[A-Za-z]+)*/g) || []).map(w => { const k = w.toLowerCase(), D = window.IPA || {}; return Object.prototype.hasOwnProperty.call(D, k) ? D[k] : w; }).join(' ');
  app.component('ipa', {
    props: ['t'],
    computed: { on() { return this.$root.S.cfg.showIpa !== false; }, line() { return ipaOf(this.t); } },
    template: `<div v-if="t" class="ipa" :data-en="t"><template v-if="on"><span class="ipa-t" title="Phiên âm từng từ (Mỹ). Khi nói nhanh, các từ sẽ nối âm.">/{{line}}/</span><button class="linkbtn" @click="$root.S.cfg.showIpa=false">ẩn IPA</button></template><button v-else class="linkbtn" @click="$root.S.cfg.showIpa=true">Hiện IPA</button></div>`
  });
  app.component('marked-text', {
    props: ['t'],
    computed: { on() { return this.$root.S.cfg.showStress !== false && String(this.t || '').trim().split(/\s+/).length >= 4; }, toks() { return stressMark(this.t); } },
    template: `<span v-if="on"><template v-for="(w,k) in toks" :key="k"><span :class="{'mk-s':w.st}">{{w.w}}</span><span v-if="w.p" class="mk-p">|</span>{{' '}}</template></span><span v-else>{{t}}</span>`
  });
  app.component('self-check', {
    props: ['label'],
    data() { return { v: { pace: 0, pause: 0, stress: 0, struct: 0 }, saved: false, items: window.SC_ITEMS }; },
    computed: { ready() { return this.items.every(i => this.v[i.k] > 0); }, weak() { return this.items.filter(i => this.v[i.k] === 1); } },
    methods: { save() { this.$root.scSave(this.label, this.v); this.saved = true; } },
    template: `<div class="result sc">
      <div class="bold">Tự chấm bản ghi này (nghe lại rồi chọn)</div>
      <div v-for="i in items" :key="i.k" class="sc-row"><div class="small bold">{{i.t}}</div>
        <div class="sc-opts"><button v-for="(o,n) in i.opts" :key="n" class="btn sm" :class="{pri:v[i.k]===n+1}" :disabled="saved" @click="v[i.k]=n+1">{{n+1}}. {{o}}</button></div></div>
      <div v-for="i in weak" :key="'w'+i.k" class="tip"><i class="ic ic-bulb"></i><span><b>{{i.t}}:</b> {{i.fix}}</span></div>
      <div class="row"><button class="btn sm pri" :disabled="!ready||saved" @click="save">{{saved?'Đã lưu điểm tự chấm':'Lưu điểm tự chấm'}}</button><span class="small mute" v-if="!ready">Chọn đủ 4 tiêu chí để lưu.</span></div>
    </div>`
  });
  app.component('ans-box', {
    props: ['q'],
    data() { return { copied: false }; },
    methods: { copyCode() { try { navigator.clipboard.writeText(this.code.code); } catch (e) { /* bỏ qua */ } this.copied = true; setTimeout(() => { this.copied = false; }, 1500); } },
    computed: {
      shortMode() { return this.$root.S.cfg.ansMode === 'short'; },
      code() { return (window.CODE_EX || {})[this.q] || null; },
      ex() { return ((this.shortMode ? window.ANS_EXPL : window.ANS_EXPL_FULL) || {})[this.q] || null; },
      vi() {
        if (this.ex) return this.ex.map(x => x.vi).join(' ');
        return this.shortMode ? '' : (this.$root.ANS_VI[this.q] || '');
      }
    },
    template: `<div v-if="$root.ansText(q)" class="quote" style="margin-top:12px;text-align:left">
      <div class="ansbar"><div class="seg"><button :class="{on:shortMode}" @click="$root.S.cfg.ansMode='short'">Rút gọn</button><button :class="{on:!shortMode}" @click="$root.S.cfg.ansMode='full'">Đầy đủ</button></div><label class="checkline"><input type="checkbox" v-model="$root.S.cfg.showVi"> Hiện nghĩa tiếng Việt</label></div>
      <div style="margin-top:8px">{{$root.ansText(q)}}</div>
      <ipa :t="$root.ansText(q)"></ipa>
      <div v-if="$root.S.cfg.showVi && vi" class="ans-vi">{{vi}}</div>
      <div class="row" style="margin-top:8px"><button class="btn sm" @click="$root.speak($root.ansText(q))"><i class="ic ic-volume"></i>Nghe đáp án</button><button class="btn sm" @click="$root.speak($root.ansText(q),0.65)"><i class="ic ic-slow"></i>Nghe chậm</button></div>
      <details v-if="code" class="codeex" :key="'c'+q"><summary class="bold">Ví dụ code ngắn ({{code.lang}}): {{code.title}}</summary>
        <pre class="code"><code>{{code.code}}</code></pre>
        <button class="btn sm" @click="copyCode">{{copied?'Đã chép':'Chép code'}}</button>
      </details>
      <details v-if="ex" class="expl" :key="q"><summary class="bold">Học cách đặt câu ({{ex.length}} câu)</summary>
        <div v-for="(x,i) in ex" :key="i" class="expl-s">
          <div class="expl-en"><span class="expl-n">{{i+1}}</span>{{x.en}} <button class="btn sm" @click="$root.speak(x.en)"><i class="ic ic-volume"></i></button></div>
          <div class="expl-vi">{{x.vi}}</div>
          <div class="expl-tpl"><b>Khuôn:</b> <code>{{x.tpl}}</code></div>
          <details class="expl-more"><summary>Cụm từ và ngữ pháp</summary>
            <ul class="expl-parts"><li v-for="(p,k) in x.parts" :key="k"><b>{{p[0]}}</b> = {{p[1]}}</li></ul>
            <div class="expl-note">{{x.note}}</div>
          </details>
        </div>
      </details>
    </div>`
  });
  window.__vm = app.mount('#app');
})();
