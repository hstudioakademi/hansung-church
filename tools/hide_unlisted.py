# -*- coding: utf-8 -*-
"""일부공개 영상은 홈페이지에 두지 않는다.

유튜브에서 「일부공개」로 올린 영상은 주소를 아는 사람만 보는 것이라 게시판에서 뺀다.
한 번 확인한 영상은 tools/_video_state.json 에 적어 두고 다시 묻지 않는다.

  python -X utf8 tools/hide_unlisted.py --dry   몇 편인지 세기만
  python -X utf8 tools/hide_unlisted.py         뺀다
"""
import glob, io, json, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import youtube as Y                     # stdout 을 utf-8 로 감싼다

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def run(dry=False):
    memo = Y.states()
    n0 = len(memo)
    total = 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'data', '*.json'))):
        if os.path.basename(f) == 'site.json': continue
        d = json.load(io.open(f, encoding='utf-8'))
        if 'posts' not in d: continue
        keep, drop = [], []
        for p in d['posts']:
            vids = p.get('youtube') or []
            if not vids:
                keep.append(p); continue
            if Y.is_unlisted(vids[0], memo):
                drop.append(p)
            else:
                keep.append(p)
            if len(memo) % 25 == 0: Y.save_states(memo)
            time.sleep(0.15)
        if drop:
            total += len(drop)
            print(f'[{d.get("name")}] 일부공개 {len(drop)}편 (남는 글 {len(keep)}편)', flush=True)
            for p in drop[:3]: print(f'    {p.get("date","")}  {p["title"][:52]}', flush=True)
            if not dry:
                d['posts'] = keep
                with open(f, 'w', encoding='utf-8', newline='\n') as fp:
                    json.dump(d, fp, ensure_ascii=False, indent=0)
    Y.save_states(memo)
    print(f'\n일부공개 모두 {total}편' + ('  (빼지 않음)' if dry else '  뺐다.'))
    print(f'영상 {len(memo) - n0}편을 새로 확인했다.')

if __name__ == '__main__':
    run('--dry' in sys.argv)
