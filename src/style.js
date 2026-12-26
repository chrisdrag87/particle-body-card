import saira400 from './fonts/body-regular.woff2'; import saira600 from './fonts/body-semibold.woff2'; import display from './fonts/display.woff2';
export const GROUND = '#030808';
export const loadFonts = () => { if (document.getElementById('particle-body-fonts')) return; const s = document.createElement('style'); s.id = 'particle-body-fonts'; s.textContent = [['ParticleText', saira400, '400 500'], ['ParticleText', saira600, '600 700'], ['ParticleDisplay', display, '800']].map(([f, u, w]) => `@font-face{font-family:${f};src:url(${u}) format("woff2");font-weight:${w};font-display:swap}`).join(''); document.head.append(s); };
export const CSS = `
:host{display:block;position:relative;height:100%;min-height:600px;color:#effaf6;font-family:ParticleText,system-ui,sans-serif;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;background:${GROUND};border-radius:var(--ha-card-border-radius,12px);overflow:hidden}
*{box-sizing:border-box}h2,h3,p{margin:0}
button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:2px solid #8cf5d6;outline-offset:3px;border-radius:8px}
.root{position:absolute;inset:0;overflow:hidden}
canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;-webkit-mask-image:linear-gradient(#0000,#000 70px);mask-image:linear-gradient(#0000,#000 70px)}
.body,.detail{transition:opacity .35s}.off{opacity:0;visibility:hidden;pointer-events:none!important}.off *{pointer-events:none!important}
.body{position:absolute;left:50%;top:0;width:390px;transform-origin:0 0;pointer-events:none}.body button{pointer-events:auto}
.body svg{position:absolute;left:0;top:0;fill:none;stroke-width:1.2;overflow:visible}
.place{position:absolute;left:20px;top:0;min-height:36px;font-size:16px;color:#ffb469;z-index:2}
.tag{position:absolute;width:100px;min-height:50px}.tag.r{text-align:right}.tag span{display:block;font-size:15px;line-height:1.2;color:#b3ccc5}.tag b{display:block;font-size:27px;font-weight:600;line-height:1.1;letter-spacing:-.01em;white-space:nowrap}
.empty{position:absolute;left:0;right:0;bottom:0;padding:70px 28px 28px;background:linear-gradient(#03080800,${GROUND} 60%);text-align:center;font-size:17px;line-height:1.4;color:#c9dcd6;text-wrap:balance}
.detail{position:absolute;inset:0}.scroll{position:absolute;inset:0;overflow-y:auto;scrollbar-width:none;touch-action:pan-y;-webkit-overflow-scrolling:touch}.scroll::-webkit-scrollbar{display:none}
.air{pointer-events:none}.text{padding:26px 20px 128px;background:linear-gradient(#03080800,#030808e6 70px,${GROUND} 210px)}
h2{font-size:20px;font-weight:600}.big{display:flex;align-items:baseline;gap:10px;margin-top:8px}.big b{font-family:ParticleDisplay,Impact,sans-serif;font-weight:800;font-size:116px;line-height:.86;letter-spacing:-.015em;white-space:nowrap;color:var(--c)}.big span{font-size:20px;white-space:nowrap}.note{margin-top:12px;font-size:17px;line-height:1.35;color:#c9dcd6}
.rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 12px;margin-top:20px}.rows span{display:block;font-size:15px;color:#b3ccc5}.rows strong{display:block;font-size:22px;font-weight:600;line-height:1.2;overflow-wrap:anywhere}
.more{margin-top:28px}.more h3{margin:0 0 12px;font-size:17px;font-weight:600}.line{display:block;width:100%;height:130px;overflow:visible}.axis{display:flex;justify-content:space-between;font-size:14px;color:#b3ccc5;margin-top:6px}
.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;height:158px;align-items:end;text-align:center;font-size:14px;color:#b3ccc5}.week i{display:block;border-radius:7px;background:color-mix(in srgb,var(--c) 38%,#0b1413);margin:5px 0 7px}.week .now i{background:var(--c)}.now{color:#effaf6!important;font-weight:600}
.arcs{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center;font-size:14px;color:#b3ccc5}.arcs svg{display:block;width:100%;max-width:64px;margin:0 auto 4px;fill:none;stroke-width:6;stroke-linecap:round}.foot{margin-top:14px;font-size:15px;line-height:1.4;color:#b3ccc5}
.stages{display:flex;gap:3px;height:20px;margin-bottom:22px}.stages i{border-radius:5px;min-width:4px}
nav{position:absolute;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;padding:22px 16px 16px;display:grid;grid-template-columns:56px 1fr 56px;gap:8px;pointer-events:none;background:linear-gradient(#03080800,${GROUND} 26px)}nav button{pointer-events:auto;height:54px;border-radius:18px;background:#14211f;display:grid;place-items:center;font-size:18px;font-weight:600;transition:transform .12s,background .4s}nav button:active{transform:scale(.96)}
nav .hint{grid-column:1/-1;height:26px;border-radius:13px;background:none;font-size:15px;font-weight:400;color:#c9dcd6;justify-self:center;padding:0 14px}nav .hint:empty,nav .hint.off{display:none}nav .all{background:var(--c);color:#04100d}nav svg{width:20px;height:20px;fill:none;stroke:#effaf6;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
@media(min-width:600px){.text{padding-left:28px;padding-right:28px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;
