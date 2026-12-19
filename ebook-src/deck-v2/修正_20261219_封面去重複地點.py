# -*- coding: utf-8 -*-
# 封面：日期下方的「補強課程模組・七年級 A-7-6」和上方小字重複 → 拿掉；扇形牌陣寬螢幕的共同分享者兩行放大
import sys, io
A = '<div class="when">${esc(CFG.日期)}<br>${esc(CFG.地點)}</div>'
A2 = '<div class="when">${esc(CFG.日期)}</div>'
C = '/* 12/19 扇形牌陣・寬螢幕：字放大 */\n@container (min-aspect-ratio:1.2){'
C2 = C + '.cvx-fan .coau>span{font-size:1.32em;margin-top:.15em}.cvx-fan>.cvi{padding-bottom:26cqh!important}'
for f in sys.argv[1:]:
    s = io.open(f, encoding='utf-8').read()
    if A2 in s and '.cvx-fan .coau>span' in s: print('skip', f); continue
    assert s.count(A) == 1 and s.count(C) == 1, f
    s = s.replace(A, A2).replace(C, C2)
    io.open(f, 'w', encoding='utf-8').write(s); print('ok', f)
