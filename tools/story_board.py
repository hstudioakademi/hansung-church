# -*- coding: utf-8 -*-
"""유튜브 재생목록을 게시판 자료(data/*.json)로 만든다.
    python -X utf8 tools/story_board.py          전부
    python -X utf8 tools/story_board.py story    하나만
재생목록이 바뀌면 다시 돌린다. 날짜는 제목 끝의 숫자에서 읽고, 없으면 비워 둔다.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from youtube_playlist import fetch

# 게시판 슬러그: (이름, 재생목록 id)
PLAYLISTS = {
    "story": ("한성이야기", "PLax91QpCgwn255NRijiacTJvoj9DjW70W"),
    "event": ("행사", "PLax91QpCgwn0qUJAHtEyeVVZYPoL7l16B"),
}
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

def ymd(y, m, d):
    y = 2000 + y if y < 100 else y
    if 2000 <= y <= 2100 and 1 <= m <= 12 and 1 <= d <= 31:
        return "%04d-%02d-%02d" % (y, m, d)
    return ""

def find_date(t):
    s = t.replace(".", "")
    for m in re.finditer(r"(?<!\d)(\d{6,8})(?!\d)", s):
        n = m.group(1)
        if len(n) == 8 and n.startswith("20"):
            v = ymd(int(n[:4]), int(n[4:6]), int(n[6:]))
        elif len(n) == 7:                      # 오타 일곱 자리: 두 가지로 읽어 본다
            v = ymd(int(n[:2]), int(n[3:5]), int(n[5:])) or ymd(int(n[:2]), int(n[2:4]), int(n[5:]))
        else:
            v = ymd(int(n[:2]), int(n[2:4]), int(n[4:]))
        if v: return v
    return ""

def nice(t):
    """제목에서 되풀이되는 말과 날짜 숫자를 턴다."""
    t = re.sub(r"^\s*(한성이야기|한성교회 이야기|한성 이야기)\s*[-\u2013\u2014]?\s*", "", t.strip())
    for q in "'\"\u201c\u201d\u2018\u2019": t = t.replace(q, "")
    t = re.sub(r"[(\uff08]\s*\d{4}\s*[.\-]\s*\d{1,2}\s*[.\-][^)\uff09]*[)\uff09]", " ", t)
    t = re.sub(r"[_\s]*\d{4}[.\-]\d{1,2}[.\-]\d{1,2}(?!\d)", " ", t)
    t = re.sub(r"[_\s]*\d{2}[.\-]\d{1,2}[.\-]\d{1,2}(?!\d)", " ", t)
    t = re.sub(r"[_\s]*\d{6,8}(?!\d)", " ", t)
    t = t.replace("_", " ")
    t = re.sub(r"\s*1분\s*영상\s*", " ", t)
    m = re.search(r"^(.*\S)\s*\[([^\[\]]+)\]\s*$", t)   # 끝 대괄호가 앞말을 되풀이하면 통째로 버린다
    if m:
        head = m.group(1)
        key = re.sub(r"후기영상|후기", "", m.group(2)).strip()
        hs, ks = set(re.sub(r"\W", "", head)), set(re.sub(r"\W", "", key))
        t = head if not ks or len(ks & hs) / len(ks) >= 0.55 else head + " " + key
    t = t.replace("[", " ").replace("]", " ")
    t = re.sub(r"후기영상|후기", " ", t)
    t = re.sub(r"\s+", " ", t).strip(" _-\u00b7,")
    seen, out = set(), []
    for w in t.split(" "):                                 # 같은 토막은 한 번만
        k = re.sub(r"\W", "", w)
        if k and k in seen: continue
        if k: seen.add(k)
        out.append(w)
    return " ".join(out).strip(" _-\u00b7,") or "한성이야기"

def build(slug, name, pid):
    vids = fetch(pid)
    n = len(vids)
    posts = [{"seq": n - i, "title": nice(v["title"]), "date": find_date(v["title"]),
              "views": 0, "bible": "", "preacher": "", "youtube": [v["id"]],
              "body": "", "files": [], "images": []} for i, v in enumerate(vids)]
    with open(os.path.join(ROOT, "data", slug + ".json"), "w", encoding="utf-8") as f:
        json.dump({"code": slug, "name": name, "group": "한성TV", "posts": posts}, f, ensure_ascii=False, indent=1)
    print(name, n, "편 / 날짜 있는 것", sum(1 for p in posts if p["date"]))

only = sys.argv[1] if len(sys.argv) > 1 else None
for slug, (name, pid) in PLAYLISTS.items():
    if only in (None, slug): build(slug, name, pid)
