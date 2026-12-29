# -*- coding: utf-8 -*-
"""홈페이지에 두지 않을 영상을 게시판에서 뺀다.

셋을 뺀다 — 일부공개(주소를 아는 사람만 본다), 라이브 실황, 볼 수 없는 것(비공개·삭제).
한 번 확인한 영상은 tools/_video_state.json 에 적어 두고 다시 묻지 않는다.
다만 최근 45날 글은 늘 다시 확인한다. 올린 뒤에 일부공개나 비공개로 바뀌는 일이 있다.
--all 을 주면 옛 글까지 전부 다시 확인한다(열 몇 분 걸린다).

  python -X utf8 tools/hide_unlisted.py --dry   몇 편인지 세기만
  python -X utf8 tools/hide_unlisted.py         뺀다
"""
import datetime, glob, io, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import youtube as Y                     # stdout 을 utf-8 로 감싼다

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECHECK_DAYS = 45                       # 최근 몇 날 글을 늘 다시 볼지 (뒤에 비공개로 바뀌는 일이 있다)
MAX_DROP = 10                           # 한 게시판에서 이보다 많이 빠지려 하면 확인이 잘못된 것으로 보고 그 게시판은 건드리지 않는다
KEEP_LIVE = {'story.json', 'event.json'}  # 한성이야기·행사는 실황 그대로가 글감이다

def fresh(p):
    """최근 글인지. 날짜가 없으면 최근으로 본다."""
    d = p.get('date') or ''
    if not d: return True
    try: return (datetime.date.today() - datetime.date(*map(int, d.split('-')))).days <= RECHECK_DAYS
    except Exception: return True

def run(dry=False, every=False):
    memo = Y.states()
    n0 = len(memo)
    total = 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'data', '*.json'))):
        if os.path.basename(f) == 'site.json': continue
        d = json.load(io.open(f, encoding='utf-8'))
        if 'posts' not in d: continue
        live_ok = os.path.basename(f) in KEEP_LIVE
        keep, drop = [], []
        for p in d['posts']:
            vids = p.get('youtube') or []
            if not vids:
                keep.append(p); continue
            if (not live_ok and Y.live_title(p.get('title'))) \
               or Y.hidden(vids[0], memo, again=(every or fresh(p))):
                drop.append(p)
            else:
                keep.append(p)
            if len(memo) % 25 == 0: Y.save_states(memo)
            time.sleep(0.15)
        if len(drop) > MAX_DROP and not every:
            print(f'[{d.get("name")}] {len(drop)}편이 한꺼번에 빠지려 해서 그대로 둔다. 맞다면 --all 로 돌린다.', flush=True)
            continue
        if drop:
            total += len(drop)
            print(f'[{d.get("name")}] {len(drop)}편 뺀다 (남는 글 {len(keep)}편)', flush=True)
            for p in drop[:3]: print(f'    {p.get("date","")}  {p["title"][:52]}', flush=True)
            if not dry:
                d['posts'] = keep
                with open(f, 'w', encoding='utf-8', newline='\n') as fp:
                    json.dump(d, fp, ensure_ascii=False, indent=0)
    Y.save_states(memo)
    print(f'\n모두 {total}편' + ('  (빼지 않음)' if dry else '  뺐다.'))
    print(f'영상 {len(memo) - n0}편을 새로 확인했다.')

if __name__ == '__main__':
    run('--dry' in sys.argv, '--all' in sys.argv)
