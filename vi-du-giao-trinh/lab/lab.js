/* Phòng lab: chạy / sửa code bài ví dụ ngay trong giáo trình.
 * - Mở qua server (./hoc.sh): trang có <meta name="lab-token">, lấy danh sách bài từ /api/lessons.
 * - Mở trực tiếp bằng file://: vẫn hiện thẻ "Bài thực hành" (từ danh sách dự phòng bên dưới)
 *   kèm hướng dẫn chạy ./hoc.sh, không gọi API nào.
 */
(function () {
  'use strict';
  const MONACO = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min';
  const tokenMeta = document.querySelector('meta[name="lab-token"]');
  const TOKEN = tokenMeta ? tokenMeta.content : '';
  const SERVER = /^https?:$/.test(location.protocol) && !!TOKEN;

  // Danh sách dự phòng khi mở bằng file:// (server sẽ thay bằng danh sách quét thật từ thư mục bài)
  const FALLBACK = /*FALLBACK*/[
    ["B01", "t1-object", "Bài 1.1 – Vòng đời object (Object Lifecycle) và thứ tự khởi tạo (initialization order)", "Tuần 1 – Java Core", true, 17],
    ["B02", "t1-oop", "Bài 1.2 – 4 trụ cột OOP: Đóng gói (Encapsulation), Kế thừa (Inheritance)", "Tuần 1 – Java Core", true, 17],
    ["B03", "t1-equals", "Bài 1.3 – equals() và hashCode()", "Tuần 1 – Java Core", true, 17],
    ["B04", "t1-immutable", "Bài 1.4 – Lớp bất biến (Immutable class) và copy phòng thủ (defensive copy)", "Tuần 1 – Java Core", true, 17],
    ["B05", "t1-comp", "Bài 1.5 – Kết hợp so với kế thừa (Composition vs Inheritance)", "Tuần 1 – Java Core", true, 17],
    ["B06", "t1-coll", "Bài 1.6 – Chọn List, Set hay Map (Choosing a Collection)", "Tuần 1 – Java Core", true, 17],
    ["B07", "t1-hashmap", "Bài 1.7 – HashMap hoạt động bên trong thế nào (HashMap Internals)", "Tuần 1 – Java Core", true, 17],
    ["B08", "t1-gen", "Bài 1.8 – Kiểu tổng quát (Generics)", "Tuần 1 – Java Core", true, 17],
    ["B09", "t1-lambda", "Bài 1.9 – Biểu thức lambda và interface hàm (Lambda & Functional Interface)", "Tuần 1 – Java Core", true, 17],
    ["B10", "t1-stream", "Bài 1.10 – Stream API (Stream pipeline)", "Tuần 1 – Java Core", true, 17],
    ["B11", "t1-opt", "Bài 1.11 – Optional (xử lý giá trị có thể vắng mặt – handling absent values)", "Tuần 1 – Java Core", true, 17],
    ["B12", "t1-ex", "Bài 1.12 – Ngoại lệ (Exception Handling)", "Tuần 1 – Java Core", true, 17],
    ["T2-1", "t2-ioc", "Bài 2.1 – Đảo ngược điều khiển và tiêm phụ thuộc (IoC & Dependency Injection)", "Tuần 2 – Spring Core", false, 17],
    ["T2-2", "t2-life", "Bài 2.2 – Vòng đời bean (Bean Lifecycle)", "Tuần 2 – Spring Core", false, 17],
    ["T2-3", "t2-scope", "Bài 2.3 – Phạm vi bean (Bean Scope)", "Tuần 2 – Spring Core", false, 17],
    ["T2-4", "t2-auto", "Bài 2.4 – Cấu hình tự động (Spring Boot Auto-configuration)", "Tuần 2 – Spring Core", false, 17],
    ["T2-5", "t2-aop", "Bài 2.5 – Lập trình hướng khía cạnh và proxy (AOP – Aspect-Oriented Programming)", "Tuần 2 – Spring Core", false, 17],
    ["T2-6", "t2-prof", "Bài 2.6 – Cấu hình và môi trường (Configuration & Profiles)", "Tuần 2 – Spring Core", false, 17],
    ["T3-1", "t3-jpa", "Lỗi N+1 – NPlusOneTest", "Tuần 3–4 – Order API (test)", false, 17],
    ["T3-2", "t3-jpa", "Vòng đời entity – EntityLifecycleTest", "Tuần 3–4 – Order API (test)", false, 17],
    ["T4-1", "tuan4", "Unit test với Mockito – OrderServiceTest", "Tuần 3–4 – Order API (test)", false, 17],
    ["T4-2", "tuan4", "Web slice test – ProductControllerTest", "Tuần 3–4 – Order API (test)", false, 17],
    ["T4-3", "tuan4", "Integration test cả luồng – OrderFlowIntegrationTest", "Tuần 3–4 – Order API (test)", false, 17],
    ["T4", "tuan4", "Chạy toàn bộ test của Order API", "Tuần 3–4 – Order API (test)", false, 17],
    ["MA01", "mrA-jmm", "Bài A.1 – Race condition, synchronized, Atomic, volatile (Java Memory Model)", "Mở rộng A – Java nâng cao", true, 21],
    ["MA02", "mrA-jmm", "Bài A.2 – Deadlock: tái hiện, phát hiện bằng ThreadMXBean, và 2 cách sửa", "Mở rộng A – Java nâng cao", true, 21],
    ["MA03", "mrA-juc", "Bài A.3 – Thread pool có giới hạn (ThreadPoolExecutor) và CompletableFuture", "Mở rộng A – Java nâng cao", true, 21],
    ["MA04", "mrA-juc", "Bài A.4 – Công cụ của java.util.concurrent: ConcurrentHashMap, LongAdder, CountDownLatch, Semaphore, ReadWriteLock", "Mở rộng A – Java nâng cao", true, 21],
    ["MA05", "mrA-vt", "Bài A.5 – Virtual thread (Java 21) so với platform thread", "Mở rộng A – Java nâng cao", true, 21],
    ["MA06", "mrA-mem", "Bài A.6 – Các vùng nhớ JVM (JVM Memory Areas), rò rỉ bộ nhớ (memory leak) và ThreadLocal", "Mở rộng A – Java nâng cao", true, 21],
    ["MA07", "mrA-gc", "Bài A.7 – Thu gom rác (Garbage Collection): quan sát GC bằng GarbageCollectorMXBean", "Mở rộng A – Java nâng cao", true, 21],
    ["MA08", "mrA-modern", "Bài A.8 – Java hiện đại từ 8 đến 21: record, sealed, pattern matching, switch expression, text block...", "Mở rộng A – Java nâng cao", true, 21],
    ["MB01", "mrB-tx", "Bài B.1 – @Transactional chuyên sâu: Propagation, Rollback rules, rollback-only, self-invocation, AFTER_COMMIT", "Mở rộng B – Spring & dữ liệu", false, 17],
    ["MB02", "mrB-lock", "Bài B.2 – Tranh chấp dữ liệu: lost update, khóa lạc quan (@Version), khóa bi quan (FOR UPDATE), atomic update", "Mở rộng B – Spring & dữ liệu", false, 17],
    ["MB03", "mrB-jpa", "Bài B.3 – Hiệu năng JPA: N+1, fetch join, @EntityGraph, @BatchSize, bẫy phân trang, DTO projection, flush/clear", "Mở rộng B – Spring & dữ liệu", false, 17],
    ["MB04", "mrB-cache", "Bài B.4 (giáo trình Mở rộng B, mục 5) – Caching: @Cacheable / @CacheEvict, cache-aside, race \"evict trước commit\"", "Mở rộng B – Spring & dữ liệu", false, 17],
    ["MB05", "mrB-kafka", "Bài B.5 (giáo trình Mở rộng B, mục 6) – Outbox pattern, consumer idempotent, retry + Dead Letter Topic", "Mở rộng B – Spring & dữ liệu", false, 17],
    ["MB06", "mrB-db", "Bài B.6 (giáo trình Mở rộng B, mục 4) – Flyway migration, index ghép, EXPLAIN, HikariCP", "Mở rộng B – Spring & dữ liệu", false, 17],
    ["MB07", "mrB-obs", "Bài B.7 (giáo trình Mở rộng B, mục 7) – Observability: Actuator health, Micrometer metric, correlation id trong MDC", "Mở rộng B – Spring & dữ liệu", false, 17],
    ["MC01", "mrC-patterns", "Bài C.1 – Design pattern dùng hằng ngày: Strategy + registry, Template Method, Decorator, Proxy, Observer", "Mở rộng C – Kiến trúc", true, 17],
    ["MC02", "mrC-arch", "Bài C.2 – Saga orchestration: mỗi bước một transaction cục bộ, lỗi thì chạy bước bù (compensation) theo thứ tự ngược", "Mở rộng C – Kiến trúc", true, 17],
    ["MC03", "mrC-resilience", "Bài C.3 – Timeout và Retry với exponential backoff + jitter (tự viết, không dùng Resilience4j)", "Mở rộng C – Kiến trúc", true, 17],
    ["MC04", "mrC-resilience", "Bài C.4 – Circuit breaker tự viết: máy trạng thái CLOSED → OPEN → HALF_OPEN → CLOSED/OPEN", "Mở rộng C – Kiến trúc", true, 17],
    ["MC05", "mrC-resilience", "Bài C.5 – Idempotency key: gọi lại cùng một yêu cầu không tạo tác dụng lần hai", "Mở rộng C – Kiến trúc", true, 17],
    ["MC06", "mrC-resilience", "Bài C.6 – Rate limiter: token bucket tự viết, so sánh với fixed window", "Mở rộng C – Kiến trúc", true, 17],
    ["MC07", "mrC-design", "Bài C.7 – Mô phỏng system design: hệ thống tích điểm (Loyalty point) với consumer idempotent và sổ cái (ledger)", "Mở rộng C – Kiến trúc", true, 17]
  ]/*END*/;

  const S = {
    lessons: [], byId: new Map(), explainAvailable: false, maxCodeBytes: 200 * 1024,
    cur: null, original: '', running: null, raw: '', lastOutputEdited: '', monaco: null, editor: null,
    textarea: null, hideLogs: true, prewritten: {}, aiResult: {}
  };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids) if (k != null) e.append(k);
    return e;
  };
  const shortTitle = t => String(t || '').replace(/^Bài\s+[\w.]+(\s*\([^)]*\))?\s*[–-]\s*/, '');

  // ------------------------------------------------------------------ Markdown tối giản
  function inline(s) {
    s = esc(s);
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
         .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
         .replace(/(^|[\s(])_([^_\s][^_]*)_(?=[\s).,:;!?]|$)/g, '$1<em>$2</em>')
         .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, url) => {
           const u = url.replace(/&amp;/g, '&');
           if (/^#[\w-]+$/.test(u)) return '<a href="' + u + '" data-lab-anchor="1">' + txt + '</a>';
           if (/^https?:\/\//.test(u)) return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + txt + '</a>';
           const m2 = u.match(/giao-trinh-java-spring\.html(#[\w-]+)$/);
           if (m2) return '<a href="' + m2[1] + '" data-lab-anchor="1">' + txt + '</a>';
           return txt;
         });
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[+i] + '</code>');
  }
  function renderMarkdown(md) {
    const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
    const out = []; let i = 0;
    const isTableSep = l => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
    const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    while (i < lines.length) {
      const l = lines[i];
      let m;
      if (/^\s*```/.test(l)) {
        const lang = l.replace(/^\s*```/, '').trim(); const buf = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out.push('<pre><code class="' + (lang ? 'language-' + esc(lang) : '') + '">' + esc(buf.join('\n')) + '</code></pre>');
      } else if ((m = l.match(/^(#{1,4})\s+(.*)$/))) {
        out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'); i++;
      } else if (/^\s*(---|\*\*\*)\s*$/.test(l)) { out.push('<hr>'); i++; }
      else if (/^\s*\|/.test(l) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const head = cells(l); i += 2; const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
        out.push('<div class="table-scroll"><table><thead><tr>' + head.map(c => '<th>' + inline(c) + '</th>').join('') +
          '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
      } else if (/^\s*>/.test(l)) {
        const buf = []; while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
        out.push('<blockquote>' + renderMarkdown(buf.join('\n')) + '</blockquote>');
      } else if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
        const ordered = /^\s*\d+\./.test(l); const items = [];
        while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
          if (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) && !/^\s{4,}/.test(lines[i])) items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
          else items[items.length - 1] += ' ' + lines[i].trim();
          i++;
        }
        const t = ordered ? 'ol' : 'ul';
        out.push('<' + t + '>' + items.map(x => '<li>' + inline(x) + '</li>').join('') + '</' + t + '>');
      } else if (!l.trim()) { i++; }
      else {
        const buf = [];
        while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*```|\s*>|\s*([-*]|\d+\.)\s+)/.test(lines[i]) &&
               !(/^\s*\|/.test(lines[i]) && i + 1 < lines.length && isTableSep(lines[i + 1]))) buf.push(lines[i++]);
        out.push('<p>' + buf.map(inline).join('<br>') + '</p>');
      }
    }
    return out.join('\n');
  }
  function highlightIn(root) {
    if (!window.hljs) return;
    root.querySelectorAll('pre code[class*="language-"]').forEach(c => { try { hljs.highlightElement(c); } catch (e) {} });
  }

  // ------------------------------------------------------------------ Lọc log khởi động Spring/Maven
  const NOISE = [
    /^\s*\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}[.,]\d+\S*\s+(INFO|DEBUG|TRACE)\b/,
    /^\s*\d{2}:\d{2}:\d{2}[.,]\d+\s+\[[^\]]*\]\s+(INFO|DEBUG|TRACE)\b/,
    /^\[INFO\]/, /^Download(ing|ed) from /, /^Progress \(\d+\)/,
    /^\s*\.\s+____/, /^\s*\/\\\\ \/ ___/, /^\s*\( \( \)\\___/, /^\s*\\\\\/  ___\)/, /^\s*'  \|____\|/, /^\s*=+\|_\|=+/, /^\s*:: Spring Boot ::/
  ];
  const isNoise = line => NOISE.some(r => r.test(line));

  // ------------------------------------------------------------------ Thẻ bài trong giáo trình
  function addCards() {
    document.querySelectorAll('.lab-card').forEach(c => c.remove());
    const byAnchor = new Map();
    for (const l of S.lessons) {
      if (!l.anchor) continue;
      if (!byAnchor.has(l.anchor)) byAnchor.set(l.anchor, []);
      byAnchor.get(l.anchor).push(l);
    }
    for (const [anchor, list] of byAnchor) {
      const h = document.getElementById(anchor);
      if (!h) continue;
      const card = el('div', { class: 'lab-card', 'data-anchor': anchor });
      list.forEach(l => {
        const row = el('div', { class: 'lab-card-row' },
          el('span', { class: 'lab-card-label' }, '🧪 Bài thực hành'),
          el('span', { class: 'lab-card-title', html: '<b>' + esc(l.id) + '</b> ' + esc(shortTitle(l.title)) }));
        if (SERVER) {
          row.append(el('button', { type: 'button', class: 'lab-btn primary', onclick: () => openLesson(l.id, true) }, '▶ Chạy'),
                     el('button', { type: 'button', class: 'lab-btn', onclick: () => openLesson(l.id, false) }, l.editable ? '✎ Mở lab' : 'Mở lab'));
        }
        card.append(row);
      });
      if (!SERVER) card.append(el('div', { class: 'lab-card-note', html: 'Chạy <code>./hoc.sh</code> (Windows: <code>hoc.bat</code>) để bật chạy code trong trình duyệt.' }));
      h.after(card);
    }
  }

  function addNav() {
    const nav = document.querySelector('nav');
    if (!nav || nav.querySelector('.lab-nav')) return;
    const a = el('a', { class: 'h2 lab-nav', href: '#lab', role: 'button' }, '🧪 Phòng lab');
    a.addEventListener('click', e => { e.preventDefault(); openList(); });
    nav.prepend(a);
  }

  // ------------------------------------------------------------------ Drawer
  let P = null;
  function buildPanel() {
    if (P) return P;
    P = {};
    const btn = (label, cls, on, title) => el('button', { type: 'button', class: 'lab-btn ' + (cls || ''), onclick: on, title: title || false }, label);
    P.sub = el('span', { class: 'lab-sub' });
    P.listBtn = btn('☰ Danh sách bài', '', openList);
    P.head = el('div', { class: 'lab-head' }, el('h2', null, '🧪 Phòng lab'), P.sub, P.listBtn,
      el('button', { type: 'button', class: 'lab-x', 'aria-label': 'Đóng', onclick: close }, '×'));

    P.runOrig = btn('▶ Chạy bài gốc', 'primary', () => run(false));
    P.runEdit = btn('▶ Chạy code đã sửa', 'primary', () => run(true), 'Ctrl+Enter');
    P.stop = btn('■ Dừng', 'danger', stop); P.stop.hidden = true;
    P.reset = btn('↺ Khôi phục bản gốc', '', resetCode);
    P.ai = btn('🤖 Giải thích code đã sửa', '', explainEdited);
    P.dirty = el('span', { class: 'lab-dirty', hidden: true }, 'đã sửa');
    P.theory = el('a', { href: '#', onclick: e => { e.preventDefault(); if (S.cur && S.cur.anchor) goAnchor(S.cur.anchor); } }, '📖 Lý thuyết');
    P.tools = el('div', { class: 'lab-tools' }, P.runOrig, P.runEdit, P.stop, P.reset, P.ai, P.dirty, el('span', { class: 'lab-spacer' }), P.theory);

    P.file = el('span', { class: 'f' }); P.ro = el('span', { class: 'ro' }, 'chỉ đọc');
    P.editorBox = el('div', { class: 'lab-editor' });
    P.left = el('div', { class: 'lab-left' },
      el('div', { class: 'lab-filebar', html: '<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>' }), P.editorBox);
    P.left.firstChild.append(P.file, P.ro);

    P.tabOut = el('button', { type: 'button', class: 'lab-tab', role: 'tab', 'aria-selected': 'true', onclick: () => tab('out') }, 'Kết quả');
    P.tabExp = el('button', { type: 'button', class: 'lab-tab', role: 'tab', 'aria-selected': 'false', onclick: () => tab('exp') }, 'Giải thích');
    P.hide = el('input', { type: 'checkbox' }); P.hide.checked = S.hideLogs;
    P.hide.addEventListener('change', () => { S.hideLogs = P.hide.checked; store.set('lab-hide-logs', S.hideLogs ? '1' : '0'); renderConsole(); });
    P.badge = el('span', { class: 'lab-badge' }, 'chưa chạy');
    P.console = el('pre', { class: 'lab-console', 'aria-live': 'polite' });
    P.outPane = el('div', { class: 'lab-pane' }, P.console);
    P.exp = el('div', { class: 'lab-explain' });
    P.expPane = el('div', { class: 'lab-pane', hidden: true }, P.exp);
    P.right = el('div', { class: 'lab-right' },
      el('div', { class: 'lab-tabs', role: 'tablist' }, P.tabOut, P.tabExp, el('span', { class: 'lab-spacer' }),
        el('label', null, P.hide, 'Ẩn log khởi động'), P.badge),
      P.outPane, P.expPane);
    P.body = el('div', { class: 'lab-body' }, P.left, P.right);
    P.list = el('div', { class: 'lab-list', hidden: true });

    P.drawer = el('div', { class: 'lab-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Phòng lab' }, P.head, P.tools, P.body, P.list);
    P.root = el('div', { class: 'lab-panel' }, el('div', { class: 'lab-backdrop', onclick: close }), P.drawer);
    document.body.append(P.root);
    P.root.addEventListener('click', e => {
      const a = e.target.closest('a[data-lab-anchor]');
      if (a) { e.preventDefault(); goAnchor(a.getAttribute('href').slice(1)); }
    });
    document.addEventListener('keydown', e => {
      if (!P.root.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && S.cur && S.cur.editable && SERVER) { e.preventDefault(); run(true); }
    });
    return P;
  }

  function show() {
    buildPanel();
    P.root.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
  }
  function close() {
    if (!P) return;
    P.root.classList.remove('open');
    document.documentElement.style.overflow = '';
  }
  function goAnchor(id) {
    close();
    const t = document.getElementById(id);
    if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); history.replaceState(null, '', '#' + id); }
  }
  function tab(which) {
    P.tabOut.setAttribute('aria-selected', String(which === 'out'));
    P.tabExp.setAttribute('aria-selected', String(which === 'exp'));
    P.outPane.hidden = which !== 'out'; P.expPane.hidden = which !== 'exp';
  }

  function openList() {
    show();
    P.body.hidden = true; P.tools.hidden = true; P.list.hidden = false; P.listBtn.hidden = true;
    P.sub.textContent = S.lessons.length + ' bài';
    P.list.innerHTML = '';
    if (!SERVER) P.list.append(el('div', { class: 'lab-banner', html: 'Trang đang mở trực tiếp từ file. Chạy <code>./hoc.sh</code> (Windows: <code>hoc.bat</code>) ở thư mục <code>java/</code> rồi mở <code>http://127.0.0.1:8000/</code> để chạy và sửa code ngay trong trình duyệt. Bấm một bài để tới phần lý thuyết.' }));
    const groups = new Map();
    for (const l of S.lessons) { if (!groups.has(l.group)) groups.set(l.group, []); groups.get(l.group).push(l); }
    for (const [g, list] of groups) {
      const items = el('div', { class: 'lab-items' });
      list.forEach(l => items.append(el('button', {
        type: 'button', class: 'lab-item',
        onclick: () => SERVER ? openLesson(l.id, false) : (l.anchor && goAnchor(l.anchor)),
        html: '<b>' + esc(l.id) + '</b><span>' + esc(shortTitle(l.title)) +
          '<small>' + (l.editable ? 'Sửa & chạy được · Java ' + l.java : 'Chạy bằng Maven · chỉ xem code') + '</small></span>'
      })));
      P.list.append(el('section', { class: 'lab-group' }, el('h3', null, g), items));
    }
  }

  // ------------------------------------------------------------------ Editor
  function loadMonaco() {
    if (S.monacoPromise) return S.monacoPromise;
    S.monacoPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 20000);
      const s = document.createElement('script');
      s.src = MONACO + '/vs/loader.min.js';
      s.onerror = () => { clearTimeout(timer); reject(new Error('load')); };
      s.onload = () => {
        try {
          window.MonacoEnvironment = {
            getWorkerUrl: () => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(
              "self.MonacoEnvironment={baseUrl:'" + MONACO + "/'};importScripts('" + MONACO + "/vs/base/worker/workerMain.js');")
          };
          window.require.config({ paths: { vs: MONACO + '/vs' } });
          window.require(['vs/editor/editor.main'], () => { clearTimeout(timer); resolve(window.monaco); },
                         err => { clearTimeout(timer); reject(err); });
        } catch (e) { clearTimeout(timer); reject(e); }
      };
      document.head.append(s);
    });
    return S.monacoPromise;
  }

  async function ensureEditor() {
    if (S.editor || S.textarea) return;
    P.editorBox.innerHTML = '<div class="lab-loading">Đang tải trình soạn thảo…</div>';
    try {
      const monaco = await loadMonaco();
      P.editorBox.innerHTML = '';
      S.editor = monaco.editor.create(P.editorBox, {
        value: '', language: 'java', theme: 'vs-dark', automaticLayout: true, fontSize: 13.5,
        fontFamily: '"JetBrains Mono", Consolas, "Liberation Mono", monospace', fontLigatures: false,
        minimap: { enabled: false }, scrollBeyondLastLine: false, tabSize: 4, wordWrap: 'off', renderWhitespace: 'none'
      });
      S.editor.onDidChangeModelContent(onEdit);
    } catch (e) {
      P.editorBox.innerHTML = '';
      S.textarea = el('textarea', { spellcheck: 'false', 'aria-label': 'Mã nguồn' });
      S.textarea.addEventListener('input', onEdit);
      S.textarea.addEventListener('keydown', ev => {
        if (ev.key === 'Tab' && !ev.shiftKey) { ev.preventDefault(); const t = S.textarea, p = t.selectionStart;
          t.setRangeText('    ', p, t.selectionEnd, 'end'); onEdit(); }
      });
      P.editorBox.append(S.textarea);
    }
  }
  const getCode = () => S.editor ? S.editor.getValue() : S.textarea ? S.textarea.value : S.original;
  function setCode(v, readOnly) {
    S.settingCode = true;
    if (S.editor) { S.editor.setValue(v); S.editor.updateOptions({ readOnly }); S.editor.setScrollTop(0); }
    else if (S.textarea) { S.textarea.value = v; S.textarea.readOnly = readOnly; S.textarea.scrollTop = 0; }
    S.settingCode = false;
    updateDirty();
  }
  let saveTimer = null;
  function onEdit() {
    if (S.settingCode || !S.cur || !S.cur.editable) return;
    updateDirty();
    clearTimeout(saveTimer);
    const id = S.cur.id, code = getCode();
    saveTimer = setTimeout(() => { code === S.original ? store.del('lab-code-' + id) : store.set('lab-code-' + id, code); }, 400);
  }
  function updateDirty() {
    const dirty = !!(S.cur && S.cur.editable && getCode() !== S.original);
    P.dirty.hidden = !dirty;
    P.reset.disabled = !dirty || !!S.running;
  }
  function resetCode() {
    if (!S.cur) return;
    if (!confirm('Bỏ mọi chỗ đã sửa của ' + S.cur.id + ' và quay về bản gốc?')) return;
    store.del('lab-code-' + S.cur.id);
    setCode(S.original, !S.cur.editable);
  }

  // ------------------------------------------------------------------ Mở một bài
  async function api(path, opts) {
    const r = await fetch(path, Object.assign({ cache: 'no-store' }, opts || {}));
    let data = null; try { data = await r.json(); } catch (e) {}
    if (!r.ok) throw new Error((data && data.error) || ('HTTP ' + r.status));
    return data;
  }

  async function openLesson(id, autoRun) {
    const l = S.byId.get(id); if (!l) return;
    show();
    P.body.hidden = false; P.tools.hidden = false; P.list.hidden = true; P.listBtn.hidden = false;
    const same = S.cur && S.cur.id === id;
    S.cur = l;
    P.sub.innerHTML = '<b>' + esc(l.id) + '</b> – ' + esc(shortTitle(l.title));
    P.file.textContent = l.files[0] || '(chạy toàn bộ test – không có file chính)';
    P.ro.hidden = l.editable;
    P.runEdit.hidden = !l.editable; P.reset.hidden = !l.editable;
    P.ai.hidden = !(l.editable && S.explainAvailable);
    P.theory.hidden = !l.anchor;
    if (!same && !S.running) { S.raw = ''; S.lastOutputEdited = ''; renderConsole(); setBadge('', 'chưa chạy'); }
    if (!same) { tab('out'); renderExplain(); }
    await ensureEditor();
    if (!same) {
      setCode('// Đang tải mã nguồn…', true);
      try {
        const src = await api('/api/source?id=' + encodeURIComponent(id));
        if (S.cur !== l) return;
        S.original = src.code || '// Bài này chạy toàn bộ test của tuan3-4-order-api – không có một file chính.';
        const saved = l.editable ? store.get('lab-code-' + id) : null;
        setCode(saved != null ? saved : S.original, !l.editable);
      } catch (e) { setCode('// Không tải được mã nguồn: ' + e.message, true); }
    }
    updateButtons();
    loadPrewritten(l.id);
    if (autoRun) run(false);
  }

  // ------------------------------------------------------------------ Chạy
  function setBadge(cls, text) { P.badge.className = 'lab-badge ' + cls; P.badge.textContent = text; }
  function updateButtons() {
    const busy = !!S.running;
    P.runOrig.disabled = busy; P.runEdit.disabled = busy; P.ai.disabled = busy;
    P.stop.hidden = !busy;
    updateDirty();
  }
  let rafPending = false;
  function renderConsole() {
    if (!P) return;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const atBottom = P.outPane.scrollHeight - P.outPane.scrollTop - P.outPane.clientHeight < 40;
      let text = S.raw;
      if (S.hideLogs) {
        let hidden = 0;
        text = text.split('\n').filter(line => { const n = isNoise(line); if (n) hidden++; return !n; }).join('\n');
        P.console.innerHTML = '';
        P.console.append(document.createTextNode(text));
        if (hidden) P.console.append(el('span', { class: 'hint' }, '\n(đã ẩn ' + hidden + ' dòng log khởi động – bỏ chọn "Ẩn log khởi động" để xem)'));
      } else { P.console.textContent = text; }
      if (!S.raw && !S.running) P.console.innerHTML = '<span class="hint">' + (SERVER ? 'Bấm ▶ Chạy bài gốc' + (S.cur && S.cur.editable ? ' hoặc sửa code rồi bấm ▶ Chạy code đã sửa (Ctrl+Enter).' : '.') +
        (S.cur && !S.cur.editable ? '\nBài Maven: lần đầu có thể mất vài phút để tải thư viện.' : '') : '') + '</span>';
      if (atBottom) P.outPane.scrollTop = P.outPane.scrollHeight;
    });
  }
  function append(text) {
    S.raw += text;
    if (S.raw.length > 2000000) S.raw = '…(đã bỏ phần đầu output)…\n' + S.raw.slice(-1500000);
    renderConsole();
  }

  async function run(edited) {
    if (!SERVER || !S.cur || S.running) return;
    const l = S.cur;
    const body = { id: l.id };
    if (edited) {
      body.code = getCode();
      if (new Blob([body.code]).size > S.maxCodeBytes) { S.raw = 'Code quá lớn (tối đa ' + (S.maxCodeBytes / 1024) + ' KB).'; renderConsole(); return; }
    }
    const ctrl = new AbortController();
    S.running = { ctrl, lesson: l, edited };
    S.raw = ''; tab('out'); updateButtons();
    const t0 = performance.now();
    setBadge('run', '⏳ đang chạy…');
    const tick = setInterval(() => setBadge('run', '⏳ ' + ((performance.now() - t0) / 1000).toFixed(0) + ' s'), 1000);
    let end = null;
    try {
      const r = await fetch(edited ? '/api/run-edited' : '/api/run', {
        method: 'POST', signal: ctrl.signal, cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'X-Lab-Token': TOKEN }, body: JSON.stringify(body)
      });
      if (!r.ok) { let m = 'HTTP ' + r.status; try { m = (await r.json()).error || m; } catch (e) {} throw new Error(m); }
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
          if (!line.trim()) continue;
          let o; try { o = JSON.parse(line); } catch (e) { continue; }
          if (o.t === 'o') append(o.d); else if (o.t === 'end') end = o;
        }
      }
      if (!end) throw new Error('Mất kết nối tới server trước khi bài chạy xong.');
      const secs = (end.ms / 1000).toFixed(end.ms < 10000 ? 2 : 1) + ' s';
      if (end.timeout) setBadge('err', '⏱ quá giờ · ' + secs);
      else setBadge(end.code === 0 ? 'ok' : 'err', 'exit ' + end.code + ' · ' + secs);
    } catch (e) {
      if (e.name === 'AbortError') { append('\n■ Đã dừng.\n'); setBadge('err', 'đã dừng'); }
      else { append((S.raw ? '\n' : '') + '⚠ ' + e.message + '\n'); setBadge('err', 'lỗi'); }
    } finally {
      clearInterval(tick);
      if (edited && S.cur === l) S.lastOutputEdited = S.raw;
      S.running = null; updateButtons(); renderConsole();
    }
  }
  function stop() { if (S.running) S.running.ctrl.abort(); }

  // ------------------------------------------------------------------ Giải thích
  async function loadPrewritten(id) {
    if (!(id in S.prewritten)) {
      S.prewritten[id] = null;
      try { const d = await api('/api/explanation?id=' + encodeURIComponent(id)); S.prewritten[id] = d.exists ? d.markdown : ''; }
      catch (e) { S.prewritten[id] = ''; }
    }
    if (S.cur && S.cur.id === id) renderExplain();
  }
  function renderExplain() {
    const l = S.cur; if (!l) return;
    const md = S.prewritten[l.id];
    let html = md == null ? '<p class="lab-empty">Đang tải…</p>'
      : md ? renderMarkdown(md)
      : '<p class="lab-empty">Chưa có giải thích viết sẵn cho ' + esc(l.id) + '.</p>' +
        '<p>Gợi ý: đọc comment đầu file (mục "Quan sát"), chạy bài rồi đối chiếu từng khối <code>=== … ===</code> với code.</p>';
    if (l.anchor) html += '<p><a href="#' + esc(l.anchor) + '" data-lab-anchor="1">📖 Đọc phần lý thuyết trong giáo trình</a></p>';
    const ai = S.aiResult[l.id];
    if (ai) html += '<div class="lab-ai"><div class="lab-ai-head">🤖 Giải thích code đã sửa' + (ai.model ? ' · ' + esc(ai.model) : '') + '</div>' +
      (ai.loading ? '<p class="lab-empty">Đang hỏi Claude…</p>' : ai.error ? '<p class="lab-err">' + esc(ai.error) + '</p>' : renderMarkdown(ai.markdown)) + '</div>';
    P.exp.innerHTML = html;
    highlightIn(P.exp);
  }
  async function explainEdited() {
    const l = S.cur; if (!l || !S.explainAvailable) return;
    S.aiResult[l.id] = { loading: true }; tab('exp'); renderExplain();
    P.ai.disabled = true;
    try {
      const d = await api('/api/explain-edited', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Lab-Token': TOKEN },
        body: JSON.stringify({ id: l.id, code: getCode(), output: S.lastOutputEdited || '' })
      });
      S.aiResult[l.id] = d.ok ? { markdown: d.markdown + (d.truncatedOutput ? '\n\n_(Output dài nên chỉ gửi phần cuối cho Claude.)_' : ''), model: d.model } : { error: d.error };
    } catch (e) { S.aiResult[l.id] = { error: e.message }; }
    P.ai.disabled = !!S.running;
    if (S.cur === l) renderExplain();
    P.expPane.scrollTop = P.expPane.scrollHeight;
  }

  // ------------------------------------------------------------------ Khởi động
  function setLessons(list) {
    S.lessons = list; S.byId = new Map(list.map(l => [l.id, l]));
    addCards();
  }
  async function init() {
    S.hideLogs = store.get('lab-hide-logs') !== '0';
    addNav();
    setLessons(FALLBACK.map(x => ({ id: x[0], anchor: x[1], title: x[2], group: x[3], editable: x[4], java: x[5], files: [] })));
    if (!SERVER) return;
    try {
      const d = await api('/api/lessons');
      S.explainAvailable = !!d.explainAvailable; S.maxCodeBytes = d.maxCodeBytes || S.maxCodeBytes;
      setLessons(d.lessons || []);
    } catch (e) { console.warn('Phòng lab: không tải được danh sách bài', e); }
    if (location.hash.startsWith('#lab')) {
      const id = decodeURIComponent(location.hash.slice(5));
      id && S.byId.has(id) ? openLesson(id, false) : openList();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
