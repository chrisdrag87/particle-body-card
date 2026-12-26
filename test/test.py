"""Behaviour tests. Run: python3 test/test.py (needs Playwright with Chromium, and a build in dist/)."""
import re, sys, traceback
from playwright.sync_api import sync_playwright
sys.path.insert(0, 'test')
from shoot import MOCK
VIEWS = 'sleep teeth heart oxygen activity watch weight phone steps home'.split()
BAD = re.compile(r'NaN|undefined|null|Infinity|Invalid|\[object|function')
TESTS = []
def test(f): TESTS.append(f); return f
class Bench:
    def __init__(s, b, w=393, h=760, **kw):
        s.errors = []; s.page = b.new_page(viewport={'width': w, 'height': h}, timezone_id=kw.pop('tz', 'Europe/Oslo'), **kw); s.page.on('pageerror', lambda e: s.errors.append(str(e))); s.page.on('console', lambda m: s.errors.append(m.text) if m.type == 'error' else None)
        s.page.route('**/*', lambda r: r.fulfill(path='dist/particle-body-card.js', content_type='text/javascript') if r.request.url.endswith('.js') else r.fulfill(content_type='text/html', body='<html lang=en><meta charset=utf-8><body style="margin:0"><script type=module src=/c.js></script>'))
        s.page.goto('http://t.test/'); s.page.wait_for_function("()=>customElements.get('particle-body-card')")
    def make(s, **o): s.page.evaluate(MOCK, o); s.wait(150); return s
    def js(s, code, *a): return s.page.evaluate(code, *a)
    def wait(s, ms): s.page.wait_for_timeout(ms)
    def text(s): return s.js("()=>K.shadowRoot.querySelector('.root').innerText")
    def set(s, **kw): s.js("(c)=>{const st={...K.hass.states};for(const k in c){const id=k.includes('.')?k:'sensor.'+k;st[id]={...st[id],state:String(c[k]),last_updated:Math.random(),last_changed:new Date().toISOString()}}K.hass={...K.hass,states:st}}", kw)
    def done(s): s.page.close(); assert not s.errors, s.errors[:3]

@test
def every_view_reads_well_in_both_languages(b):
    for o in ({}, {'lang': 'nb'}, {'android': 1}, {'live': 40}, {'lang': 'de'}):
        p = Bench(b).make(**o)
        for v in ['body', *p.js('()=>K.views')]:
            p.js('v=>K.open(v)', v); p.wait(30); t = p.text(); assert not BAD.search(t), (o, v, t)
        p.done()
@test
def sensors_that_go_away_show_a_dash(b):
    for gone in ('unavailable', 'unknown', ''):
        p = Bench(b).make(); p.js("g=>{const st={};for(const k in K.hass.states)st[k]={...K.hass.states[k],state:g,last_updated:g};K.hass={...K.hass,states:st}}", gone)
        for v in ['body', *VIEWS]: p.js('v=>K.open(v)', v); p.wait(20); t = p.text(); assert not BAD.search(t), (gone, v, t)
        p.done()
@test
def nothing_configured_explains_what_to_do(b):
    p = Bench(b).make(empty=1); assert 'Choose your phone' in p.text(); p.js("()=>{K.open('heart');K.step(1)}"); p.done()
@test
def survives_an_almost_empty_home_assistant(b):
    p = Bench(b); p.js("()=>{const C=customElements.get('particle-body-card');const callWS=async()=>({});for(const h of [{states:{},callWS},{states:{},entities:{},callWS},undefined]){C.getStubConfig(h);if(h){const e=document.createElement('particle-body-card');e.setConfig({phone:'gone',person:'person.gone',toothbrush:'x',steps:'sensor.gone'});e.style.height='600px';e.hass=h;document.body.append(e);e.open('steps')}}}"); p.wait(200); p.done()
@test
def rejects_a_broken_config_with_a_clear_message(b):
    p = Bench(b); r = p.js("()=>[null,'x',{hide:'steps'}].map(c=>{try{document.createElement('particle-body-card').setConfig(c);return 'ok'}catch(e){return e.message}})"); assert r == ['Invalid configuration', 'Invalid configuration', '"hide" must be a list'], r; p.done()
@test
def changing_the_config_changes_the_sensors(b):
    p = Bench(b).make(); p.js("()=>K.setConfig({...K.config,heart_rate:'sensor.alex_phone_resting_heart_rate',hide:['weight']})"); p.wait(80); assert p.js('()=>K.now.heart.big') == '58' and 'weight' not in p.js('()=>K.views'); p.js("()=>K.setConfig({...K.config,height:700,particles:900,flat:true})"); p.wait(100); assert p.js('()=>[K.points.length,Math.round(K.getBoundingClientRect().height)]')[0] == 3600; p.done()
