set -e
cd /home/claude/lem
npx esbuild src/app.jsx --bundle --minify --format=iife --jsx=automatic --target=es2019 --define:process.env.NODE_ENV='"production"' --outfile=dist/app.js --log-level=warning
python3 - <<'P'
js=open('/home/claude/lem/dist/app.js',encoding='utf8').read().replace('</script','<\\/script')
css=open('/home/claude/lem/src/style.css',encoding='utf8').read()
html=f'''<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>二元一次聯立方程式的幾何意義｜國中數學補強課程</title>
<meta name="description" content="國中數學補強課程模組（七年級 A-7-6）：二元一次方程式的圖形、水平線與鉛垂線、聯立方程式的解與兩直線交點。含前測、各節活動、後測與教師看板。">
<meta property="og:title" content="二元一次聯立方程式的幾何意義｜國中數學補強課程">
<meta property="og:description" content="前測→翻牌找解→圍棋棋盤看直線→兩點畫線→水平線與鉛垂線→交點就是解→後測">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%231D4ED8'/%3E%3Cpath d='M4 26L28 8M4 8l24 18' stroke='white' stroke-width='3'/%3E%3C/svg%3E">
<style>{css}</style>
</head>
<body>
<div id="root"></div>
<script>{js}</script>
</body>
</html>
'''
open('/home/claude/lem/dist/index.html','w',encoding='utf8').write(html)
print('size',len(html))
P
