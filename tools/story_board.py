# -*- coding: utf-8 -*-
"""유튜브 「한성이야기」 재생목록을 게시판 자료(data/story.json)로 만든다.
    python -X utf8 tools/story_board.py
재생목록이 바뀌면 다시 돌린다. 날짜는 제목 끝의 숫자에서 읽고, 없으면 비워 둔다.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from youtube_playlist import fetch

PLAYLIST = "PLax91QpCgwn255NRijiacTJvoj9DjW70W"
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
    t = re.sub(r"^\s*(한성이야기|한성교회 이야기|한성 이야기)\s*[-–—]?\s*", "", t.strip())
    t = re.sub(r"[_\s]*\d{2}[.\-]\d{2}[.\-]\d{2}\s*$", "", t)
    t = re.sub(r"[_\s]*\d{6,8}\s*$", "", t).strip(" _-")
    m = re.fullmatch(r"\[([^\[\]]+)\]", t)
    if m: t = m.group(1).strip()
    return t or "한성이야기"

def main():
    vids = fetch(PLAYLIST)
    n = len(vids)
    posts = []
    for i, v in enumerate(vids):
        posts.append({"seq": n - i, "title": nice(v["title"]), "date": find_date(v["title"]),
                      "views": 0, "bible": "", "preacher": "", "youtube": [v["id"]],
                      "body": "", "files": [], "images": []})
    out = {"code": "story", "name": "한성이야기", "group": "한성TV", "posts": posts}
    with open(os.path.join(ROOT, "data", "story.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("한성이야기", n, "편 / 날짜 있는 것", sum(1 for p in posts if p["date"]))

main()
