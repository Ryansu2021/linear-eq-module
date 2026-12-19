# -*- coding: utf-8 -*-
# 🎨 版面「扇形牌陣」封面：寬螢幕（單頁滿版）字太小 → 牌陣區縮小、文字區加寬、字級加大；副標不再出現換行空白
import sys, io
A = "@container (min-aspect-ratio:1.2){.cvx-fan>.cvi{padding-bottom:40cqh}.cvx-fan .fc{left:-13cqw;width:26cqw;transform-origin:50% 330%}.cvx-fan .ftop{width:72%}}"
ADD = ("\n/* 12/19 扇形牌陣・寬螢幕：字放大 */\n@container (min-aspect-ratio:1.2){.cvx-fan>.cvi{padding:5cqh 6cqw 29cqh}.cvx-fan .ftop{width:100%;gap:min(1.4cqw,1.6cqh)}.cvx-fan .fan{bottom:-4cqh}"
       ".cvx-fan h1{font-size:calc(13.5cqh * var(--cvs,1))}.cvx-fan .sub{font-size:calc(7.2cqh * var(--cvs,1))}.cvx-fan .kk{font-size:calc(3.9cqh * var(--cvs,1))}"
       ".cvx-fan .who{font-size:calc(4.8cqh * var(--cvs,1))}.cvx-fan .who small{font-size:.65em}.cvx-fan .when{font-size:calc(4.4cqh * var(--cvs,1))}.cvx-fan .foot{gap:6cqw!important}}")
B = "S=P.sub?`<div class=\"sub\">${esc(P.sub)}</div>`:''"
B2 = "S=P.sub?`<div class=\"sub\">${P.sub.split(/\\s*\\n\\s*/).map(x=>`<span style=\"display:inline-block\">${esc(x)}</span>`).join('')}</div>`:''"
for f in sys.argv[1:]:
    s = io.open(f, encoding='utf-8').read()
    if '12/19 扇形牌陣' in s:
        s = s.replace('.cvx-fan .who{font-size:calc(6.2cqh * var(--cvs,1))}.cvx-fan .who small{font-size:.5em}', '.cvx-fan .who{font-size:calc(4.8cqh * var(--cvs,1))}.cvx-fan .who small{font-size:.65em}')
        io.open(f, 'w', encoding='utf-8').write(s); print('updated', f); continue
    assert s.count(A) == 1 and s.count(B) == 1, f
    s = s.replace(A, A + ADD).replace(B, B2)
    io.open(f, 'w', encoding='utf-8').write(s); print('ok', f)