@test
def both_figures_stand_inside_the_picture(b):
    p = Bench(b); r = {}
    for f in ('man', 'woman'): p.make(config={'figure': f}); r[f] = p.js("()=>{const a=K.shape('body'),w=[];for(let i=0;i<K.count;i++){if([...a.slice(i*4,i*4+4)].some(x=>!Number.isFinite(x)))return null;const y=a[i*4+1]/556+.5;if(y>.35&&y<.39&&Math.abs(a[i*4])<50)w.push(Math.abs(a[i*4]))}return Math.max(...w)}")
    assert r['woman'] < r['man'] - 8, r; p.done()
@test
def hiding_the_open_view_goes_back_to_the_body(b):
    p = Bench(b).make(); p.js("()=>{K.open('weight');K.ids={...K.ids};delete K.ids.weight;K.update()}"); assert p.js('()=>K.selected') == 'body'; p.done()
@test
def updates_do_not_replace_the_button_under_your_finger(b):
    p = Bench(b).make(); p.js("()=>window.B=K.shadowRoot.querySelector('.tag[data-v=heart]')"); p.set(alex_phone_heart_rate=99); assert p.js("()=>B.isConnected&&B.lastChild.textContent") == '99'; p.done()
@test
def tapping_a_number_opens_it(b):
    p = Bench(b).make(); p.wait(300)
    for v in VIEWS[:-1]: p.page.locator(f'.tag[data-v={v}]').click(); assert p.js('()=>K.selected') == v; p.page.locator('nav .all').click(); p.wait(400)
    p.page.locator('.place').click(); assert p.js('()=>K.selected') == 'home'; p.page.locator('nav .next').click(); p.page.locator('nav .prev').click(); assert p.js('()=>K.selected') == 'home'; p.done()
@test
def two_cards_do_not_disturb_each_other(b):
    p = Bench(b, 900, 760).make(); p.js("()=>window.A=K"); p.make(live=30); p.js("()=>{A.open('teeth');K.open('teeth')}"); p.wait(300); assert p.js("()=>[A,K].map(c=>[...c.shape('teeth').flag].filter(x=>x===2).length)")[0] > p.js("()=>[A,K].map(c=>[...c.shape('teeth').flag].filter(x=>x===2).length)")[1]; assert p.js("()=>A.shape('body').flag!==K.shape('body').flag"); p.done()
@test
def rests_when_removed_or_out_of_sight_and_wakes_again(b):
    p = Bench(b).make(); p.js("()=>{window.n=0;const f=K.frame.bind(K);K.frame=t=>{n++;f(t)}}"); p.wait(300); assert p.js('()=>n') > 3
    p.js("()=>{K.remove();n=0}"); p.wait(250); assert p.js('()=>n') == 0; p.js("()=>document.body.append(K)"); p.wait(300); assert p.js('()=>n') > 3
    p.js("()=>{const d=document.createElement('div');d.style.height='4000px';K.before(d)}"); p.wait(200); p.js('()=>{n=0}'); p.wait(250); assert p.js('()=>n') == 0; p.done()
@test
def moving_the_card_never_runs_two_loops(b):
    p = Bench(b).make(); p.js("()=>{for(let i=0;i<20;i++){K.remove();document.body.append(K)}window.n=0;const f=K.frame.bind(K);K.frame=t=>{n++;f(t)};window.r=0;const c=()=>{r++;requestAnimationFrame(c)};requestAnimationFrame(c)}"); p.wait(500); n, r = p.js('()=>[n,r]'); assert n <= r + 2, (n, r); p.done()
@test
def brushing_opens_the_guide_and_leads_the_way(b):
    p = Bench(b).make(); p.set(brush='running', brush_time=1); assert p.js('()=>K.selected') == 'teeth'; assert 'Upper left' in p.text()
    for sec, words in ((27, 'upper right is next'), (31, 'Upper right'), (61, 'Lower right'), (95, 'Lower left'), (118, 'Almost there'), (125, 'Brush on')): p.set(brush_time=sec); assert words in p.text(), (sec, p.text())
    p.set(brush_pressure='high', brush_time=126); assert 'lighter' in p.text(); p.done()
@test
def the_guide_stays_away_when_asked(b):
    for c in ({'brush_guide': False}, {'hide': ['teeth']}): p = Bench(b).make(config=c); p.set(brush='running', brush_time=3); assert p.js('()=>K.selected') == 'body'; p.done()
