# -*- coding: utf-8 -*-
# 單頁滿版：頁面沿用進入滿版前（一般模式）的長寬比；沒有紀錄時最寬 1.9:1
# 原因：每頁字級是「放得下就盡量放大」，滿版後頁面變高、字變大，但寬度幾乎沒變，標題就被擠到下一行
import sys, io
A = "if(fillMode || availW/availH >= 1.15){ pw=availW; if(!fillMode) pw=Math.min(availW, ph*1.9); }"
B = ("if(fillMode || availW/availH >= 1.15){ pw=availW; if(!fillMode){ pw=Math.min(availW, ph*1.9); window.__nfAsp=pw/ph; }"
     " else if(availW/availH >= 1.4){ const A=Math.max(1.4,Math.min(1.9,window.__nfAsp||1.9)); ph=Math.min(ph, pw/A); } }   /* 12/19 滿版沿用一般模式的長寬比，斷行一致 */")
OLD = "if(fillMode || availW/availH >= 1.15){ pw=availW; if(!fillMode) pw=Math.min(availW, ph*1.9); else if(availW/availH >= 1.5) ph=Math.min(ph, pw/1.9); }   /* 12/19 滿版也維持 1.9:1，斷行和一般模式一致 */"
for f in sys.argv[1:]:
    s = io.open(f, encoding='utf-8').read()
    if B in s: print('skip', f); continue
    if OLD in s: s = s.replace(OLD, A)
    assert s.count(A) == 1, f
    io.open(f, 'w', encoding='utf-8').write(s.replace(A, B)); print('ok', f)
