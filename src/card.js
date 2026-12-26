import { BODY, buildShape } from './shapes.js';
import { FIELDS, findEntities, guessConfig, isHealthSensor } from './entities.js';
import { drawTeeth } from './teeth.js';
import { pick } from './i18n.js';
import { CSS, GROUND, loadFonts } from './style.js';

/* id: colour, side of the body, label height, and where the line lands (shares of body height) */
const VIEWS = {
  sleep: ['#b0a0ff', 'l', -.045, -.016, .045], teeth: ['#4fe8ff', 'l', .115, -.014, .094], heart: ['#ff5f6d', 'r', .1, .03, .255], oxygen: ['#7fd0ff', 'l', .29, -.045, .285],
  activity: ['#b0ff4a', 'l', .47, -.163, .475], watch: ['#ff9be0', 'r', .345, .163, .475], weight: ['#f3f0e6', 'l', .65, -.035, .42], phone: ['#5dffa0', 'r', .62, .06, .56], steps: ['#ffd21f', 'r', .87, .066, .965], home: ['#ff9d45']
};
const NEEDS = { sleep: 'sleep', teeth: 'brush_time', heart: 'heart_rate', oxygen: 'oxygen', activity: 'active_energy', watch: 'watch_battery', weight: 'weight', phone: 'phone_battery', steps: 'steps' };
/* slow turning: speed, width, tilt */
const SWAY = { body: [.55, .55, 0], steps: [.5, .3, .3], activity: [.5, .4, .12], phone: [.55, .5, .1], watch: [.5, .45, .06], heart: [.5, .7, 0], sleep: [.35, .5, .08], teeth: [.4, .42, 0], oxygen: [.4, .45, 0], weight: [.4, .35, 0], home: [.45, .5, .22] };
const REST = { steps: -.4, home: .5 }, RED = '#ff6a5c', BRUSH_GOAL = 120;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const daysAgo = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; }, day = t => new Date(t).toDateString(), share = (a, b) => b ? Math.min(1, (a || 0) / b) : 0;
const mmss = m => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}`;
const rgbOf = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

class ParticleBodyCard extends HTMLElement {
  static getStubConfig(hass) { return guessConfig(hass); }
  static getConfigForm() {
    const T = pick('auto', document.documentElement.lang), device = integration => ({ device: { filter: { integration } } });
    return {
      schema: [
        { name: 'phone', selector: device('mobile_app') }, { name: 'person', selector: { entity: { filter: { domain: 'person' } } } }, { name: 'figure', default: 'man', selector: { select: { mode: 'dropdown', options: ['man', 'woman'].map(value => ({ value, label: T.editor[value] })) } } }, { name: 'watch', selector: device('mobile_app') }, { name: 'toothbrush', selector: device('oralb') },
        { name: 'hide', selector: { select: { multiple: true, options: Object.keys(VIEWS).map(value => ({ value, label: T.names[value] })) } } }, { name: 'show_map', selector: { boolean: {} } }, { name: 'brush_guide', default: true, selector: { boolean: {} } },
        { name: 'look', type: 'expandable', flatten: true, title: T.editor.look, schema: [{ name: 'language', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: 'Auto' }, { value: 'en', label: 'English' }, { value: 'nb', label: 'Norsk' }] } } }, { name: 'height', selector: { number: { min: 480, max: 1200, step: 10, mode: 'box' } } }, { name: 'particles', selector: { number: { min: 800, max: 4000, step: 100, mode: 'slider' } } }, { name: 'flat', selector: { boolean: {} } }] },
        { name: 'sensors', type: 'expandable', flatten: true, title: T.editor.sensors, schema: FIELDS.map(name => ({ name, selector: { entity: { filter: { domain: 'sensor' } } } })) }
      ],
      computeLabel: s => T.editor[s.name] || T.fields[s.name], computeHelper: s => T.editor.help[s.name]
    };
  }
  getCardSize() { return Math.ceil((this.config?.height || 600) / 50); }
  getGridOptions() { return { columns: 12, rows: 11, min_rows: 9, min_columns: 6 }; }

  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    if (config.hide && !Array.isArray(config.hide)) throw new Error('"hide" must be a list');
    this.config = config; this.count = Math.min(4000, Math.max(800, Math.round(+config.particles || 2600))); this.signature = ''; this.ids = null; this.views = []; this.layout = ''; this.loaded = 0; this.selected = 'body'; this.shapes = {}; this.keys = {}; this.points = null; this.extra = null;
    this.history = { steps: {}, heart: [], nights: {}, weight: [], brushings: [] }; this.pressure = []; this.brushing = this.waiting = null; this.stopped = 0; this.lean = 0; this.tint = [125, 232, 205]; this.beat = 0; this.still = this.solid = this.age = 0; this.spin = 0; this.zoom = this.middle = undefined;
    loadFonts(); if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); this.draw(); if (this.isConnected) { this.observe(); this.measure(); } if (this._hass) this.hass = this._hass;
  }

  /* ---- reading Home Assistant ---- */
  state(field) { return this._hass?.states[field.includes('.') ? field : this.ids[field]]; }
  text(field) { const v = this.ids[field] && this.state(field)?.state; return v && !['unknown', 'unavailable'].includes(v) ? v : null; }
  num(field) { const v = parseFloat(this.text(field)); return Number.isFinite(v) ? v : null; }
  unit(field) { return this.state(field)?.attributes.unit_of_measurement || ''; }
  minutes(field) { return this.toMinutes(field, this.num(field)); }
  toMinutes(field, v) { return v == null ? null : v * ({ h: 60, s: 1 / 60, ms: 1 / 6e4, d: 1440 }[this.unit(field)] || 1); }
  changed(field) { const t = this.state(field)?.last_changed; return t ? Date.parse(t) : null; }
  /* ---- writing numbers and times the way the person has chosen ---- */
  get norsk() { return this.T === pick('nb'); }
  get locale() { return this.norsk ? 'nb-NO' : this._hass?.locale?.language || 'en'; } // numbers follow the person
  get words() { const l = this._hass?.locale?.language || ''; return this.norsk ? 'nb-NO' : /^en/.test(l) ? l : 'en-GB'; } // days and months follow the text
  fmt(v, unit = '', digits = 0) { return v == null ? null : v.toLocaleString(this.locale, { maximumFractionDigits: digits }) + (unit ? (unit === '%' && /^en/.test(this.locale) ? '' : '\u00a0') + unit : ''); }
  get hour12() { const f = this._hass?.locale?.time_format; return f === '12' || (f !== '24' && !!new Intl.DateTimeFormat(f === 'system' ? undefined : this._hass?.locale?.language || this.locale, { hour: 'numeric' }).resolvedOptions().hour12); }
  clock(t) { return new Date(t).toLocaleTimeString(this.words, { hour: this.hour12 ? 'numeric' : '2-digit', minute: '2-digit', hour12: this.hour12 }); }
  digits() { const d = new Date(), h = this.hour12 ? d.getHours() % 12 || 12 : d.getHours(); return String(h).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0'); }
  when(t) { const n = Math.round((daysAgo(0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? this.clock(t) : n === 1 ? this.T.yesterday(this.clock(t)) : n < 7 ? `${this.weekday(t)} ${this.clock(t)}` : this.date(t); }
  weekday(t, style = 'long') { return new Date(t).toLocaleDateString(this.words, { weekday: style }).replace('.', ''); }
  date(t) { return new Date(t).toLocaleDateString(this.words, { day: 'numeric', month: 'long' }); }
  span(m) { return m == null || !m ? null : m >= 60 ? `${Math.floor(m / 60)}\u00a0${this.norsk ? 't' : 'h'} ${Math.round(m % 60)}\u00a0min` : `${Math.round(m)}\u00a0min`; }

  set hass(hass) {
    this._hass = hass; if (!this.config) return; if (this.extra) this.extra.hass = hass;
    if (hass.entities !== this.registry || !this.ids || (this.config.toothbrush && !this.ids.brush_time && Date.now() - this.searched > 1e4)) { this.searched = Date.now(); this.registry = hass.entities; this.ids = findEntities(hass, this.config); this.signature = ''; }
    const T = pick(this.config.language, hass.locale?.language || hass.language); if (T !== this.T) { this.T = T; this.signature = ''; }
    const signature = [...Object.values(this.ids), this.config.person].map(e => hass.states[e]?.last_updated).join() + new Date().getDate(); if (signature === this.signature) return;
    const first = !this.signature; this.signature = signature; if (this.ids.brush_time) this.followBrush(first); this.update(); if (this.jump) { this.jump = false; this.open('teeth'); } if (first || Date.now() - (this.loaded || 0) > 6e4) this.load();
  }
  get hass() { return this._hass; }
  /* The toothbrush counts seconds and tells if you press too hard. It does not know where in the mouth it is,
     so the card leads and you follow: the lit tooth is the one to brush now. */
  followBrush(first) {
    const state = this.text('brush_state'), on = state === 'running', was = this.brushing, n = on ? Math.min(600, this.num('brush_time') || 0) : 0, p = this.text('brush_pressure') === 'high' ? 2 : 1;
    if (on) { if (n < this.pressure.length - 2) this.pressure = []; for (let i = this.pressure.length; i < n; i++) this.pressure[i] = p; if (p === 2 && n) this.pressure[n - 1] = 2; }
    this.brushing = on; this.waiting = state === 'selection_menu' && Date.now() - this.stopped > 18e4; // lifted from the charger, not just put down
    if (was && !on) { this.stopped = Date.now(); this.waiting = false; const s = [...this.pressure]; if (s.length > 2) { const last = this.history.brushings.at(-1); if (last && last.live) this.history.brushings.pop(); this.history.brushings.push({ t: Date.now(), length: s.length, seconds: s, good: this.goodShare(s), live: true }); } setTimeout(() => this.load(), 4000); }
    if (on && !was && !first && this.selected === 'body' && this.config.brush_guide !== false && !(this.config.hide || []).includes('teeth')) this.jump = true;
  }
  goodShare(seconds) { return seconds.length ? Math.round(100 * seconds.filter(x => x === 1).length / seconds.length) : null; }
  async load() {
    if (this.loading || !this._hass || !this.isConnected) return; this.loading = true; this.loaded = Date.now(); const I = this.ids, from = daysAgo(6), ask = m => this._hass.callWS(m).catch(() => ({})), ms = x => typeof x === 'number' ? x : Date.parse(x), ids = [I.heart_rate, I.sleep, I.brush_time, I.brush_pressure].filter(Boolean);
    try {
      const [steps, weight, raw] = await Promise.all([
        I.steps ? ask({ type: 'recorder/statistics_during_period', start_time: from.toISOString(), statistic_ids: [I.steps], period: 'day', types: ['change', 'max'] }) : {},
        I.weight ? ask({ type: 'recorder/statistics_during_period', start_time: daysAgo(60).toISOString(), statistic_ids: [I.weight], period: 'day', types: ['mean'] }) : {},
        ids.length ? ask({ type: 'history/history_during_period', start_time: from.toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }) : {}]);
      const rows = id => (raw[id] || []).map(r => [(r.lc ?? r.lu) * 1e3, r.s]), numbers = id => rows(id).map(r => [r[0], parseFloat(r[1])]).filter(r => Number.isFinite(r[1]) && r[0] > +from + 1500), H = { steps: {}, nights: {}, heart: [], weight: [], brushings: [] };
      for (const r of steps[I.steps] || []) H.steps[day(ms(r.start))] = r.change ?? r.max ?? 0;
      for (const r of weight[I.weight] || []) if (r.mean) H.weight.push([ms(r.start), r.mean]);
      for (const [t, v] of numbers(I.sleep)) H.nights[day(t)] = this.toMinutes('sleep', v);
      H.heart = numbers(I.heart_rate).filter(r => r[0] >= +daysAgo(0)); if (I.brush_time) H.brushings = this.sessions(rows(I.brush_time), rows(I.brush_pressure), +from); this.history = H;
      if (this.brushing) { const s = H.brushings.at(-1); if (s && Date.now() - s.t < 3e4) s.seconds.forEach((v, i) => { if (i < this.pressure.length) this.pressure[i] = v; }); } this.update(); // opened halfway: fill in what we missed
    } finally { this.loading = false; }
  }
  /* The toothbrush only reports seconds and pressure. A session is an unbroken count upwards. */
  sessions(time, pressure, from) {
    const all = []; let now = null; for (const [t, s] of time) { const n = parseInt(s); if (!(n > 0) || t < from + 1500) { if (n === 0) now = null; continue; } const last = now?.at(-1); if (!last || n < last[1] || t - last[0] > 3e5) all.push(now = []); now.push([t, n]); }
    const hard = (a, b) => { let m = 0; pressure.forEach(([t, s], i) => { if (s === 'high') m += Math.max(0, Math.min(b, pressure[i + 1]?.[0] ?? b) - Math.max(a, t)); }); return m; };
    return all.filter(s => s.length > 2).map(s => { const seconds = []; for (const [t, n] of s) { const v = hard(t - 1e3, t) > 500 ? 2 : 1; for (let i = seconds.length; i < n; i++) seconds[i] = v; } return { t: s.at(-1)[0], length: s.at(-1)[1], seconds, good: this.goodShare(seconds) }; });
  }

  /* ---- what every view says ---- */
  read() {
    const T = this.T, I = this.ids, n = f => this.num(f), F = (v, u, d) => this.fmt(v, u, d), H = this.history, metric = this._hass.config?.unit_system?.length !== 'mi', person = this.config.person && this._hass.states[this.config.person];
    const week = [...Array(7)].map((_, i) => i === 6 ? n('steps') || 0 : H.steps[day(daysAgo(6 - i))] || 0), past = week.slice(0, 6).filter(Boolean), average = past.length ? past.reduce((a, b) => a + b, 0) / past.length : 0, best = week.indexOf(Math.max(...week));
    const move = n('active_energy'), goal = n('move_goal'), exercise = n('exercise') ?? (I.exercise_goal ? 0 : null), stand = n('stand'), of = (a, b) => a == null ? null : b ? `${F(a)} / ${F(b)}` : F(a), energy = this.unit('active_energy') || 'kcal';
    const grams = this.unit('weight') === 'g', kilos = v => v == null ? null : grams ? v / 1000 : v, weightUnit = grams ? 'kg' : this.unit('weight') || 'kg', weight = kilos(n('weight')), since = days => { const old = H.weight.filter(r => r[0] <= Date.now() - days * 864e5).pop(), d = old && weight != null ? weight - kilos(old[1]) : null; return d == null ? null : (d > 0 ? '+' : '') + F(d, weightUnit, 1); };
    let distance = n('distance'), dUnit = this.unit('distance') || 'km'; if (distance != null && dUnit === 'm') { distance /= metric ? 1000 : 1609.34; dUnit = metric ? 'km' : 'mi'; }
    const sleep = this.minutes('sleep') || null, phone = n('phone_battery'), watch = n('watch_battery'), power = f => { const s = (this.text(f) || '').toLowerCase().replace(/_/g, ' '); return !s ? null : s === 'full' ? T.full : s === 'charging' ? T.charging : /not charging|discharging/.test(s) ? T.notCharging : null; };
    const place = !person ? null : person.state === 'home' ? T.home : person.state === 'not_home' ? T.away : person.state, net = this.text('network'), network = net && (T.networks[net] || net), address = (this.text('address') || '').split('\n').filter(Boolean).slice(0, 2).join(', ');
    const on = this.brushing, ready = !on && this.waiting, guide = on || ready, session = H.brushings.at(-1), brushed = on ? this.pressure.length : ready ? 0 : session?.length ?? 0, seconds = on ? this.pressure : ready ? [] : session?.seconds || [], hard = on && this.text('brush_pressure') === 'high', good = I.brush_pressure ? this.goodShare(seconds) : null, left = BRUSH_GOAL - brushed, tooHard = good != null && good < 70, quarter = Math.min(3, Math.floor(brushed / 30)), turn = 30 - brushed % 30;
    const at = f => this.changed(f) ? this.when(this.changed(f)) : '';
    const out = {
      bpm: n('heart_rate'), hard, place: person ? T.since(place, this.when(Date.parse(person.last_changed))) : '',
      shape: { woman: this.config.figure === 'woman', week, rings: [share(move, goal || 500), share(exercise, n('exercise_goal') || 30), share(stand, n('stand_goal') || 12)], sleep, phone: phone ?? 0, watch: watch ?? 0, clock: this.digits(), weight: (weight || 0) / (/lb|st/.test(weightUnit) ? 290 : 130), home: person?.state === 'home', brushed, pressure: seconds, guide: guide && left > 0 },
      sleep: { big: sleep ? mmss(sleep) : null, title: T.sleepTitle, unit: sleep ? T.hours : T.noSleep, note: sleep ? (sleep >= 420 ? T.sleepGood : T.sleepShort) : T.sleepNone, rows: [[T.deep, this.span(this.minutes('sleep_deep'))], [T.rem, this.span(this.minutes('sleep_rem'))], [T.light, this.span(this.minutes('sleep_light'))]] },
      teeth: {
        big: brushed || guide ? mmss(brushed) : null, unit: T.of2, title: ready ? T.ready : on ? (left > 0 ? T.zones[quarter] : T.brushing) : session ? T.teethTitle(this.when(session.t)) : T.teethPlain,
        note: ready ? T.readyNote : on ? (hard ? T.lighter : left <= 0 ? T.extra : turn <= 4 ? (quarter < 3 ? T.soon(T.zones[quarter + 1]) : T.soonDone) : T.ways[quarter]) : !brushed ? T.teethNone : [left > 5 ? T.teethShort(left) : tooHard ? '' : T.teethDone, tooHard ? T.teethHard : ''].filter(Boolean).join(' '),
        rows: on && left > 0 ? [[T.upNext, quarter < 3 ? T.zones[quarter + 1] : T.finish], [T.switchIn, `${turn}\u00a0s`], [T.pressure, F(good, '%')]] : [[T.program, T.modes[this.text('brush_mode')]], [T.pressure, F(good, '%')], [T.battery, F(n('brush_battery'), '%')]]
      },
      heart: { big: F(n('heart_rate')), title: T.heartTitle, unit: T.bpm, note: n('heart_rate') == null ? T.noReading : T.heartNote(at('heart_rate')), rows: [[T.resting, F(n('resting_heart_rate'))], [T.variability, F(n('heart_rate_variability'), 'ms')], [T.fitness, F(n('vo2_max'), '', 1)]] },
      oxygen: { big: F(n('oxygen'), '%'), title: T.oxygenTitle, unit: '', note: n('oxygen') == null ? T.noReading : T.measured(at('oxygen')), rows: [[T.resting, F(n('resting_heart_rate'))], [T.fitness, F(n('vo2_max'), '', 1)], [T.breathing, F(n('respiratory_rate'), T.perMin)]] },
      activity: { big: F(move), title: T.activityTitle, unit: goal ? T.of(F(goal), energy) : energy, note: goal && move != null ? (move >= goal ? T.goalReached : T.goalLeft(F(goal - move), energy)) : '', rows: [[T.move, of(move, goal)], [T.exercise, of(exercise, n('exercise_goal'))], [T.stand, of(stand, n('stand_goal'))]] },
      weight: { big: F(weight, '', 1), title: T.weightTitle, unit: weightUnit, note: weight == null ? T.noReading : T.weightNote(at('weight')), rows: [[T.lastWeek, since(7)], [T.last30, since(30)]] },
      watch: { big: F(watch, '%'), title: T.watchTitle, unit: T.left, note: '', rows: [[T.power, power('watch_battery_state')], [T.heartTitle, F(n('heart_rate'))]] },
      phone: { big: F(phone, '%'), title: T.phoneTitle, unit: T.left, note: '', rows: [[T.power, power('phone_battery_state')], [T.network, network]] },
      steps: { big: F(n('steps')), title: T.stepsTitle, unit: '', note: average ? T.stepsNote(F(average)) : T.stepsNoteEmpty, rows: [[T.distance, F(distance, dUnit, 1)], [T.floors, F(n('floors'))], [T.best(best === 6 ? T.today : this.weekday(daysAgo(6 - best))), week[best] ? F(week[best]) : null]] },
      home: { big: person ? this.clock(person.last_changed) : null, title: person ? T.since(place, '').trim() : '', unit: '', note: address, rows: [[T.place, place], [T.network, network]] }
    };
    this.views = Object.keys(VIEWS).filter(v => !(this.config.hide || []).includes(v) && (v === 'home' ? !!person : !!I[NEEDS[v]])); return out;
  }

  /* ---- the page ---- */
  draw() {
    const r = this.shadowRoot, arrow = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`, c = this.config;
    r.innerHTML = `<style>${CSS}${c.height ? `:host{height:${+c.height}px;min-height:0}` : ''}${c.flat ? ':host{border-radius:0}' : ''}</style><div class="root"><canvas aria-hidden="true"></canvas><div class="body"><button class="place"></button><svg aria-hidden="true"></svg><div class="tags"></div></div><p class="empty off"></p><div class="detail off"><div class="scroll"><div class="air"></div><div class="text"><h2></h2><div class="big"><b></b><span></span></div><p class="note"></p><div class="rows"></div><div class="more"></div></div></div><nav><button class="hint"></button><button class="prev">${arrow('M12.5 4L6.5 10l6 6')}</button><button class="all"></button><button class="next">${arrow('M7.5 4l6 6-6 6')}</button></nav></div></div>`;
    const q = this.q = s => r.querySelector(s); this.canvas = q('canvas'); this.ctx = this.canvas.getContext('2d'); this.shown = '';
    q('.place').onclick = () => this.open('home'); q('.prev').onclick = () => this.step(-1); q('.next').onclick = () => this.step(1); q('.all').onclick = () => this.open('body');
    const scroll = q('.scroll'), hint = q('.hint'); hint.onclick = () => scroll.scrollTo({ top: q('.more').offsetTop - 40, behavior: 'smooth' }); scroll.addEventListener('scroll', () => hint.classList.toggle('off', scroll.scrollTop > 24), { passive: true });
    // Touch the body to push the particles aside; drag sideways in the other views to turn the model.
    const root = q('.root'); let from = null;
    root.addEventListener('pointerdown', e => { from = e.clientX; this.point(e); }); root.addEventListener('pointermove', e => { this.point(e); if (from != null && this.selected !== 'body') { this.held = true; this.spin = Math.max(-2.6, Math.min(2.6, this.spin + (e.clientX - from) / 120)); from = e.clientX; } });
    for (const x of ['pointerup', 'pointerleave', 'pointercancel']) root.addEventListener(x, () => { from = this.finger = null; this.held = false; this.still = 0; });
  }
  point(e) { this.still = 0; if (this.selected !== 'body') return; const b = this.q('.root').getBoundingClientRect(); this.finger = [e.clientX - b.left, e.clientY - b.top]; }
  connectedCallback() {
    this.calm = matchMedia('(prefers-reduced-motion: reduce)'); if (!this.config) return; this.observe(); this.measure(); if (this._hass && Date.now() - (this.loaded || 0) > 6e4) this.load();
  }
  disconnectedCallback() { cancelAnimationFrame(this.raf); this.resize?.disconnect(); this.seen?.disconnect(); }
  observe() {
    this.disconnectedCallback(); this.calm ||= matchMedia('(prefers-reduced-motion: reduce)'); this.last = this.rest = 0; const root = this.q('.root'); this.resize = new ResizeObserver(() => this.measure()); this.resize.observe(root);
    const loop = t => { this.raf = requestAnimationFrame(loop); this.frame(t); }; this.seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(this.raf); if (e.isIntersecting) this.raf = requestAnimationFrame(loop); }); this.seen.observe(root);
  }
  measure() {
    const root = this.q('.root'), w = root.clientWidth, h = root.clientHeight; if (!w || !h) return; const s = this.scale = Math.min(w / 390, h / 560), V = this.tall = h / s, d = this.dpr = Math.min(2, devicePixelRatio || 1); this.wide = w; this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(h * d);
    const top = 52, H = this.bodyH = Math.min(660, V - top - 34); this.bodyY = top + (V - top - 34 - H) / 2; this.zoom ??= H / BODY; const box = this.q('.body'); box.style.transform = `scale(${s}) translateX(-195px)`; box.style.height = V + 'px'; this.q('.air').style.height = Math.round(h * .445) + 'px'; this.still = 0; this.tags();
  }
  tags() {
    if (!this.now || !this.bodyH) return; const H = this.bodyH, Y = this.bodyY, T = this.T, box = this.q('.tags'), layout = [this.views, H, Y, this.norsk, this.config.figure].join('|');
    if (layout !== this.layout) {
      this.layout = layout; let lines = '';
      box.innerHTML = this.views.filter(v => VIEWS[v][1]).map(v => { const [color, side, at, px, py] = VIEWS[v], L = side === 'l', y = Math.max(34, Y + at * H), edge = T.names[v].length * 7.3 + 8, x = L ? 20 + edge : 370 - edge, ax = 195 + px * H, ay = Y + py * H; lines += `<path d="M${x} ${y + 9}h${L ? 10 : -10}L${ax} ${ay}" stroke="${color}" opacity=".6"/><circle cx="${ax}" cy="${ay}" r="3.5" fill="${color}"/>`; return `<button class="tag ${side}" data-v="${v}" style="top:${y}px;${L ? 'left' : 'right'}:20px"><span>${T.names[v]}</span><b style="color:${color}"></b></button>`; }).join('');
      const svg = this.q('.body svg'); svg.setAttribute('width', 390); svg.setAttribute('height', this.tall); svg.innerHTML = lines; box.querySelectorAll('.tag').forEach(b => { b.onclick = () => this.open(b.dataset.v); });
    }
    box.querySelectorAll('.tag').forEach(b => { b.lastChild.textContent = this.now[b.dataset.v].big ?? '\u2013'; });
  }
  step(d) { const i = this.views.indexOf(this.selected); this.open(this.views[(i + d + this.views.length) % this.views.length]); }
  open(view) {
    if (view === this.selected || (view !== 'body' && !this.views.includes(view))) return; this.selected = view; this.finger = null; this.still = this.solid = this.age = 0; this.spin = 0; this.extra = null; this.shown = '';
    if (this.speed && !this.calm.matches) for (let i = 0; i < this.count; i++) { const a = i * 2.39996, k = 5 + (i % 23) * .55; this.speed[i * 3] += Math.cos(a) * k; this.speed[i * 3 + 1] += Math.sin(a) * k * .8; this.speed[i * 3 + 2] += Math.sin(a * 1.7) * k * 1.4; }
    const q = this.q, body = view === 'body'; navigator.vibrate?.(8); q('.body').classList.toggle('off', !body); q('.detail').classList.toggle('off', body);
    if (!body) { q('.more').innerHTML = ''; q('.scroll').scrollTop = 0; q('.hint').textContent = ''; q('.hint').classList.remove('off'); } this.update();
  }
  update() {
    if (!this._hass || !this.ids) return; const D = this.now = this.read(), q = this.q, T = this.T, S = D.shape, v = this.selected;
    const keys = { teeth: S.brushed + S.pressure.join('') + S.guide, steps: S.week.join(), activity: S.rings.map(x => x.toFixed(2)).join(), sleep: '' + S.sleep, phone: '' + S.phone, watch: S.clock + S.watch, weight: '' + S.weight, home: '' + S.home };
    for (const k of ['body', ...Object.keys(VIEWS)]) { const key = keys[k] || '1'; if (this.keys[k] !== key) { this.keys[k] = key; this.shapes[k] = null; } }
    if (!this.points) { this.points = Float32Array.from(this.shape('body')); this.speed = new Float32Array(this.count * 3); if (!this.calm?.matches) for (let i = 0; i < this.count; i++) { this.points[i * 4] *= 2.6; this.points[i * 4 + 1] = this.points[i * 4 + 1] * .3 + 330; this.points[i * 4 + 2] *= 3; } }
    this.still = 0; q('.place').textContent = this.views.includes('home') ? D.place : ''; q('.empty').textContent = T.empty; q('.empty').classList.toggle('off', this.views.length > 0); this.tags(); q('.all').textContent = T.wholeBody; q('.prev').setAttribute('aria-label', T.previous); q('.next').setAttribute('aria-label', T.next);
    if (v !== 'body' && !this.views.includes(v)) return this.open('body'); if (v === 'body') return; const x = D[v], big = x.big ?? '–'; q('.detail').style.setProperty('--c', v === 'teeth' && D.hard ? RED : VIEWS[v][0]); q('h2').textContent = x.title; q('.big b').textContent = big; q('.big b').style.fontSize = big.length > 7 ? '72px' : big.length > 5 ? '96px' : ''; q('.big span').textContent = x.unit; q('.note').textContent = x.note;
    q('.rows').innerHTML = x.rows.filter(r => r[1] != null && r[1] !== '').map(([a, b]) => `<div><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`).join(''); this.more(v);
  }
  /* ---- the graphs below ---- */
  put(html, hint) { if (this.shown === html) return; this.shown = html; this.q('.more').innerHTML = html; this.q('.hint').textContent = html ? hint : ''; }
  weekBars(values, label) { const max = Math.max(1, ...values); return `<div class="week">${values.map((x, i) => `<div class="${i === 6 ? 'now' : ''}">${x ? esc(label(x)) : ''}<i style="height:${Math.max(4, 100 * x / max)}px"></i>${this.weekday(daysAgo(6 - i), 'short').slice(0, 3)}</div>`).join('')}</div>`; }
  line(P, x0, x1, gap) { const v = P.map(p => p[1]), lo = Math.min(...v), hi = Math.max(...v), m = Math.max(.6, (hi - lo) * .15), X = t => 340 * (t - x0) / (x1 - x0), Y = y => 126 - 122 * (y - lo + m) / (hi - lo + 2 * m); let d = '', f = 0; for (const [t, y] of P) { d += `${f && t - f < gap ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(y).toFixed(1)}`; f = t; } const e = P[P.length - 1]; return `<svg class="line" viewBox="0 0 340 130" preserveAspectRatio="none" aria-hidden="true">${[0, 85, 170, 255, 340].map(x => `<path d="M${x} 0V130" stroke="#1d2c2a" vector-effect="non-scaling-stroke"/>`).join('')}<path d="${d}" fill="none" stroke="var(--c)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M${X(e[0])} ${Y(e[1])}h.01" stroke="var(--c)" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`; }
  async more(v) {
    const H = this.history, T = this.T, F = (x, d) => this.fmt(x, '', d);
    if (v === 'home') {
      if (this.extra || this.fetching || !(this.config.show_map || this.config.map_card)) return; this.fetching = true;
      try { const h = await window.loadCardHelpers(), card = h.createCardElement(this.config.map_card || { type: 'map', entities: [this.config.person], default_zoom: 15, theme_mode: 'dark', aspect_ratio: '1:1' }); if (this.selected !== v) return; card.hass = this._hass; const box = this.q('.more'); box.innerHTML = `<h3>${T.onMap}</h3>`; box.append(card); this.extra = card; this.q('.hint').textContent = T.seeMap; } catch (e) { console.warn('particle-body-card', e); } finally { this.fetching = false; } return;
    }
    if (v === 'heart' && H.heart.length > 1) { const x = H.heart.map(r => r[1]), hour = h => this.hour12 ? new Date(2020, 0, 1, h).toLocaleTimeString(this.words, { hour: 'numeric', hour12: true }) : String(h).padStart(2, '0'); return this.put(`<h3>${T.heartToday}</h3>${this.line(H.heart, +daysAgo(0), +daysAgo(0) + 864e5, 54e5)}<div class="axis">${[0, 6, 12, 18, 24].map(h => `<span>${hour(h)}</span>`).join('')}</div><div class="axis"><span>${T.lowest(F(Math.min(...x)))}</span><span>${T.highest(F(Math.max(...x)))}</span></div>`, T.seeHeart); }
    if (v === 'steps') return this.put(`<h3>${T.week}</h3>${this.weekBars(this.now.shape.week, x => F(x))}`, T.seeWeek);
    if (v === 'weight' && H.weight.length > 2) { const g = this.unit('weight') === 'g' ? 1000 : 1, a = H.weight[0], b = H.weight[H.weight.length - 1], u = g > 1 ? 'kg' : this.unit('weight'); return this.put(`<h3>${T.sinceDate(this.date(a[0]))}</h3>${this.line(H.weight.map(r => [r[0], r[1] / g]), a[0], b[0], 9e12)}<div class="axis"><span>${this.fmt(a[1] / g, u, 1)}</span><span>${this.fmt(b[1] / g, u, 1)}</span></div>`, T.seeWeight); }
    if (v === 'sleep') { const parts = [['sleep_deep', '#5b78e6'], ['sleep_rem', '#a683ea'], ['sleep_light', '#57b8d0'], ['sleep_awake', '#f4bd5c']].map(([f, c]) => [this.minutes(f) || 0, c]).filter(p => p[0]), nights = [...Array(7)].map((_, i) => H.nights[day(daysAgo(6 - i))] || 0); return this.put((parts.length ? `<h3>${T.stages}</h3><div class="stages">${parts.map(p => `<i style="flex:${p[0]};background:${p[1]}"></i>`).join('')}</div>` : '') + (nights.some(Boolean) ? `<h3>${T.nights}</h3>${this.weekBars(nights, mmss)}` : ''), T.seeNights); }
    if (v === 'teeth' && H.brushings.length) { const arc = (d, evening) => { const b = H.brushings.filter(s => { const t = new Date(s.t); return day(t) === day(d) && (t.getHours() >= 14) === evening; }).sort((a, b) => b.length - a.length)[0], path = evening ? 'M34 23A12 12 0 0 1 10 23' : 'M10 19A12 12 0 0 1 34 19'; return `<path d="${path}" stroke="#1d2f2f"/>${b ? `<path d="${path}" stroke="${b.good < 70 ? RED : 'var(--c)'}" stroke-dasharray="${(Math.min(1, b.length / 115) * 37.7).toFixed(1)} 99"/>` : ''}`; };
      return this.put(`<h3>${T.week}</h3><div class="arcs">${[...Array(7)].map((_, i) => { const d = daysAgo(6 - i); return `<div class="${i === 6 ? 'now' : ''}"><svg viewBox="0 0 44 42" aria-hidden="true">${arc(d, false)}${arc(d, true)}</svg>${this.weekday(d, 'short').slice(0, 3)}</div>`; }).join('')}</div><p class="foot">${T.arcs}</p>`, T.seeTeeth); }
    this.put('', '');
  }

  /* ---- the particles ---- */
  shape(v) { return this.shapes[v] ||= buildShape(v, this.now.shape, this.count); }
  frame(t) {
    if (!this.points || !this.wide || !this.now || document.hidden) return; if (this.selected === 'watch' && this.now.shape.clock !== this.digits()) this.update();
    if (this.still > 150 && !this.finger && !this.held && t - this.last < 30) return; // settled: half the frame rate
    const dt = Math.min(60, t - (this.last || t)), body = this.selected === 'body', zoom = body ? this.bodyH / BODY : Math.min(1.1, this.tall / 740), middle = body ? this.bodyY + this.bodyH / 2 : this.tall * .245, goal = this.shape(this.selected), P = this.points, S = this.speed; this.last = t; this.middle ??= middle;
    if (this.calm.matches) { if (this.still > 1 && !this.held) return; P.set(goal); this.zoom = zoom; this.middle = middle; this.still++; return this.paint(0, goal); }
    this.beat = (this.beat + dt / 6e4 * (this.now.bpm || 65)) % 1; if (!this.held) this.spin *= .985; this.rest += dt; let k = Math.min(4, Math.round(this.rest / 16.7)); this.rest -= k * 16.7;
    for (; k > 0; k--) { this.zoom += (zoom - this.zoom) * .07; this.middle += (middle - this.middle) * .07; for (let i = 0; i < this.count; i++) { const f = .009 + (i % 19) * .0014; for (let j = 0; j < 3; j++) { const a = i * 3 + j, b = i * 4 + j; S[a] = (S[a] + (goal[b] - P[b]) * f) * .87; P[b] += S[a]; } P[i * 4 + 3] += (goal[i * 4 + 3] - P[i * 4 + 3]) * .05; } this.still++; this.age++; } this.paint(t, goal);
  }
  paint(t, goal) {
    const c = this.ctx, v = this.selected, body = v === 'body', teeth = v === 'teeth', to = rgbOf(body ? '#7de8cd' : VIEWS[v][0]); this.tint = this.tint.map((x, i) => x + (to[i] - x) * (t ? .07 : 1)); const rgb = this.tint.map(Math.round), G = this.zoom, Y0 = this.middle, V = this.tall, W = this.wide / this.scale, X0 = W / 2;
    const guide = teeth && this.now.shape.guide, side = guide ? Math.sin((this.now.shape.brushed % 60 / 60 - .5) * Math.PI) * (this.now.shape.brushed < 60 ? 1 : -1) : 0; this.lean += (-side * .5 - this.lean) * (t ? .04 : 1);
    const [speed, width, tilt] = SWAY[v], turn = this.lean + Math.sin(t / 1500 * speed) * width * (guide ? .2 : 1) * (1 - Math.min(1, Math.abs(this.spin))) + (REST[v] || 0) + this.spin, ca = Math.cos(turn), sa = Math.sin(turn), cb = Math.cos(tilt), sb = Math.sin(tilt), beat = t ? Math.exp(-this.beat * 8) + .55 * Math.exp(-(((this.beat - .24) * 10) ** 2)) : .4, swell = v === 'heart' ? 1 + .09 * beat : v === 'oxygen' ? 1 + .045 * Math.sin(t / 4200 * Math.PI * 2) : 1;
    const q = this.dpr * this.scale; c.setTransform(q, 0, 0, q, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = GROUND; c.fillRect(0, 0, W + 1, V + 1); const glow = c.createRadialGradient(X0, Y0, 10, X0, Y0, body ? 300 : 210); glow.addColorStop(0, `rgba(${rgb},${body ? .1 : .2 * swell})`); glow.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = glow; c.fillRect(0, 0, W, V); 
    const solid = this.solid = teeth ? (t ? Math.min(1, this.solid + (this.age > 45 ? .035 : 0)) : 1) : 0, project = p => { const x = p[0] * ca + p[2] * sa, z1 = p[2] * ca - p[0] * sa, y = p[1] * cb - z1 * sb, z = z1 * cb + p[1] * sb, f = G * 560 / (560 - z); return [X0 + x * f, Y0 + y * f, x, y, z]; }, mouth = solid ? [...Array(28)].map(() => [[], [], [], []]) : null;
    if (!solid) c.globalCompositeOperation = 'lighter';
    const layers = [[], [], [], []], blood = [], brush = [], red = [[], []], scan = body && t ? (t / 3400 % 1.5 - .75) * BODY : 9999, P = this.points, finger = this.finger && [this.finger[0] / this.scale, this.finger[1] / this.scale], live = teeth && t && this.brushing, now = this.now.shape.brushed;
    for (let i = 0; i < this.count; i++) {
      const flag = goal.flag[i], heart = body && flag === 1, s = heart ? 1 + .28 * beat : swell, cx = heart ? 10 : 0, cy = heart ? -132 : 0, x0 = cx + (P[i * 4] - cx) * s, y0 = cy + (P[i * 4 + 1] - cy) * s, z0 = P[i * 4 + 2] * (heart ? 1 : swell), x = x0 * ca + z0 * sa, z1 = z0 * ca - x0 * sa, y = y0 * cb - z1 * sb, z = z1 * cb + y0 * sb, f = G * 560 / (560 - Math.min(400, z)); let X = X0 + x * f, Y = Y0 + y * f;
      if (finger) { const dx = X - finger[0], dy = Y - finger[1], d = dx * dx + dy * dy; if (d < 3000) { const l = Math.sqrt(d) || 1, k = (54.8 - l) * .55; X += dx / l * k; Y += dy / l * k; } }
      if (live && (flag === 1 || Math.abs(goal.second[i] - now) < 2.2)) { X += Math.sin(t * .05 + i) * 1.3; Y += Math.cos(t * .047 + i * 2) * 1.3; }
      let l = P[i * 4 + 3] * (.45 + .75 * (z + 110) / 220); if (Math.abs(y0 - scan) < 7) l = 1.2; const r = (l > 1 ? 1.7 : l > .5 ? 1.3 : 1.05) * f;
      if (heart) blood.push(X, Y, r * 1.15); else if (teeth && flag === 1) brush.push(X, Y, r); else if (mouth) { const F = goal.face, n = i * 3; if (F[n + 2] * ca - F[n] * sa > 0) mouth[goal.tooth[i]][flag === 2 ? (l > .6 ? 3 : 2) : l > .6 ? 1 : 0].push(X, Y, r * .8); else if (solid < .6) layers[0].push(X, Y, r); } else if (teeth && flag === 2) red[l > .6 ? 1 : 0].push(X, Y, r); else layers[l > 1 ? 3 : l > .6 ? 2 : l > .3 ? 1 : 0].push(X, Y, r);
    }
    const dots = (Q, style) => { c.fillStyle = style; c.beginPath(); for (let i = 0; i < Q.length; i += 3) { c.moveTo(Q[i] + Q[i + 2], Q[i + 1]); c.arc(Q[i], Q[i + 1], Q[i + 2], 0, 6.3); } c.fill(); };
    if (mouth) { const white = `rgb(${rgb.map(x => Math.round(x + (255 - x) * .5))})`; drawTeeth(c, project, rgb, this.now.shape, solid, k => { const [a, b, d, e] = mouth[k]; dots(a, `rgba(${rgb},.55)`); dots(b, white); dots(d, 'rgba(255,106,92,.7)'); dots(e, '#ffc2ba'); }, goal.brush, t); }
    layers.forEach((Q, k) => dots(Q, k === 3 ? `rgb(${rgb.map(x => Math.round(x + (255 - x) * .55))})` : `rgba(${rgb},${[.3, .58, .88][k]})`));
    if (teeth) { dots(red[0], 'rgba(255,106,92,.55)'); dots(red[1], '#ff7a6c'); dots(brush, 'rgba(239,250,246,.75)'); }
    if (blood.length) { const X = X0 + (10 * ca + 30 * sa) * G, Y = Y0 - 132 * G, h = c.createRadialGradient(X, Y, 0, X, Y, 34 + 22 * beat); h.addColorStop(0, `rgba(255,80,95,${.35 + .5 * beat})`); h.addColorStop(1, 'rgba(255,80,95,0)'); c.fillStyle = h; c.fillRect(X - 70, Y - 70, 140, 140); dots(blood, '#ff6b78'); }
  }
}

if (!customElements.get('particle-body-card')) {
  customElements.define('particle-body-card', ParticleBodyCard);
  (window.customCards ||= []).push({ type: 'particle-body-card', name: 'Particle Body Card', description: 'Your body, sleep, steps and brushing as living particles', preview: true, documentationURL: 'https://github.com/chrisdrag87/particle-body-card', getEntitySuggestion: (hass, id) => { const phone = isHealthSensor(hass, id); return phone ? { config: { type: 'custom:particle-body-card', ...guessConfig(hass), phone } } : null; } });
  console.info(`%c particle-body-card %c ${VERSION} `, 'background:#7de8cd;color:#030808', 'background:#14211f;color:#effaf6');
}
