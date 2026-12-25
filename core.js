// Shared by "בריחה מהשירותים" and "לילה לבן": saved data, screen size, sound, voices, toasts, main loop.
const $ = id => document.getElementById(id), cv = $('c'); ctx = cv.getContext('2d');
const num = n => Math.round(n).toLocaleString('en');
const dayId = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const seeded = s => { s = (s % 2147483646) + 1; for (let i = 0; i < 5; i++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const mixHex = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), x = p(a), y = p(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',') + ')'; };
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let save, saveKey;
function openSave(key, base) { saveKey = key; save = { music: true, voice: true, sfx: true, ...base }; try { Object.assign(save, JSON.parse(localStorage.getItem(key) || '{}')); } catch (e) {} }
const store = () => { try { localStorage.setItem(saveKey, JSON.stringify(save)); } catch (e) {} };

// ---------- screen ----------
let W = 0, H = 0, DPR = 1, T = 0;
const standalone = navigator.standalone === true;
function measure() {
  W = innerWidth; H = innerHeight;
  if (standalone) { const l = Math.max(screen.width, screen.height), m = Math.min(screen.width, screen.height); H = Math.max(H, H > W ? l : m); } // iPhone home-screen apps under-report the height
  document.documentElement.style.setProperty('--H', H + 'px'); DPR = Math.min(2, devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR;
}
addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
addEventListener('scroll', () => scrollTo(0, 0));
document.addEventListener('dblclick', e => e.preventDefault());
/** shows one screen (.ov) and hides the rest; null = none */
function show(id) { for (const o of document.querySelectorAll('.ov')) o.classList.toggle('on', o.id === id); const s = id && $(id).querySelector('.scroll'); if (s) s.scrollTop = 0; }

// ---------- sound ----------
let ac = null, gMusic, gVoice, gSfx, src = null, MUSIC = ''; const buf = {};
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // ignore the iPhone ringer switch
function audio() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const mk = v => { const g = ac.createGain(); g.gain.value = v; g.connect(ac.destination); return g; }; gMusic = mk(0); gVoice = mk(1); gSfx = mk(0.5); loadAll();
  }
  if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
}
['touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, audio, { passive: true }));
const loadSnd = (k, again) => fetch('audio/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => { buf[k] = b; }).catch(() => again ? 0 : new Promise(r => setTimeout(r, 1500)).then(() => loadSnd(k, true)));
async function loadAll() {
  await Promise.all(SFX_FILES.map(k => loadSnd('s-' + k)));
  await loadSnd('m-' + MUSIC); if (buf['m-' + MUSIC]) { const s = ac.createBufferSource(); s.buffer = buf['m-' + MUSIC]; s.loop = true; s.connect(gMusic); s.start(); }
  const ks = Object.keys(CLIPS).map(k => 'v-' + k); while (ks.length) await Promise.all(ks.splice(0, 6).map(k => loadSnd(k)));
}
function play(k, gain = 1, rate = 1, out = gSfx) { if (!ac || !buf[k]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g).connect(out); s.start(); return s; }
const lastFx = {};
/** gap: the same effect is not repeated within this many seconds (crowds would turn into noise) */
const fx = (k, g = 1, r = 1, gap = 0.04) => { if (!save.sfx || T - (lastFx[k] || -9) < gap) return; lastFx[k] = T; play('s-' + k, g, r); };
function tone(a, b, d, type = 'triangle', g = 0.2) { if (!save.sfx || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), n = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); n.gain.setValueAtTime(g, t); n.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(n).connect(gSfx); o.start(t); o.stop(t + d + 0.02); }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

// ---------- voices: lines cut from the episodes, with a bubble ----------
const NAMES = { main: 'המוח', girl: 'מיכל', skeptic: 'הספקן', robot: 'אזעקת החרדה', roach: 'הג׳וק', bossRoach: 'הג׳וקית', beetle: 'החיפושית', ant: 'הנמלה', worm: 'התולעת', mite: 'הקרדית', bossMite: 'הדייר', louse: 'הכינה', tick: 'הקרצייה', germ: 'החיידק', mouse: 'העכבר' };
const FACEK = { mite: 44, ant: 74, germ: 62, beetle: 72, bossMite: 118, bossRoach: 112, rat: 118, bossRat: 118, mouse: 100, worm: 100, scorpion: 118, spider: 92, fly: 78, louse: 72, tick: 66 };
let talk = null, talkQ = [], lastSaid = {};
/** prio 2 = cuts everything, 1 = waits in line, 0 = only when quiet and not heard in the last 25 s */
function say(k, prio = 1) { if (!CLIPS[k]) return; if (prio === 0 && (talk || talkQ.length || T - (lastSaid[k] || -99) < 25)) return; if (prio === 2) hush(); if (talkQ.length > 2) return; talkQ.push(k); }
function hush() { talkQ = []; talk = null; if (src) { try { src.stop(); } catch (e) {} src = null; } $('talk').classList.remove('on'); }
function face(c, who, t, talking, mood) {
  const n = c.canvas.width; withCtx(c, () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, n, n);
    if (CAST[who]) drawBrain({ who, x: n * 0.5, y: n * 0.54, size: n * 1.14, t, talk: talking, face: true, mood: mood || (who === 'main' ? 'annoyed' : who === 'girl' ? 'relieved' : 'suspicious') });
    else if (who === 'robot') { ctx.translate(n / 2, n / 2); ctx.scale(n / 110, n / 110); ell(0, 12, 48, 40); fs(`rgba(239,68,68,${Math.abs(Math.sin(t * 9)) * 0.5})`); rr(-24, -20, 48, 46, 18); fs('#ef4444', INK, 5); rr(-32, 22, 64, 14, 6); fs('#334155', INK, 5); shine(-10, -2, 5, 12, 0.6); }
    else { ctx.translate(n / 2, n / 2); const k = n / (FACEK[who] || 100); ctx.scale(k, k); ctx.rotate(-0.5); if (who === 'worm') ctx.translate(18, 0); if (/rat|mouse/i.test(who)) ctx.translate(-8, 0); ART[who]({ t: t + 0.3, ph: 0 }); }
  });
}
let faceC = null, vol = 0.15;
function voiceStep(dt) {
  if (talk) { talk.t += dt; if (talk.t > talk.dur) { talk = null; if (!talkQ.length) $('talk').classList.remove('on'); } }
  if (!talk && talkQ.length) { const k = talkQ.shift(), c = CLIPS[k]; lastSaid[k] = T; talk = { ...c, t: 0, dur: Math.max(save.voice ? 0 : 1.5, c.dur) + 0.2 }; if (save.voice) src = play('v-' + k, 1, 1, gVoice); $('who').textContent = NAMES[c.who] || ''; $('said').textContent = c.text; $('talk').classList.add('on'); }
  if (talk) face(faceC || (faceC = $('face').getContext('2d')), talk.who, T, talk.t < talk.dur - 0.2);
  if (gMusic) gMusic.gain.setTargetAtTime(save.music && !document.hidden ? (talk && save.voice ? 0.07 : vol) : 0, ac.currentTime, 0.12);
}
const toasts = []; let toastT = 0;
const toast = s => { if (toasts.length < 4) toasts.push(s); };
function toastStep(dt) { if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); } else if (toasts.length) { $('toast').textContent = toasts.shift(); $('toast').classList.add('on'); toastT = 1.7; } }
function toggles() { for (const k of ['music', 'voice', 'sfx']) { const b = $('t-' + k), p = () => b.setAttribute('aria-pressed', save[k]); p(); b.addEventListener('click', () => { save[k] = !save[k]; if (k === 'voice') hush(); store(); p(); }); } }
/** 1/60 s steps, at most 4 per frame, so slow phones slow down instead of jumping */
const manual = { on: false };
function loop(update, draw) {
  let last = 0, acc = 0;
  const f = t => { requestAnimationFrame(f); if (manual.on) return; const d = Math.min(0.1, (t - last) / 1000); last = t; acc += d; let n = 0; while (acc >= 1 / 60 && n++ < 4) { update(1 / 60); acc -= 1 / 60; } if (n >= 4) acc = 0; draw(); };
  requestAnimationFrame(f);
}
const copyText = (s, b) => { const ok = () => { const o = b.textContent; b.textContent = 'הועתק!'; setTimeout(() => b.textContent = o, 1400); }, no = () => { const x = $('copybox'); x.textContent = s; x.hidden = false; }; try { navigator.clipboard.writeText(s).then(ok, no); } catch (e) { no(); } };
