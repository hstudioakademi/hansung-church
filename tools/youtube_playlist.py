# -*- coding: utf-8 -*-
"""유튜브 재생목록의 영상 목록을 가져온다. 키 없이 공개 페이지만 읽는다.
    python -X utf8 tools/youtube_playlist.py <재생목록ID> > out.json
"""
import json, re, sys, unicodedata, urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"

def get(url, data=None):
    req = urllib.request.Request(url, data=data, headers={
        "User-Agent": UA, "Accept-Language": "ko-KR,ko;q=0.9", "Content-Type": "application/json"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")

def walk(o, key):
    """중첩 구조에서 key를 가진 dict를 모두 찾는다."""
    if isinstance(o, dict):
        if key in o: yield o[key]
        for v in o.values(): yield from walk(v, key)
    elif isinstance(o, list):
        for v in o: yield from walk(v, key)

def videos(data):
    """제목은 NFC로 맞춘다. 유튜브 제목에 조합형 한글이 섞여 들어온다."""
    out = []
    for r in walk(data, "playlistVideoRenderer"):
        vid = r.get("videoId")
        t = r.get("title", {})
        title = t.get("simpleText") or "".join(x.get("text", "") for x in t.get("runs", []))
        if vid and title: out.append({"id": vid, "title": unicodedata.normalize("NFC", title)})
    for r in walk(data, "lockupViewModel"):
        vid = r.get("contentId")
        md = r.get("metadata", {}).get("lockupMetadataViewModel", {})
        title = md.get("title", {}).get("content", "")
        if vid and title and len(vid) == 11: out.append({"id": vid, "title": unicodedata.normalize("NFC", title)})
    return out

def tokens(data):
    out = []
    for c in walk(data, "continuationCommand"):
        t = c.get("token") if isinstance(c, dict) else None
        if t and t not in out: out.append(t)
    return out

def fetch(pid):
    html = get("https://www.youtube.com/playlist?list=" + pid)
    key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', html).group(1)
    ver = re.search(r'"clientVersion":"([\d.]+)"', html).group(1)
    data = json.loads(re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S).group(1))
    out, seen = [], set()

    def add(d):
        n = 0
        for v in videos(d):
            if v["id"] not in seen:
                seen.add(v["id"]); out.append(v); n += 1
        return n

    add(data)
    todo, used = tokens(data), set()
    while todo:
        t = todo.pop(0)
        if t in used: continue
        used.add(t)
        body = json.dumps({"context": {"client": {"clientName": "WEB", "clientVersion": ver, "hl": "ko", "gl": "KR"}},
                           "continuation": t}).encode()
        try:
            d = json.loads(get("https://www.youtube.com/youtubei/v1/browse?key=" + key, body))
        except Exception:
            continue
        if add(d):
            todo += [x for x in tokens(d) if x not in used]
    return out

if __name__ == "__main__":
    print(json.dumps(fetch(sys.argv[1]), ensure_ascii=False, indent=1))