@test
def a_pause_keeps_what_you_have_done(b):
    p = Bench(b).make(); p.set(brush='running', brush_time=1); [p.set(brush_time=i, brush_pressure='high' if i in (10, 11, 12) else 'normal') for i in range(2, 38)]
    p.set(brush='post_brushing_statistics'); assert '0:37' in p.text() and 'Stopped 83' in p.text(), p.text(); p.set(brush='selection_menu'); assert 'Ready' not in p.text(); p.set(brush='running', brush_time=38); assert p.js('()=>[K.pressure.length,K.pressure.filter(x=>x===2).length]') == [38, 3]; p.done()
@test
def a_new_session_starts_clean(b):
    p = Bench(b).make(); p.set(brush='running', brush_time=90); p.set(brush='idle'); p.set(brush='running', brush_time=0); assert p.js('()=>K.pressure.length') == 0 and '0:00' in p.text(); p.done()
@test
def lifting_the_brush_says_ready(b):
    p = Bench(b).make(lang='nb'); p.js("()=>K.open('teeth')"); p.set(brush='selection_menu'); assert 'Klar til å pusse' in p.text(), p.text(); p.set(brush='charging'); assert 'Klar' not in p.text(); p.done()
@test
def opening_halfway_fills_in_from_history(b):
    p = Bench(b); p.js("()=>{}"); p.make(); p.js("""()=>{const now=Date.now()/1e3,h={...K.hass,states:{...K.hass.states}};for(const [k,v] of [['sensor.brush','running'],['sensor.brush_time','40']])h.states[k]={...h.states[k],state:v,last_updated:'z'};const old=h.callWS;h.callWS=async m=>m.type[0]=='r'?old(m):{'sensor.brush_time':[{s:'0',lu:now-41},...Array.from({length:40},(_,i)=>({s:String(i+1),lu:now-39+i}))],'sensor.brush_pressure':[{s:'high',lu:now-39},{s:'normal',lu:now-29}]};const c=K.config;K.remove();const e=document.createElement('particle-body-card');e.setConfig(c);e.style.height='700px';e.hass=h;document.body.append(e);window.K=e}"""); p.wait(300); n, hard = p.js('()=>[K.pressure.length,K.pressure.filter(x=>x===2).length]'); assert n == 40 and 8 <= hard <= 12, (n, hard); p.done()
@test
def keeps_working_when_history_fails(b):
    p = Bench(b).make(); p.js("()=>{K.hass={...K.hass,callWS:()=>Promise.reject(new Error('no recorder'))};K.loaded=0;return K.load()}"); [p.js('v=>K.open(v)', v) for v in VIEWS]; assert not BAD.search(p.text()); p.done()
@test
def twelve_and_twenty_four_hour_clocks(b):
    p = Bench(b).make(); r = p.js("()=>{const at=(f,h)=>{K.hass={...K.hass,locale:{language:'en',time_format:f}};return K.clock(new Date(2026,0,5,h,5))};return [at('12',0),at('24',0),at('12',13),at('24',13)]}"); r = [x.replace('\u202f', ' ') for x in r]; assert r == ['12:05 AM', '00:05', '1:05 PM', '13:05'], r; p.done()
@test
def miles_pounds_hours_and_grams(b):
    p = Bench(b).make(); p.js("""()=>{const st={...K.hass.states},u=(k,s,x)=>{st['sensor.alex_phone_'+k]={...st['sensor.alex_phone_'+k],state:s,last_updated:'q',attributes:{unit_of_measurement:x}}};u('weight','163.6','lb');u('walking_running_distance','5310','m');u('sleep_duration','7.5','h');K.hass={...K.hass,states:st,config:{unit_system:{length:'mi'}}}}"""); r = p.js("()=>[K.now.weight.unit,K.now.steps.rows[0][1],K.now.sleep.big,K.now.shape.weight]"); assert r[0] == 'lb' and '3.3' in r[1] and 'mi' in r[1] and r[2] == '7:30' and .5 < r[3] < .6, r; p.done()
@test
def names_with_html_are_only_text(b):
    p = Bench(b).make(); p.set(**{'person.alex': '<img src=x onerror=alert(1)>'}); p.set(alex_phone_connection_type='<b>x</b>'); [p.js('v=>K.open(v)', v) or p.wait(20) for v in ('home', 'phone')]; assert p.js("()=>K.shadowRoot.querySelectorAll('img').length") == 0 and '<b>x</b>' in p.text(); p.done()
