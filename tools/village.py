# -*- coding: utf-8 -*-
"""H-빌리지에 올린 소식을 홈페이지 게시판으로 가져온다.

한 번만 올리면 두 곳에 보이게 하려는 것이다. 올리는 자리는 H-빌리지 관리자 화면,
홈페이지는 하루 네 번 여기를 읽어 공지사항·교회주보 칸에 넣는다.

가져오는 것은 「소식」과 「다락방」 두 메뉴다. 소식은 홈페이지 「소식」 칸으로,
다락방 교안은 홈페이지 「다락방」 칸으로 간다. 영상은 유튜브에서 이미 들어오고,
주보는 홈페이지 「교회주보」 칸에 따로 올라온다.
서재·H아카데미·갤러리는 홈페이지에 같은 칸이 없다.

사진은 내려받지 않고 빌리지 주소를 그대로 쓴다(저장소가 무거워지지 않는다).
제목이 같은 글이 이미 있으면 건너뛴다. 손으로 올린 글을 덮지 않는다.

  python -X utf8 tools/village.py
"""
import io, json, os, re, sys, urllib.request

if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://hansung-h-village.netlify.app'
API = SITE + '/api/library'
SEQ0 = 900000                       # 빌리지에서 온 글의 번호는 90만부터

WHERE = {                           # 빌리지 메뉴 → 홈페이지 칸
    'newsletter': 'news01',         # 소식
    'darak': 'darak01',             # 다락방 교안
}

EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u2190-\u21FF\u2B00-\u2BFF]+')

def clean_title(t):
    """제목 앞머리 그림글자를 뗀다. 홈페이지 글꼴에는 그림글자가 없어 네모로 보인다."""
    t = EMOJI.sub('', t or '').strip()
    t = re.sub(r'^제목\s*[「\[]\s*', '', t)
    t = re.sub(r'\s*[」\]]\s*$', '', t)
    return re.sub(r'\s{2,}', ' ', t).strip()

def key(t):
    """같은 글인지 보는 열쇠. 그림글자·공백·기호를 뺀 글자만 센다."""
    return re.sub(r'[^0-9A-Za-z가-힣]', '', clean_title(t))

def skip(title):
    """가져오지 않을 것. 주보는 홈페이지 「교회주보」 칸에 따로 올라온다."""
    return '주보' in (title or '')

def load(code):
    f = os.path.join(ROOT, 'data', code + '.json')
    return f, json.load(io.open(f, encoding='utf-8'))

def body_of(x):
    """글 본문. 설명 한 줄과 사진들, 끝에 빌리지로 가는 길."""
    out = []
    desc = (x.get('desc') or '').strip()
    if desc:
        out.append('<p>' + desc.replace('\n', '<br>') + '</p>')
    for p in (x.get('pages') or []):
        out.append('<img src="%s%s" alt="">' % (SITE, p))
    if x.get('type') == 'pdf' and x.get('file'):
        out.append('<p><a href="%s%s" target="_blank" rel="noopener">PDF 내려받기</a></p>'
                   % (SITE, x['file']))
    out.append('<p><a href="%s/viewer.html?id=%s" target="_blank" rel="noopener">H-빌리지에서 보기</a></p>'
               % (SITE, x['id']))
    return '\n'.join(out)

def run():
    req = urllib.request.Request(API, headers={'User-Agent': 'hansung-church-site'})
    raw = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    items = raw if isinstance(raw, list) else (raw.get('items') or raw.get('library') or [])
    mine = [x for x in items if x.get('category') in WHERE]

    boards = {code: load(code) for code in set(WHERE.values())}

    # 손으로 올린 같은 글은 다른 칸(공지사항·사진첩)에 있어도 가져오지 않는다
    seen = set()
    for code in set(WHERE.values()) | {'community01', 'community02'}:
        d = boards[code][1] if code in boards else load(code)[1]
        for p in d['posts']:
            if not p.get('village'):
                k = key(p['title'])
                if k:
                    seen.add(k)

    added = {}
    for x in reversed(mine):                      # 오래된 것부터 넣는다
        if skip(x.get('title')):
            continue
        code = WHERE[x['category']]
        f, d = boards[code]
        posts = d['posts']
        if any(p.get('village') == x['id'] for p in posts):
            continue
        k = key(x.get('title'))
        if k and (k in seen or any(key(p['title']) == k for p in posts)):
            continue                              # 손으로 올린 같은 글이 있다
        pages = [SITE + p for p in (x.get('pages') or [])]
        if not pages and x.get('cover'):
            pages = [SITE + x['cover']]
        seq = max([SEQ0] + [p['seq'] for p in posts]) + 1
        posts.insert(0, {
            'seq': seq, 'title': clean_title(x.get('title')),
            'date': x.get('date') or '', 'views': 0,
            'bible': '', 'preacher': '', 'youtube': [],
            'body': body_of(x), 'files': [], 'images': pages,
            'village': x['id'],
        })
        added[code] = added.get(code, 0) + 1

    for code, (f, d) in boards.items():
        d['posts'].sort(key=lambda p: (p.get('date') or '', p['seq']), reverse=True)
        with open(f, 'w', encoding='utf-8', newline='\n') as fp:
            json.dump(d, fp, ensure_ascii=False, indent=0)
        print('[%s] 빌리지 소식 %d편 더함 · 글 %d편'
              % (d.get('name'), added.get(code, 0), len(d['posts'])), flush=True)

if __name__ == '__main__':
    run()
