# -*- coding: utf-8 -*-
# 雙頁滿版：每頁沿用進入滿版前（一般雙頁）的長寬比；沒有紀錄時用 0.92（和一般模式上限相同）
import sys, io
A = "pw = fillMode ? availW/2 : Math.min(availW/2, ph*0.92);"
B = ("if(!fillMode){ pw=Math.min(availW/2, ph*0.92); window.__nfAspD=pw/ph; }"
     " else { pw=availW/2; const A=Math.max(.6,Math.min(.92,window.__nfAspD||.92)); if(pw/ph<A) ph=pw/A; else pw=ph*A; }   /* 12/19 雙頁滿版沿用一般模式的長寬比，斷行一致 */")
for f in sys.argv[1:]:
    s = io.open(f, encoding='utf-8').read()
    if B in s: print('skip', f); continue
    assert s.count(A) == 1, f
    io.open(f, 'w', encoding='utf-8').write(s.replace(A, B)); print('ok', f)
