# -*- coding: utf-8 -*-
"""재생목록에서 넣은 글 가운데 제목에 날짜가 없는 것은 유튜브에 올린 날을 쓴다.

  python -X utf8 tools/fill_dates.py [--dry]
"""
import io, json, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import youtube as Y          # youtube.py 가 stdout 을 utf-8 로 감싼다

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'

def uploaded(vid):
    """유튜브에 올린 날 YYYY-MM-DD. 못 찾으면 빈 문자열."""
    try:
        req = urllib.request.Request('https://www.youtube.com/watch?v=' + vid,
                                     headers={'User-Agent': UA, 'Accept-Language': 'ko-KR'})
        h = urllib.request.urlopen(req, timeout=20).read().decode('utf-8', 'replace')
    except Exception:
        return ''
    m = re.search(r'"(?:publishDate|uploadDate)":"(\d{4}-\d{2}-\d{2})', h)
    return m.group(1) if m else ''

def run(dry=False):
    for code in Y.PLAYLISTS:
        p = os.path.join(ROOT, 'data', code + '.json')
        d = json.load(io.open(p, encoding='utf-8'))
        todo = [q for q in d['posts']
                if int(q['seq']) >= Y.NEW_SEQ_FROM and not q.get('date') and q.get('youtube')]
        if not todo:
            continue
        got = 0
        for q in todo:
            dt = uploaded(q['youtube'][0])
            if dt:
                q['date'] = dt; got += 1
            time.sleep(0.25)
        print(f'{d["name"]} {len(todo)}개 가운데 {got}개에 올린 날을 넣었다.', flush=True)
        if got and not dry:
            d['posts'].sort(key=lambda q: (q.get('date', ''), int(q['seq']) if str(q['seq']).isdigit() else 0), reverse=True)
            with open(p, 'w', encoding='utf-8', newline='\n') as f:
                json.dump(d, f, ensure_ascii=False, indent=0)

if __name__ == '__main__':
    run('--dry' in sys.argv)
