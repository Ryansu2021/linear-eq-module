# -*- coding: utf-8 -*-
# 封面自動調字級：作者區塊因字型行高常「超出」2–4 px，被誤判成放不下而一路縮到最小 → 子區塊容許 8 px
import sys, io
A = "].some(x=>x.scrollHeight>x.clientHeight+1||x.scrollWidth>x.clientWidth+1)\n"
B = "].some(x=>x.scrollHeight>x.clientHeight+8||x.scrollWidth>x.clientWidth+8)\n"
for f in sys.argv[1:]:
    s = io.open(f, encoding='utf-8').read()
    if B in s: print('skip', f); continue
    assert s.count(A) == 1, f
    io.open(f, 'w', encoding='utf-8').write(s.replace(A, B)); print('ok', f)
