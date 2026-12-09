# Sinh java-tl-coach/src/main/resources/static/vocab-data.js từ ../tu-vung-tieng-anh-phong-van.md
# Chạy: python java-tl-coach/tools/build-vocab.py
import re, json, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
src = (root / "tu-vung-tieng-anh-phong-van.md").read_text(encoding="utf8").splitlines()

def clean(s):
    s = re.sub(r"\*\*(.*?)\*\*", r"\1", s)
    s = s.replace("`", "").strip()
    return s

cards, cat, sub, mode = [], "", "", "pair"
for line in src:
    if line.startswith("## "):
        cat = clean(line[3:]); sub = ""
    elif line.startswith("### "):
        sub = clean(line[4:])
    if not line.startswith("|"): continue
    cells = [clean(c) for c in line.strip().strip("|").split("|")]
    if all(re.fullmatch(r":?-+:?", c) for c in cells if c): continue
    head = cells[0]
    if head in ("Câu", "Từ", "Ý", "Viết", "Ngày", "Mẫu"): 
        if head == "Ngày": cat = "SKIP"
        continue
    if cat == "SKIP" or cat.startswith("Lịch học"): continue
    if len(cells) < 2: continue
    group = sub or cat
    group = re.sub(r"^Phần \d+\.\s*", "", group)
    en, vi = cells[0], cells[1]
    ex = cells[2] if len(cells) > 2 else ""
    kind = "word"
    if cat.startswith("Phần 1"): kind = "rescue"
    elif cat.startswith("Phần 2"):
        kind = "frame"
        if re.search("[ăâđêôơưáàảãạéèẻẽẹíìỉĩịóòỏõọúùủũụýỳỷỹỵ]", en, re.I): en, vi = vi, en   # cột 1 là nhãn tiếng Việt
    elif cat.startswith("Phần 3"): kind = "verb"
    elif cat.startswith("Phần 5"):
        kind = "number"; en, vi = cells[1], cells[0]   # nói: cells[1]; viết: cells[0]
    elif cat.startswith("Phần 6"):
        kind = "pron"; vi = f"{cells[1]} — {cells[2]}" if len(cells) > 2 and cells[2] else cells[1]; ex = ""
    cards.append(dict(en=en, vi=vi, ex=ex, group=group, kind=kind))

for i, c in enumerate(cards): c["id"] = i + 1
out = root / "java-tl-coach" / "src" / "main" / "resources" / "static" / "vocab-data.js"
out.write_text("window.VOCAB = " + json.dumps(cards, ensure_ascii=False, indent=0) + ";\n", encoding="utf8")
from collections import Counter
print(len(cards), Counter(c["kind"] for c in cards))
print(Counter(c["group"] for c in cards))
