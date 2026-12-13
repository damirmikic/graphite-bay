"""Pack the whole game into one HTML file (dist/graphite-bay.html) with all
images embedded, so it can be shared or published as a single page.

Run from the project folder:   python tools/build_single_file.py
"""
import base64, json, os, zipfile

html = open('index.html', encoding='utf-8').read()
css = open('css/style.css', encoding='utf-8').read()
kocka = open('js/kockaStudio.js', encoding='utf-8').read()
issue1 = open('js/levels/issue1.js', encoding='utf-8').read()
issue2 = open('js/levels/issue2.js', encoding='utf-8').read()
issue3 = open('js/levels/issue3.js', encoding='utf-8').read()
annual = open('js/levels/annual.js', encoding='utf-8').read()
js = open('js/game.js', encoding='utf-8').read()

data = {}
for f in sorted(os.listdir('assets/sprites')):
    if f.endswith('.png'):
        data[f[:-4]] = 'data:image/png;base64,' + base64.b64encode(open('assets/sprites/' + f, 'rb').read()).decode()
for f in sorted(os.listdir('assets/backgrounds')):
    if f.endswith('.jpg'):
        data[f[:-4]] = 'data:image/jpeg;base64,' + base64.b64encode(open('assets/backgrounds/' + f, 'rb').read()).decode()

# swap the file-path manifest for the embedded images
start = js.index('const SPR = {};')
end = js.index("SPR['bg' + i] = 'assets/backgrounds/bg' + i + '.jpg';") + len("SPR['bg' + i] = 'assets/backgrounds/bg' + i + '.jpg';")
js = js[:start] + 'const SPR = ' + json.dumps(data) + ';' + js[end:]

for name in ('bangers.woff2', 'comic-neue-700.woff2'):
    uri = 'data:font/woff2;base64,' + base64.b64encode(open('assets/fonts/' + name, 'rb').read()).decode()
    assert "url('../assets/fonts/" + name + "')" in css, name
    css = css.replace("url('../assets/fonts/" + name + "')", "url('" + uri + "')")
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + css + '</style>')
html = html.replace('<script src="js/kockaStudio.js"></script>', '<script>\n' + kocka + '</script>')
html = html.replace('<script src="js/levels/issue1.js"></script>', '<script>\n' + issue1 + '</script>')
html = html.replace('<script src="js/levels/issue2.js"></script>', '<script>\n' + issue2 + '</script>')
html = html.replace('<script src="js/levels/issue3.js"></script>', '<script>\n' + issue3 + '</script>')
html = html.replace('<script src="js/levels/annual.js"></script>', '<script>\n' + annual + '</script>')
html = html.replace('<script src="js/game.js"></script>', '<script>\n' + js + '</script>')
os.makedirs('dist', exist_ok=True)
open('dist/graphite-bay.html', 'w', encoding='utf-8').write(html)
print('dist/graphite-bay.html', os.path.getsize('dist/graphite-bay.html') // 1024, 'KB')

itch_zip = 'dist/graphite-bay-itch.zip'
with zipfile.ZipFile(itch_zip, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    zf.writestr('index.html', html)
print(itch_zip, os.path.getsize(itch_zip) // 1024, 'KB')
