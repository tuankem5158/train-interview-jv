// Gộp danh sách từ vựng theo trình độ A2/B1/B2 vào VOCAB (id bắt đầu từ 1000, group có tiền tố cấp độ)
(function () {
  const sets = [['A2', window.VL_A2], ['B1', window.VL_B1], ['B2', window.VL_B2]];
  let id = 1000; const seen = new Set(VOCAB.map(c => c.en.toLowerCase()));
  sets.forEach(([lv, arr]) => (arr || []).forEach(r => {
    const key = String(r[1]).toLowerCase(); if (seen.has(key)) return; seen.add(key);
    VOCAB.push({ en: r[1], vi: r[2], ex: r[3] || '', group: lv + ' · ' + r[0], kind: 'word', level: lv, id: id++ });
  }));
})();
