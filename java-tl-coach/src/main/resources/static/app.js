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
    cfg: { rate: 0.8, voice: '', dayMin: 120, newPerDay: 10, hideText: true, ansMode: 'short', showVi: true, useSR: true },
    stats: {}, dp: {}, focusDay: 0, dpMig: false, srs: {}, newToday: { d: '', n: 0 }, typeAcc: {}, missed: {}, checks: {}, answers: {}, stories: {}, mocks: [], log: [], offDays: [], profile: {},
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
    const d = DEF(); Object.assign(d, raw || {}); d.cfg = Object.assign(DEF().cfg, (raw && raw.cfg) || {});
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
        S, R: reactive(R), VOCAB, TIPS, CONNECT, ABBR, TYPES, GRAMMAR, PLAN, WEEKS, STAR_PROMPTS, ASK_BACK, ASK_VI, STAR_EX, ANS, ANS_VI, QUESTIONS, PF, TENSES, INTRO_PATTERNS, INTRO_SAMPLE, PREPS, ADJ,
        booting: true, user: null, ready: false, saveState: 'saved', auth: { mode: 'login', username: '', password: '', err: '', busy: false },
        page: 'home', lmode: 'type', voices: [], today: ymd(), tick: 0, lastAct: Date.now(),
        ty: { q: null, picked: '', done: false, opener: false, show: false, plays: 0 },
        di: { q: '', input: '', res: null, plays: 0 },
        gi: { it: null, opts: [], picked: -1 },
        sh: { pool, kind: 'Tất cả', cur: null, score: null, plays: 0 },
        v: { group: 'Tất cả', queue: [], i: 0, flip: false, active: false, listenFirst: false, search: '', done: 0, tab: 'study' },
        sp: { tab: 'frame', tid: 'def', q: null, showEx: false, starIdx: 0 },
        M: { autosave: true, on: false, n: 8, mix: 'all', rate: 0.8, show: false, i: 0, qs: [], results: [], phase: 'setup', t: 0, plays: 0, understood: true, score: 3 },
        cp: { group: 'all', it: null, input: '', res: null, n: 0, ok: 0, pool: null },
        fl: { on: false, paused: false, group: 'all', gap: 6, ans: 'full', showText: false, order: [], i: 0, phase: '', tok: 0, rep: 1 },
        lk: { tab: 'tips', it: null, input: '', res: null, plays: 0, ab: null, opts: [], picked: -1, showSp: false },
        fq: { kind: 'tense', item: null, picked: -1, n: 0, ok: 0, order: [] },
        gm: { tab: 'tense', item: null, order: [], picked: -1, vi: null, vin: '', vres: '' },
        bk: { tab: 'q', type: '', g: '', q: '', open: '' },
        pf: { sel: 'p:intro', hide: false, score: null, missed: [] },
        recs: { items: [], total: 0, max: 0, loading: false, err: '', msg: '', playing: null, url: '' },
        pw: { old: '', neu: '', msg: '', ok: false, busy: false }, bu: { busy: false, msg: '' },
        planDay: 0, note: '', importMsg: '', off: { d: '', why: '', err: '' },
      };
    },
    computed: {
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
      vsel() { return this.voices.filter(v => /^en/i.test(v.lang)); },
    },
    methods: {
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
      go(p, mode) { this.page = p; if (p === 'link' && !this.lk.it) { this.lkNext(); this.abNext(); } if (mode) this.lmode = mode; this.recReset(); window.scrollTo(0, 0); if (p === 'listen') this.ensureLisn(); if (p === 'recordings') this.loadRecs(); if (p === 'compose' && !this.cp.it) this.cpNext(); },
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
        const left = Math.max(0, this.perDay - this.newUsed);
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
      tasksFor(d) {
        const g = d.goals;
        return ['Ôn thẻ từ đến hạn', `Nghe nhận dạng câu hỏi: ${g.type} câu`, `Nghe chép (dictation): ${g.dict} câu`, `Nghe ý chính: ${g.gist} câu`,
          `Shadowing: ${g.shadow} câu`, `Nối âm / rút gọn: ${g.link} bài (trang Nối âm)`, `Thẻ từ vựng: ${g.vocab} thẻ`, `Ghi âm trả lời: ${g.speak} câu`,
          ...(g.mock ? ['Mock interview 1 lượt'] : []), 'Việc riêng: ' + d.note, 'Ghi 1 lỗi lặp vào Nhật ký'];
      },
      isChecked(day, i) { return !!this.S.checks[day + ':' + i]; },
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
      this.gmNext(); this.vbNext(); this.fqNext('tense');
      (async () => {
        if (TOKEN) { try { const me = await this.api('/me'); await this.enter(me.username); } catch (e) { TOKEN = ''; localStorage.removeItem('tl30-token'); } }
        this.booting = false;
      })();
    },
  });
  app.config.errorHandler = (e, vm, info) => { console.error('APPERR ' + info + ' ' + (e && e.stack ? e.stack.slice(0, 700) : e)); };
  const ipaOf = t => (String(t).match(/[A-Za-z]+(?:'[A-Za-z]+)*/g) || []).map(w => { const k = w.toLowerCase(), D = window.IPA || {}; return Object.prototype.hasOwnProperty.call(D, k) ? D[k] : w; }).join(' ');
  app.component('ipa', {
    props: ['t'],
    computed: { on() { return this.$root.S.cfg.showIpa !== false; }, line() { return ipaOf(this.t); } },
    template: `<div v-if="t" class="ipa"><template v-if="on"><span class="ipa-t" title="Phiên âm từng từ (Mỹ). Khi nói nhanh, các từ sẽ nối âm.">/{{line}}/</span><button class="linkbtn" @click="$root.S.cfg.showIpa=false">ẩn IPA</button></template><button v-else class="linkbtn" @click="$root.S.cfg.showIpa=true">Hiện IPA</button></div>`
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
