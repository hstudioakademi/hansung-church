# -*- coding: utf-8 -*-
"""people.py의 섬기는 이들을 data/site.json에 반영한다.
extract_static.py는 옛 공식 홈페이지를 긁어 오므로 그 홈페이지가 닫힌 뒤로는 돌지 않는다.
사람 명단만 고칠 때는 people.py를 고치고 이 파일을 돌린다.
"""
import io, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from people import PEOPLE
from extract_static import WORSHIP

p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'site.json')
site = json.load(io.open(p, encoding='utf-8'))
site['pastors'] = PEOPLE['pastors']
site['stewards'] = PEOPLE['stewards']
site['worship'] = WORSHIP
io.open(p, 'w', encoding='utf-8').write(json.dumps(site, ensure_ascii=False, indent=1))
print('반영함:', sum(len(g['members']) for g in PEOPLE['pastors']), '명 +',
      sum(len(g['members']) for g in PEOPLE['stewards']), '명')
