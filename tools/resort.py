# -*- coding: utf-8 -*-
"""게시판 글 차례를 다시 매긴다. 날짜가 새것부터, 같은 날은 1부·2부·3부 차례로.

  python -X utf8 tools/resort.py
"""
import glob, io, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import youtube as Y

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in sorted(glob.glob(os.path.join(ROOT, 'data', '*.json'))):
    if os.path.basename(f) == 'site.json':
        continue
    d = json.load(io.open(f, encoding='utf-8'))
    if 'posts' not in d:
        continue
    before = [p['seq'] for p in d['posts']]
    d['posts'].sort(key=Y.order, reverse=True)
    if [p['seq'] for p in d['posts']] == before:
        continue
    with open(f, 'w', encoding='utf-8', newline='\n') as fp:
        json.dump(d, fp, ensure_ascii=False, indent=0)
    print(f'{d.get("name")} 차례를 다시 매겼다.')
