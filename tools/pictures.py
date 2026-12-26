"""Makes the pictures in docs/. All numbers are made up. Run: python3 tools/pictures.py (needs Playwright, Pillow and ffmpeg)."""
import base64, io, pathlib, subprocess, sys, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, 'test')
from test import Bench
SPEED = {'steps': .5, 'activity': .5, 'phone': .55, 'watch': .5, 'heart': .5, 'sleep': .35, 'teeth': .4, 'oxygen': .4, 'weight': .4}
OUT = pathlib.Path('docs'); W, H = 393, 760
STEP = "()=>{K.disconnectedCallback();window.T=K.last||1000;window.go=n=>{for(let i=0;i<n;i++){T+=16.7;K.still=0;K.frame(T)}}}"  # stop the clock and move it by hand
SETTLE = "()=>{for(const e of K.shadowRoot.querySelectorAll('*'))e.style.transition='none'}"

def still(b, view, spin=0, frames=230, **o):
    p = Bench(b, W, H, device_scale_factor=2).make(**o); p.js(STEP); p.js(SETTLE); p.js('v=>K.open(v)', view); p.js('t=>{T=t;K.last=t}', 1500 * 3.14159 * 2 / SPEED.get(view, .55) - frames * 16.7); p.js('n=>go(n)', frames)  # end facing the viewer
    if spin: p.js('s=>{K.held=true;K.spin=s;go(1)}', spin)
    p.wait(60); im = Image.open(io.BytesIO(p.page.screenshot(omit_background=True))).convert('RGBA'); p.page.close(); return im

def film(b, name, script, width=300, fps=14, **o):
    o['config'] = {'flat': True}
    p = Bench(b, W, H, device_scale_factor=1).make(**o); p.js(STEP); p.js(SETTLE)
    with tempfile.TemporaryDirectory() as d:
        n = 0
        for code, frames in script:
            if code: p.js(code)
            for _ in range(frames): p.js('n=>go(n)', round(60 / fps)); p.page.screenshot(path=f'{d}/{n:04}.png'); n += 1
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', f'{d}/%04d.png', '-vf', f'scale={width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', str(OUT / name)], check=True)
    p.page.close(); print(name, round((OUT / name).stat().st_size / 1e6, 1), 'MB')

def url(im): f = io.BytesIO(); im.save(f, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(f.getvalue()).decode()
def page(b, html, w, h, name, colors=255):
    p = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1); font = lambda n: base64.b64encode(open(f'src/fonts/{n}.woff2', 'rb').read()).decode()
    p.set_content(f"<style>@font-face{{font-family:D;src:url(data:font/woff2;base64,{font('display')})}}@font-face{{font-family:T;src:url(data:font/woff2;base64,{font('body-regular')})}}body{{margin:0;width:{w}px;height:{h}px;background:#030808;color:#effaf6;font:26px T;overflow:hidden;position:relative}}img{{border-radius:34px;box-shadow:0 0 0 2px #1c2f2c}}</style>{html}"); p.wait_for_timeout(300)
    p.screenshot(path=str(OUT / f'{name}.png')); p.close(); 
    if colors: Image.open(OUT / f'{name}.png').convert('RGB').quantize(colors, dither=Image.Dither.NONE).save(OUT / f'{name}.png')
    print(name, round((OUT / f'{name}.png').stat().st_size / 1e6, 2), 'MB')

with sync_playwright() as pw:
    b = pw.chromium.launch()
    shot = {'body': still(b, 'body'), 'teeth': still(b, 'teeth', live=42), 'heart': still(b, 'heart')}
    page(b, f"""<div style="position:absolute;left:80px;top:270px;width:620px"><div style="font:800 156px/.84 D;letter-spacing:-.015em;color:#7de8cd">Particle<br>Body Card</div><p style="margin:36px 0 0;line-height:1.4;font-size:30px;color:#c9dcd6">Your sleep, pulse, steps and brushing, built from 2,600 living particles in Home&nbsp;Assistant.</p></div>
      <img src="{url(shot['body'])}" style="position:absolute;height:618px;left:724px;top:120px"><img src="{url(shot['teeth'])}" style="position:absolute;height:618px;left:1064px;top:190px"><img src="{url(shot['heart'])}" style="position:absolute;height:618px;left:1404px;top:260px">""", 1760, 1000, 'hero', 0)
    names = [('body', 'Whole body', 0), ('sleep', 'Sleep', 0), ('teeth', 'Brushing', .25), ('heart', 'Heart', 0), ('oxygen', 'Oxygen', 0), ('activity', 'Activity', 0), ('watch', 'Watch', 0), ('weight', 'Weight', 0), ('phone', 'Phone', 0), ('steps', 'Steps', 0)]
    page(b, '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:26px;padding:30px">' + ''.join(f'<img src="{url(still(b, v, s))}" style="width:100%">' for v, _, s in names) + '</div>', 1720, 1290, 'views')
    page(b, '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:26px;padding:30px">' + ''.join(f'<img src="{url(still(b, "teeth", **o))}" style="width:100%">' for o in ({'live': 0, 'state': 'selection_menu'}, {'live': 24}, {'live': 58}, {})) + '</div>', 1720, 840, 'guide')
    page(b, '<div style="display:flex;justify-content:center;gap:40px;padding:30px">' + ''.join(f'<img src="{url(still(b, "body", config={"figure": f}))}" style="height:760px">' for f in ('man', 'woman')) + '</div>', 1720, 820, 'figures')
    film(b, 'tour.gif', [('', 26), ("()=>K.open('heart')", 30), ("()=>K.open('steps')", 28), ("()=>K.open('sleep')", 26), ("()=>K.open('activity')", 26), ("()=>K.open('body')", 30)])
    film(b, 'guide.gif', [("()=>K.open('teeth')", 22)] + [(f"""()=>{{const st={{...K.hass.states}},s=(k,v)=>st[k]={{...st[k],state:String(v),last_updated:Math.random()}};s('sensor.brush','running');s('sensor.brush_time',{i});s('sensor.brush_pressure',{str(38 <= i <= 45 or 80 <= i <= 88).lower()}?'high':'normal');K.hass={{...K.hass,states:st}};K.age=99}}""", 3) for i in range(1, 121, 3)] + [('', 14)], state='idle')