@test
def fits_every_size(b):
    for w, h in ((280, 560), (320, 600), (393, 640), (768, 620), (1400, 640)):
        p = Bench(b, w, h).make(lang='nb')
        for v in ('body', 'teeth', 'steps', 'heart'):
            p.js('v=>K.open(v)', v); p.wait(60); over = p.js("()=>{const w=K.getBoundingClientRect().width,out=[];for(const e of K.shadowRoot.querySelectorAll('.tag,.big,h2,.note,.rows>div,nav button,.week>div,.place')){if(!e.offsetParent||e.closest('.off'))continue;const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>w+1))out.push(e.className+' '+e.textContent.slice(0,20)+' '+Math.round(r.right)+'/'+w)}return out}"); assert not over, (w, h, v, over)
        tags = p.js("()=>{K.open('body');return [...K.shadowRoot.querySelectorAll('.tag')].map(e=>{const r=e.getBoundingClientRect();return [e.classList.contains('r'),r.top,r.bottom,e.dataset.v]})}")
        for side in (True, False): s = sorted([t for t in tags if t[0] == side], key=lambda t: t[1]); assert all(a[2] <= c[1] + 3 for a, c in zip(s, s[1:])), (w, h, s)
        p.done()
@test
def holds_still_with_reduced_motion(b):
    p = Bench(b, reduced_motion='reduce').make(); p.wait(200); p.js("()=>{window.n=0;const f=K.paint.bind(K);K.paint=(...a)=>{n++;f(...a)}}"); p.wait(400); assert p.js('()=>n') <= 1; p.js("()=>K.open('teeth')"); p.wait(200); assert 1 <= p.js('()=>n') <= 4 and p.js('()=>K.solid') == 1; p.done()
@test
def dragging_turns_the_model_and_lets_go(b):
    p = Bench(b).make(); p.js("()=>K.open('teeth')"); p.wait(200); m = p.page.mouse; m.move(200, 150); m.down(); m.move(300, 150, steps=5); assert .5 < p.js('()=>K.spin') < 1.2; m.up(); p.wait(400); assert p.js('()=>K.held') is False; p.done()
@test
def the_editor_has_a_name_for_every_setting(b):
    p = Bench(b); missing = p.js("()=>{const out=[];for(const l of ['en','nb']){document.documentElement.lang=l;const f=customElements.get('particle-body-card').getConfigForm(),walk=a=>a.forEach(s=>{if(s.schema)return walk(s.schema);if(!f.computeLabel(s))out.push(l+' '+s.name)});walk(f.schema)}return out}"); assert not missing, missing; p.done()
@test
def shows_a_map_when_asked(b):
    p = Bench(b); p.js("()=>{customElements.define('fake-map',class extends HTMLElement{});window.loadCardHelpers=async()=>({createCardElement:c=>{const e=document.createElement('fake-map');e.c=c;return e}})}"); p.make(config={'show_map': True}); p.js("()=>K.open('home')"); p.wait(100); assert p.js("()=>K.shadowRoot.querySelector('fake-map').c.type") == 'map'; p.js("()=>{K.open('body');K.open('home')}"); p.wait(100); assert p.js("()=>K.shadowRoot.querySelectorAll('fake-map').length") == 1; p.done()
@test
def suggests_itself_for_health_sensors_only(b):
    p = Bench(b).make(); r = p.js("()=>{const f=customCards.find(c=>c.type==='particle-body-card').getEntitySuggestion;return [f(H,'sensor.alex_phone_heart_rate')?.config.phone,f(H,'sensor.alex_phone_battery_level'),f(H,'light.x')]}"); assert r == ['ph', None, None], r; p.done()
@test
def is_light_enough_for_a_slow_phone(b):
    p = Bench(b, 393, 760, device_scale_factor=2).make(live=50); p.page.context.new_cdp_session(p.page).send('Emulation.setCPUThrottlingRate', {'rate': 4}); worst = {}
    for v in ('body', 'teeth', 'steps'): p.js('v=>K.open(v)', v); p.wait(1500); worst[v] = p.js("()=>{const g=K.shape(K.selected),t=performance.now();for(let i=0;i<20;i++)K.paint(1000+i*16,g);return (performance.now()-t)/20}")
    print('   ms per picture, four times slower machine:', {k: round(x, 1) for k, x in worst.items()}); assert max(worst.values()) < 40, worst; p.done()

if __name__ == '__main__':
    failed = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for t in TESTS:
            try: t(b); print('ok  ', t.__name__.replace('_', ' '))
            except Exception as e: failed += 1; print('FAIL', t.__name__, '-', str(e)[:420] or traceback.format_exc()[-300:])
    print(f'{len(TESTS) - failed} of {len(TESTS)} passed'); sys.exit(failed > 0)
