// "בריחה מהשירותים": three-lane endless runner. Rules, level generation, shop, screens.
MUSIC = 'playful';
openSave('gtb-run1', { best: 0, bestDist: 0, coins: 0, total: 0, games: 0, up: {}, own: ['main'], who: 'main', hats: [], hat: '', done: [], stat: {}, daily: {}, seen: {}, taught: false });

// ---------- tables ----------
const POWERS = { magnet: { name: 'מגנט', say: 'girl', about: 'מושך את כל המטבעות' }, shield: { name: 'סיר על הראש', say: 'skeptic', about: 'סופג מכה אחת' }, turbo: { name: 'כפכף טורבו', say: 'right', about: 'מעיף כל מה שבדרך' }, double: { name: 'כפול שתיים', about: 'מכפיל את הניקוד' } };
const PRICES = [150, 400, 900, 1800, 3500], level = k => run && run.mode === 'daily' ? 2 : save.up[k] || 0, lasts = k => (k === 'turbo' ? 3.5 : k === 'shield' ? 14 : 7) + level(k) * (k === 'turbo' ? 0.7 : k === 'shield' ? 5 : 1.6);
const RUNNERS = [['main', 'המוח', 0, 'הגיבור. מפחד מהכול'], ['skeptic', 'הספקן', 1500, 'יוצא לדרך עם סיר'], ['girl', 'מיכל', 4000, '25% יותר מטבעות']];
const HATLIST = [['', 'בלי', 0], ['cone', 'קונוס', 300], ['foil', 'נייר כסף', 700], ['pot', 'סיר', 1200], ['detective', 'בלש', 2500], ['crown', 'כתר', 6000]];
// [text, stat, goal, counted over all runs]
const MISSIONS = [['לאסוף 60 מטבעות בריצה', 'coins', 60], ['לקפוץ 20 פעמים', 'jumps', 20, 1], ['לרוץ 400 מטר', 'dist', 400], ['להחליק 15 פעמים', 'slides', 15, 1], ['5 התחמקויות ברגע האחרון', 'near', 5, 1], ['לאסוף מילה שלמה: חרדה', 'word', 1, 1], ['לרוץ 300 מטר בלי מכה', 'clean', 300], ['לאסוף 3 חיזוקים בריצה', 'power', 3], ['להעיף 10 מכשולים בטורבו', 'smash', 10, 1], ['לאסוף 200 מטבעות בריצה', 'coins', 200], ['להגיע לביוב', 'dist', 1260], ['לקפוץ מעל 25 יצורים', 'bugs', 25, 1], ['לעבור 2 הפסקות חשמל בריצה', 'dark', 2], ['8 התחמקויות בריצה אחת', 'near', 8], ['לרוץ 800 מטר בלי מכה', 'clean', 800], ['לאסוף חרדה פעמיים בריצה', 'word', 2], ['להחליק 80 פעמים', 'slides', 80, 1], ['לרוץ 2,000 מטר', 'dist', 2000], ['להעיף 60 מכשולים בטורבו', 'smash', 60, 1], ['לאסוף 500 מטבעות בריצה', 'coins', 500], ['לשחק באתגר היומי 3 פעמים', 'days', 3, 1], ['לרוץ 3,000 מטר', 'dist', 3000], ['לצבור 100,000 נקודות', 'score', 100000], ['לרוץ 4,000 מטר', 'dist', 4000]];
const activeMis = () => MISSIONS.map((m, i) => i).filter(i => !save.done.includes(i)).slice(0, 3);
const baseMult = () => 1 + Math.floor(save.done.length / 2);
const misNow = i => { const [, k, , all] = MISSIONS[i]; return (all ? (save.stat[k] || 0) : 0) + (run ? run.st[k] || 0 : 0); };
const WORD = ['ח', 'ר', 'ד', 'ה'];

// ---------- a run ----------
let state = 'menu', run = null, bits = [], pops = [], flash = 0, shakeT = 0, slowT = 0;
const speedAt = d => 13 + 15.5 * (1 - Math.exp(-d / 1500)) + Math.min(6, d / 1400);
function begin(mode) {
  const daily = mode === 'daily', rnd_ = seeded(daily ? dayId() : Math.floor(Math.random() * 1e9));
  run = { mode, r: rnd_, r2: seeded(7), /* wall furniture has its own dice, so it never shifts the daily track */ d: 0, v: 9, lane: 0, from: 0, x: 0, y: 0, vy: 0, slide: 0, ph: 0, anx: 0, calm: 0, inv: 0, look: 0, laneAt: -9, magnet: 0, shield: 0, turbo: 0, double: 0, score: 0, coins: 0, objs: [], gen: 26, nextPow: 170, nextLet: 90, letters: 0, room: 0, dark: 0, darkAt: 640, darkEnd: 0, clean: 0, st: {}, t: 0, over: 0, revived: false, combo: 0, comboT: 0, buf: null, side: 6, misDone: [], bot: mode === 'demo' };
  if (mode === 'free' && save.who === 'skeptic') run.shield = lasts('shield');
  if (mode === 'demo') { run.d = Math.floor(Math.random() * 4) * ROOM_LEN + 30; run.gen = run.d + 26; run.nextPow = run.d + 60; run.nextLet = 1e9; run.darkAt = 1e9; run.side = run.d; run.room = Math.floor(run.d / ROOM_LEN); }
  if (mode === 'free' && !save.taught) { run.teach = 0; const f = k => [-1, 0, 1].forEach(l => add({ key: k, lane: l, z: run.gen })); run.gen = 44; add({ key: 'toilet', lane: 0, z: 44 }); add({ key: 'toilet', lane: -1, z: 44 }); run.gen = 74; f('slime'); run.gen = 104; f('laundry'); run.gen = 128; }
  bits = []; pops = []; flash = 0; bendX = bendY = 0; hush(); fill();
}
const add = o => { o.X = o.X === undefined ? o.lane * LANE : o.X; run.objs.push(o); return o; };
const pick = a => a[Math.floor(run.r() * a.length)];
/** builds the corridor ahead: one row of obstacles at a time, always with a way through */
function fill() {
  while (run.gen < run.d + FAR + 14) {
    const z = run.gen, hard = clamp(z / 2600, 0, 1), v = speedAt(z), R = roomAt(z), row = [0, 0, 0], q = run.r(); let last = run.open === undefined ? 0 : run.open;
    // 0 free, 1 jump, 2 slide, 3 go around
    if (q < 0.22 - hard * 0.12) row[Math.floor(run.r() * 3)] = 3;
    else if (q < 0.42) { const o = Math.floor(run.r() * 3); row.forEach((_, i) => { if (i !== o) row[i] = 3; }); }
    else if (q < 0.62) { const o = Math.floor(run.r() * 3); row.forEach((_, i) => row[i] = i === o ? 1 + Math.floor(run.r() * 2) : 3); if (hard < 0.12) row[(o + 1) % 3] = 0; }
    else if (q < 0.76) { const k = 1 + Math.floor(run.r() * 2); row.fill(k); if (run.r() < 0.5) row[Math.floor(run.r() * 3)] = 3; }
    else row.forEach((_, i) => row[i] = Math.floor(run.r() * 4));
    if (row.every(x => x === 3)) row[Math.floor(run.r() * 3)] = 0;
    if (z % ROOM_LEN > ROOM_LEN - 7 || z % ROOM_LEN < 5) row.fill(0);
    const free = [0, 1, 2].filter(i => row[i] !== 3), open = free.sort((a, b) => row[a] - row[b] || Math.abs(a - 1 - last) - Math.abs(b - 1 - last))[0] - 1; run.open = open;
    row.forEach((k, i) => {
      if (!k) return; const lane = i - 1;
      if (k === 1 && run.r() < 0.45) { const kind = pick(R.bugs); add({ kind, lane, z: z + 6, bug: 1, r: 0.62, v: 2.6 + hard * 2.5, hop: run.r() * 6 }); }
      else add({ key: pick(k === 1 ? R.low : k === 2 ? R.high : R.full), lane, z });
    });
    const gap = v * (1.12 - hard * 0.42 - clamp((z - 2600) / 5000, 0, 1) * 0.08) + run.r() * v * 0.32, nz = z + gap;
    // coins lead to the open lane of this row, over a hurdle or under a bar
    if (run.r() < 0.72) { const n = 5 + Math.floor(run.r() * 4), step = 1.7, k = row[open + 1]; for (let i = 0; i < n; i++) { const cz = z + (i - (n - 1) / 2) * step, arc = k === 1 ? Math.max(0, 2.2 - Math.pow((cz - z) / 3.1, 2) * 1.5) : 0; add({ coin: 1, lane: open, z: cz, Y: arc }); } }
    const mid = z + gap * 0.55, l2 = Math.floor(run.r() * 3) - 1;
    if (mid > run.nextPow) { run.nextPow = mid + 210 + run.r() * 110; add({ pow: pick(Object.keys(POWERS)), lane: l2, z: mid }); }
    else if (mid > run.nextLet) { run.nextLet = mid + 120 + run.r() * 70; add({ letter: 1, lane: l2, z: mid }); }
    run.gen = nz;
  }
  while (run.side < run.d + FAR + 8) { const R = roomAt(run.side); for (const s of [-1, 1]) if (run.r2() < 0.8 && run.side % ROOM_LEN > 4) run.objs.push({ deco: R.side[Math.floor(run.r2() * R.side.length)], X: s * (WALLX - 0.42), z: run.side + run.r2() * 2, lane: 9 }); run.side += 9; }
}
function burst(X, Y, z, n, cols, sp = 5) { for (let i = 0; i < n && bits.length < 160; i++) bits.push({ X, Y, z, vx: rnd(-sp, sp), vy: rnd(1, sp * 1.5), vz: rnd(-2, sp), r: rnd(0.06, 0.17), c: cols[i % cols.length], t: rnd(0.35, 0.7) }); }
function pop(s, col = '#ffd23f', size = 1, y = 0.5) { if (pops.length > 3) pops.shift(); pops.push({ s, col, size, t: 0, y: y - pops.length * 0.055, rot: rnd(-0.1, 0.1) }); }
const st = (k, n = 1) => run.st[k] = (run.st[k] || 0) + n;
// the daily challenge is equal for everyone: same track, same power-ups, no character perks, no mission multiplier
const mult = () => (run.mode === 'daily' ? 1 : baseMult()) * (run.double > 0 ? 2 : 1);

function act(a) { // left, right, up, down
  if (state !== 'play' || run.over) return;
  if (a === 'left' || a === 'right') { const n = clamp(run.lane + (a === 'right' ? 1 : -1), -1, 1); if (n === run.lane) { run.bump = a === 'right' ? 1 : -1; tone(150, 90, 0.08, 'square', 0.06); return; } run.from = run.lane; run.lane = n; run.laneAt = run.t; fx('whoosh', 0.35, 1.7); if (run.teach === 0) nextLesson(); }
  if (a === 'up') { if (run.y <= 0.02) jump(); else run.buf = { a, t: 0.16 }; }
  if (a === 'down') { if (run.y > 0.02) { run.vy = -26; run.buf = { a, t: 0.4 }; } else slide(); }
}
function jump() { run.vy = 14.4; run.y = 0.03; run.slide = 0; st('jumps'); tone(260, 620, 0.16, 'triangle', 0.22); if (run.teach === 1) nextLesson(); }
function slide() { run.slide = 0.62; st('slides'); fx('whoosh', 0.45, 0.9); if (run.teach === 2) nextLesson(); }
const LESSONS = ['מחליקים הצידה כדי לעקוף', 'מחליקים למעלה כדי לקפוץ', 'מחליקים למטה כדי לעבור מתחת', ''];
function nextLesson() { run.teach++; if (run.teach > 2) { save.taught = true; store(); pop('תברח!', '#ffd23f', 1.2); } lesson(); }
function lesson() { const s = run && state === 'play' && run.teach !== undefined ? LESSONS[Math.min(3, run.teach)] : ''; $('hint').textContent = s; $('hint').classList.toggle('on', !!s); }

function hit(o) {
  o.gone = 1; const col = o.bug ? [KINDS[o.kind].col, '#fff'] : ['#fff4da', '#d9a064', '#7dd3fc'];
  if (run.turbo > 0) { fly(o); burst(o.X, 1.2, o.z - run.d + PZ, 12, col, 7); run.score += 40 * mult(); st('smash'); fx(o.bug ? 'squish' : 'slap', 0.7, rnd(0.9, 1.2)); if (Math.random() < 0.4) pop(pickA(['פליק!', 'זוז!', 'בום!']), '#fff', 0.9); return; }
  if (run.inv > 0) { fly(o); return; }
  fly(o); burst(o.X, 1, o.z - run.d + PZ, 14, col, 6); shakeT = 0.35; flash = 0.35; buzz(60);
  if (run.shield > 0) { run.shield = 0; run.inv = 1; fx('slap', 0.9, 0.7); tone(900, 300, 0.3, 'square', 0.12); pop('הסיר הציל אותך!', '#7dd3fc'); return; }
  run.anx += run.t < 25 ? 48 : 60; run.calm = 1.6; run.inv = 1.15; run.look = 0.75; run.clean = 0; run.combo = 0; if (run.anx < 100) run.v *= 0.62; fx('thud', 1); fx(o.bug ? 'squish' : 'crunch', 0.7);
  pop(pickA(o.bug ? ['איכס!', 'פיכס!'] : ['אאוץ׳!', 'בום!', 'טראח!']), '#ff6b5e', 1.25);
  if (run.anx >= 100) caught(); else if (!run.bot) say(run.anx > 75 ? 'up90' : run.anx > 55 ? 'up80' : pickA(['lo', 'listen', 'od']), 2);
}
const pickA = a => a[Math.floor(Math.random() * a.length)];
function fly(o) { o.gone = 0; o.fly = 1; o.fx = (o.X - run.x) * 3 + rnd(-3, 3); o.fy = rnd(7, 12); o.Y = o.Y || 0; o.rot = 0; }
function caught() { if (run.bot) { run.anx = 20; return; } run.over = 0.01; run.anx = 100; fx('squeak', 1, 0.6); fx('boom', 0.8); buzz([80, 40, 160]); }
function powerUp(k) { run[k] = lasts(k); st('power'); fx('ding', 0.8); pop(POWERS[k].name + '!', '#fff', 1); burst(run.x, 1.4, PZ, 14, ['#ffd23f', '#fff', '#7dd3fc']); if (!run.bot && POWERS[k].say) say(POWERS[k].say, 0); }

function update(dt) {
  T += dt; voiceStep(dt); toastStep(dt); shakeT = Math.max(0, shakeT - dt); flash = Math.max(0, flash - dt * 1.4);
  if (state === 'pause' || state === 'over' || !run) return;
  if (run.over) { run.over += dt; run.v *= 0.93; run.d += run.v * dt; if (run.over > 1.25) finish(); bitsStep(dt); return; }
  run.t += dt; if (run.bot) bot();
  for (const k in POWERS) if (run[k] > 0) { run[k] -= dt; if (run[k] <= 0 && !run.bot) tone(500, 220, 0.2, 'triangle', 0.12); }
  const goal = speedAt(run.d) * (run.turbo > 0 ? 1.45 : 1) * (run.bot ? 0.85 : 1); run.v += (goal - run.v) * Math.min(1, dt * 1.7);
  const dd = run.v * dt, pd = run.d; run.d += dd; run.ph += dt * (9 + run.v * 0.36); run.score += dd * mult(); run.clean += dd;
  st('dist', dd); run.st.clean = Math.max(run.st.clean || 0, run.clean); run.st.coins = run.coins; run.st.score = run.score;
  // body
  const tx = run.lane * LANE; run.x += clamp(tx - run.x, -LANE / 0.13 * dt, LANE / 0.13 * dt); run.bump = (run.bump || 0) * 0.86;
  if (run.y > 0 || run.vy > 0) { run.vy -= 47 * dt; run.y += run.vy * dt; if (run.y <= 0) { run.y = 0; run.vy = 0; burst(run.x, 0.05, PZ, 5, ['#ffffff88'], 2.5); if (run.buf) { const a = run.buf.a; run.buf = null; a === 'up' ? jump() : slide(); } } }
  if (run.buf) { run.buf.t -= dt; if (run.buf.t <= 0) run.buf = null; } run.slide = Math.max(0, run.slide - dt); run.inv = Math.max(0, run.inv - dt); run.look = Math.max(0, run.look - dt); if (run.calm > 0) run.calm -= dt; else run.anx = Math.max(0, run.anx - dt * 3.6); run.comboT -= dt; if (run.comboT < 0) run.combo = 0;
  camX += (run.x * 0.72 - camX) * Math.min(1, dt * 9); bendX = Math.sin(run.d / 130) * 0.0062 + Math.sin(run.d / 57) * 0.002; bendY = Math.sin(run.d / 95 + 1) * 0.0028;
  // room, blackout
  const rm = Math.floor(run.d / ROOM_LEN); if (rm !== run.room) { run.room = rm; if (!run.bot) { toast(roomAt(run.d).name); fx('ding', 0.5, 0.8); if (rm === 3) say('window', 0); } }
  if (run.d > run.darkAt) { run.darkAt = run.d + 760; run.darkEnd = run.d + 130; if (!run.bot) { pop('הפסקת חשמל!', '#fff', 1); say(pickA(['someone', 'scratch', 'listen']), 0); tone(400, 40, 0.7, 'sawtooth', 0.12); } }
  const wasDark = run.dark > 0.5; run.dark += ((run.d < run.darkEnd ? 1 : 0) - run.dark) * Math.min(1, dt * 4); if (wasDark && run.dark <= 0.5) { st('dark'); if (!run.bot) say('clear1', 0); }
  // things
  for (const o of run.objs) {
    if (o.deco) { if (o.z < run.d - 6) o.gone = 1; continue; }
    if (o.fly) { o.X += o.fx * dt; o.Y += o.fy * dt; o.fy -= 26 * dt; o.z += run.v * 1.25 * dt; o.rot += dt * 9 * Math.sign(o.fx || 1); if (o.Y < -4) o.gone = 1; continue; }
    if (o.v && o.z - run.d < 42) o.z -= o.v * dt;
    const rel = o.z - run.d; if (rel < -5.5) { o.gone = 1; continue; }
    if (o.coin) {
      if (run.magnet > 0 && rel < 13 && rel > -1) { const k = Math.min(1, dt * 11); o.X += (run.x - o.X) * k; o.Y += (run.y + 0.7 - o.Y) * k; o.z -= dt * 13; }
      if (Math.abs(rel) < 0.95 && Math.abs(o.X - run.x) < 1.05 && Math.abs((o.Y || 0) + 0.4 - run.y - 0.8) < 1.5) { o.gone = 1; const v = save.who === 'girl' && run.mode === 'free' ? 1.25 : 1; run.coins += v; run.score += 5 * mult(); run.combo++; run.comboT = 0.7; if (!run.bot) tone(660 * Math.pow(1.0595, Math.min(16, run.combo)), 880 * Math.pow(1.0595, Math.min(16, run.combo)), 0.09, 'sine', 0.16); burst(o.X, (o.Y || 0) + 0.6, PZ, 3, ['#ffe98a', '#fff'], 3); }
      continue;
    }
    if (o.pow || o.letter) { if (Math.abs(rel) < 1 && Math.abs(o.X - run.x) < 1.2 && run.y < 2.4) { o.gone = 1; if (o.pow) powerUp(o.pow); else letter(); } continue; }
    const deep = o.bug ? 0.75 : 0.6, close = Math.abs(o.X - run.x);
    if (Math.abs(rel) < deep && close < 1.32 && !o.hit) {
      const S = o.bug ? null : SPR[o.key], clear = o.bug ? run.y > 0.8 : S.low ? run.y > 0.62 : S.high ? run.slide > 0 && run.y < 0.4 : false;
      if (!clear) { o.hit = 1; if (close > 0.75 && run.lane * LANE !== o.X && run.turbo <= 0) { /* clipped the corner while already leaving: a graze, not a crash */ o.hit = 1; run.anx += run.inv > 0 ? 0 : 14; run.calm = 1.2; run.inv = Math.max(run.inv, 0.5); fx('slap', 0.5, 1.2); pop('שפשוף!', '#ffb27a', 0.85); if (run.anx >= 100) caught(); } else hit(o); if (run.over) return; }
    }
    if (rel < -deep && !o.past) { o.past = 1; if (!o.hit) { if (o.bug && close < 1.3) { st('bugs'); run.score += 20 * mult(); } if (run.t - run.laneAt < 0.3 && run.from === o.lane && close > 1.3) { st('near'); run.score += 50 * mult(); fx('whoosh', 0.7, 1.4); pop('כמעט! +' + 50 * mult(), '#a5f3c4', 0.95); } } }
  }
  run.objs = run.objs.filter(o => !o.gone); fill(); bitsStep(dt); if (!run.bot) missions();
}
function letter() { run.letters++; fx('ding', 0.7, 1 + run.letters * 0.12); pop(WORD[run.letters - 1], '#ffd23f', 1.8); if (run.letters >= 4) { run.letters = 0; run.anx = 0; run.score += 1500 * mult(); run.coins += 50; st('word'); pop('פחות חרדה! +50', '#a5f3c4', 1.15); fx('boom', 0.5, 1.3); flash = 0.4; say('down', 0); burst(run.x, 2, PZ, 30, ['#ffd23f', '#ff6b5e', '#7dd3fc', '#a5f3c4'], 8); } }
function missions() { for (const i of activeMis()) if (misNow(i) >= MISSIONS[i][2]) { save.done.push(i); run.misDone.push(i); toast('משימה הושלמה: ' + MISSIONS[i][0]); fx('ding', 0.9, 1.3); run.coins += 40; } }
function bitsStep(dt) { for (const b of bits) { b.t -= dt; b.vy -= 18 * dt; b.X += b.vx * dt; b.Y += b.vy * dt; b.z += b.vz * dt; if (b.Y < 0) { b.Y = 0; b.vy *= -0.4; } } bits = bits.filter(b => b.t > 0 && b.z > 1.5); for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 0.95); }
/** plays the menu background; also used by the automatic tests */
function bot() {
  const near = run.objs.filter(o => !o.coin && !o.deco && !o.fly && !o.pow && !o.letter && o.z > run.d - 0.8 && o.z - run.d < run.v * 0.85); if (!near.length) return;
  const z0 = near.reduce((a, o) => Math.min(a, o.z), 1e9), row = near.filter(o => o.z < z0 + 4), cost = l => { const o = row.find(q => q.lane === l); return !o ? 0 : o.bug || SPR[o.key].low ? 1 : SPR[o.key].high ? 1.1 : 9; };
  const best = [-1, 0, 1].sort((a, b) => cost(a) + Math.abs(a - run.lane) * 0.4 - cost(b) - Math.abs(b - run.lane) * 0.4)[0], go = a => { const s = state; state = 'play'; act(a); state = s; };
  if (best !== run.lane && run.t - run.laneAt > 0.15) return go(best > run.lane ? 'right' : 'left');
  const o = row.find(q => q.lane === run.lane); if (!o) return; const tt = (o.z - run.d) / (run.v + (o.v || 0)); if ((o.bug || SPR[o.key].low) && tt < 0.25 && run.y <= 0) go('up'); else if (!o.bug && SPR[o.key].high && tt < 0.22 && run.slide <= 0) go('down');
}

// ---------- drawing ----------
function draw() {
  if (!W) return; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); if (!run) return;
  const q = calmMotion ? 0 : shakeT * 26; shakeX = rnd(-q, q); shakeY = rnd(-q, q); const L = [];
  for (const o of run.objs) { const rz = o.z - run.d + PZ; if (rz < 2.2 || rz > FAR) continue; L.push({ rz, draw: () => one(o, rz) }); }
  for (const b of bits) L.push({ rz: b.z, draw: () => { const p = proj(b.X, b.Y, b.z); ell(p.x, p.y, b.r * p.s, b.r * p.s); fs(b.c); } });
  L.push({ rz: PZ - 0.05, draw: hero }); L.sort((a, b) => a.rz - b.rz); drawTrack(run.d, L);
  if (run.dark > 0.02) { const p = proj(run.x, 1.2, PZ + 5), g = ctx.createRadialGradient(p.x, p.y, W * 0.05, p.x, p.y, Math.min(W, H * 0.6) * 0.72); g.addColorStop(0, 'rgba(6,8,20,0)'); g.addColorStop(0.45, `rgba(6,8,20,${run.dark * 0.35})`); g.addColorStop(1, `rgba(6,8,20,${run.dark * 0.93})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (run.turbo > 0 && !calmMotion) { ctx.lineCap = 'round'; const p = proj(0, 2, 30); for (let i = 0; i < 16; i++) { const a = i * 2.4 + Math.floor(T * 20), r = H * (0.32 + (i % 4) * 0.07); line([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, p.x + Math.cos(a) * (r + 90), p.y + Math.sin(a) * (r + 90)], 'rgba(255,255,255,.55)', 3); } }
  if (state !== 'menu') { const lunge = run.over ? clamp(run.over / 0.4, 0, 1) : 0; run.ratA = (run.ratA || 0) + (run.anx / 100 - (run.ratA || 0)) * 0.12; drawRat(Math.max(run.ratA, 0) * (run.over ? 1 : 0.92), W / 2 + (run.x - camX) * F / PZ * 0.7, lunge); }
  for (const p of pops) { const k = Math.min(1, p.t / 0.12), f = Math.min(W, 480) * 0.095 * p.size * (0.4 + 0.6 * k) * (1 + Math.max(0, 0.16 - Math.abs(p.t - 0.14)) * 1.4); ctx.save(); ctx.globalAlpha = clamp((0.95 - p.t) * 4, 0, 1); ctx.translate(W / 2, H * p.y - p.t * 36); ctx.rotate(p.rot); ctx.font = `900 ${f}px Rubik`; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.lineJoin = 'round'; ctx.lineWidth = f * 0.26; ctx.strokeStyle = INK; ctx.strokeText(p.s, 0, 0); ctx.fillStyle = p.col; ctx.fillText(p.s, 0, 0); ctx.restore(); }
  if (flash > 0) { ctx.fillStyle = `rgba(239,68,68,${flash * 0.7})`; ctx.fillRect(0, 0, W, H); }
  if (run.anx > 40 && state === 'play') { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.68); g.addColorStop(0, 'rgba(200,20,20,0)'); g.addColorStop(1, `rgba(200,20,20,${(run.anx - 40) / 100 * (0.6 + 0.3 * Math.sin(T * 9))})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (state === 'menu') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(60,16,30,.62)'); g.addColorStop(0.36, 'rgba(60,16,30,0)'); g.addColorStop(0.6, 'rgba(60,16,30,0)'); g.addColorStop(1, 'rgba(60,16,30,.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  hud();
}
function one(o, rz) {
  if (o.deco) return put(o.deco, o.X, 0, rz, { sx: 0.5, k: 0.86 });
  if (o.coin) { const w = Math.cos(T * 5 + o.z); if (!(o.Y > 0.3)) shadow(o.X, rz, 0.3, 0.2); return put('coin', o.X, (o.Y || 0) + 0.35, rz, { sx: Math.abs(w) < 0.12 ? 0.12 : w }); }
  if (o.pow || o.letter) {
    const y = 0.55 + Math.sin(T * 4) * 0.15; shadow(o.X, rz, 0.6); let p = proj(o.X, y + 0.75, rz); const r = p.s * 1.05; ctx.save(); ctx.translate(p.x, p.y); for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.moveTo(-r * 0.12, 0); ctx.lineTo(0, -r * 1.35); ctx.lineTo(r * 0.12, 0); fs('rgba(255,244,190,.5)'); } ell(0, 0, r, r); fs('rgba(255,255,255,.35)', '#fff', r * 0.08); ctx.restore();
    if (o.pow) return put(o.pow, o.X, y, rz, { rot: Math.sin(T * 3) * 0.15 }); p = proj(o.X, y + 0.75, rz); const f = p.s * 1.5; ctx.font = `900 ${f}px Rubik`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = f * 0.22; ctx.strokeStyle = INK; const c = WORD[Math.min(3, run.letters)]; ctx.strokeText(c, p.x, p.y + f * 0.32); ctx.fillStyle = '#ffd23f'; ctx.fillText(c, p.x, p.y + f * 0.32); return;
  }
  if (o.bug) { const hop = o.fly ? o.Y : Math.abs(Math.sin(run.t * 7 + o.hop)) * 0.28; if (!o.fly) shadow(o.X, rz, 0.7); const p = proj(o.X, hop + o.r, rz), sq = 1 - (0.14 - Math.min(0.14, hop)) * 1; return drawKind(o.kind, p.x, p.y, o.r * p.s, { t: T, ph: o.hop, a: o.rot || Math.sin(run.t * 7 + o.hop) * 0.18, look: Math.PI / 2, dpr: DPR, sx: 2 - sq, sy: sq }); }
  if (!o.fly) { const S = SPR[o.key]; shadow(o.X, rz, S.w * 0.5, S.high ? 0.18 : 0.34); } const sway = SPR[o.key].high && o.key === 'spider' ? Math.sin(T * 3 + o.z) * 0.05 : 0; put(o.key, o.X, o.Y || 0, rz, { rot: o.rot || sway });
}
function hero() {
  const who = run.bot && state === 'menu' ? save.who : save.who, hat = run.shield > 0 ? 'pot' : save.hat; if (run.over > 0.42) return;
  if (run.inv > 0 && run.turbo <= 0 && Math.floor(T * 16) % 2 && !run.over) return;
  shadow(run.x, PZ, 0.85 - run.y * 0.12, 0.34); const p = proj(run.x + (run.bump || 0) * 0.35, run.y, PZ), size = p.s * 2.35, lean = clamp((run.lane * LANE - run.x) * 0.16, -0.3, 0.3);
  if (run.turbo > 0) { ctx.save(); ctx.translate(p.x, p.y + size * 0.03); ctx.scale(size / 120, size / 120); for (let i = 0; i < 3; i++) { ell(rnd(-12, 12), 14 + i * 13, 17 - i * 4, 12); fs(['#fff', '#ffd23f', '#ff8a3d'][i]); } ctx.rotate(Math.PI / 2 + lean); ctx.scale(1.25, 1.35); slipper(); ctx.restore(); }
  if (run.look > 0 || run.over) drawBrain({ who, x: p.x, y: p.y - size * 0.45, size, t: T, mood: 'panicked', walk: run.y <= 0, air: 1, hat, look: { x: 0, y: 10 } });
  else drawBack({ who, x: p.x, y: p.y, size, ph: run.ph, air: run.y > 0.05 || run.turbo > 0, slide: run.slide > 0 && run.y < 0.3, lean, hat });
  if (run.magnet > 0) { ell(p.x, p.y - size * 0.45, size * (0.5 + (T * 1.6 % 1) * 0.5), size * (0.5 + (T * 1.6 % 1) * 0.5)); fs(null, `rgba(239,68,68,${0.6 - (T * 1.6 % 1) * 0.6})`, 4); }
}
const shown = {}; const put_ = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } };
function hud() {
  if (state !== 'play') return; put_('score', num(run.score)); put_('dist', num(run.d) + ' מ׳'); put_('coins', num(Math.floor(run.coins))); put_('mult', 'x' + mult());
  const a = Math.round(run.anx); if (shown.anx !== a) { shown.anx = a; $('anx').style.width = a + '%'; $('anxb').classList.toggle('hot', a > 40); }
  if (shown.let !== run.letters) { shown.let = run.letters; $('word').innerHTML = WORD.map((c, i) => `<b class="${i < run.letters ? 'f' : ''}">${c}</b>`).join(''); }
  const on = Object.keys(POWERS).filter(k => run[k] > 0), key = on.join(); if (shown.pw !== key) { shown.pw = key; $('pw').innerHTML = on.map(k => `<li><canvas width="80" height="80" data-k="${k}"></canvas><span><i id="pw-${k}"></i></span></li>`).join(''); for (const c of $('pw').querySelectorAll('canvas')) icon(c, c.dataset.k); }
  for (const k of on) $('pw-' + k).style.width = clamp(run[k] / lasts(k), 0, 1) * 100 + '%';
}
function icon(c, k) { const S = SPR[k], n = c.width, q = n / (Math.max(S.w, S.h) * 100 + 24); withCtx(c.getContext('2d'), () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, n, n); ctx.translate(n / 2, n / 2 + S.h * 50 * q); ctx.scale(q, q); ctx.lineJoin = 'round'; S.draw(); }); }

// ---------- screens ----------
function menu() {
  state = 'menu'; begin('demo'); show('menu'); $('hud').classList.remove('on'); lesson(); vol = 0.15; toasts.length = 0; const d = save.daily[dayId()];
  $('record').textContent = save.best ? `השיא: ${num(save.best)} נקודות, ${num(save.bestDist)} מטר` : 'החולדה כבר יצאה מהאסלה.'; $('dailyn').textContent = d ? 'היום: ' + num(d) : 'מסלול זהה לכולם'; $('shopn').textContent = num(save.coins) + ' מטבעות'; $('misn').textContent = `ניקוד x${baseMult()}`;
}
function start(mode) { begin(mode); state = 'play'; show(null); $('hud').classList.add('on'); vol = 0.2; for (const k in shown) delete shown[k]; lesson(); fx('splash', 0.8); fx('whoosh', 0.6); say('window', 2); store(); }
function pause() { if (state !== 'play' || run.over) return; state = 'pause'; hush(); vol = 0.08; misList($('pausemis'), activeMis()); show('pause'); }
function finish() {
  state = 'over'; vol = 0.1; $('hud').classList.remove('on'); const d = Math.floor(run.d), s = Math.floor(run.score), rec = s > save.best && run.mode === 'free', day = dayId(), dp = save.daily[day] || 0;
  run.rec = rec; $('overt').textContent = rec && save.games ? 'שיא חדש!' : pickA(['החולדה תפסה אותך.', 'נגמרה הבריחה.', 'עוד חרדה לאוסף!']); $('final').textContent = num(s); $('facts').innerHTML = `${num(d)} מטר<br><span class="coin">+${num(Math.floor(run.coins))}</span>`;
  $('overbest').textContent = run.mode === 'daily' ? `אתגר יומי. הכי טוב היום: ${num(Math.max(s, dp))}` : rec ? '' : `השיא: ${num(save.best)}`; misList($('overmis'), [...run.misDone, ...activeMis()].slice(0, 3));
  const can = !run.revived && run.mode !== 'daily' && save.coins + run.coins >= 100 && d > 200; $('revive').hidden = !can; $('copy').textContent = 'העתקת תוצאה'; $('copybox').hidden = true; show('over'); face($('overpic').getContext('2d'), save.who, T, false, rec ? 'relieved' : 'panicked');
  if (rec) { fx('ding', 1); say('win', 2); } else say(pickA(['rat1', 'protein', 'lo', 'od']), 2);
}
/** coins and records are written once, when the player leaves the result card */
function bank() { if (!run || run.banked || run.bot || run.d < 5) return; run.banked = true; const s = Math.floor(run.score); save.coins += Math.floor(run.coins); save.total += Math.floor(run.coins); save.games++; if (run.mode === 'daily') { save.daily = { [dayId()]: Math.max(s, save.daily[dayId()] || 0) }; if (save.lastDaily !== dayId()) { save.lastDaily = dayId(); st('days'); } } else { save.best = Math.max(save.best, s); save.bestDist = Math.max(save.bestDist, Math.floor(run.d)); } for (const [, k, , all] of MISSIONS) if (all && run.st[k]) { save.stat[k] = (save.stat[k] || 0) + run.st[k]; run.st[k] = 0; } store(); }
function revive() { run.coins -= 100; run.revived = true; run.over = 0; run.anx = 0; run.inv = 2.5; run.v = 9; run.y = run.vy = 0; run.objs = run.objs.filter(o => o.deco || o.coin || o.z > run.d + 18); state = 'play'; show(null); $('hud').classList.add('on'); vol = 0.2; hush(); say('girl', 2); burst(run.x, 1, PZ, 24, ['#fff', '#a5f3c4', '#ffd23f'], 7); }
function misList(ul, ids) { ul.innerHTML = ids.map(i => { const g = MISSIONS[i][2], ok = save.done.includes(i), v = ok ? g : Math.min(g, misNow(i)); return `<li><i style="width:${v / g * 100}%"></i><span>${MISSIONS[i][0]}</span><b dir="ltr">${ok ? '✓' : num(v) + ' / ' + num(g)}</b></li>`; }).join(''); }
function missionsPage() { run = null; $('misinfo').textContent = `כל שתי משימות מעלות את מכפיל הניקוד לתמיד. עכשיו: x${baseMult()}`; misList($('mislist'), [...activeMis(), ...save.done.slice().reverse()]); begin('demo'); show('mispage'); }
function shop() {
  $('purse').textContent = num(save.coins); show('shop');
  $('runners').innerHTML = RUNNERS.map(([k, n, c, a]) => { const own = save.own.includes(k); return `<button data-r="${k}" aria-pressed="${save.who === k}" class="${own || save.coins >= c ? '' : 'no'}"><canvas width="170" height="170"></canvas><b>${n}</b><small>${a}</small>${own ? '' : `<span class="coin">${num(c)}</span>`}</button>`; }).join('');
  $('hatlist').innerHTML = HATLIST.map(([k, n, c]) => { const own = !k || save.hats.includes(k); return `<button data-h="${k}" aria-pressed="${save.hat === k}" class="${own || save.coins >= c ? '' : 'no'}"><canvas width="170" height="170"></canvas><b>${n}</b>${own ? '' : `<span class="coin">${num(c)}</span>`}</button>`; }).join('');
  $('ups').innerHTML = Object.entries(POWERS).map(([k, p]) => { const l = save.up[k] || 0, c = PRICES[l]; return `<li class="row"><canvas width="120" height="120" data-k="${k}"></canvas><div><b>${p.name}</b><p>${p.about}</p><div class="pips">${PRICES.map((_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</div></div><button data-u="${k}" ${c && save.coins >= c ? '' : 'disabled'}>${c ? `<span class="coin">${num(c)}</span>` : 'מלא'}</button></li>`; }).join('');
  const brain = (c, who, hat) => withCtx(c.getContext('2d'), () => drawBrain({ who, x: 85, y: 98, size: 140, t: 1, mood: 'annoyed', hat }));
  $('runners').querySelectorAll('button').forEach(b => brain(b.firstChild, b.dataset.r, '')); $('hatlist').querySelectorAll('button').forEach(b => brain(b.firstChild, save.who, b.dataset.h)); $('ups').querySelectorAll('canvas').forEach(c => icon(c, c.dataset.k));
}
function buy(cost, done) { if (save.coins < cost) { toast(`חסרים ${num(cost - save.coins)} מטבעות`); fx('thud', 0.4); return; } save.coins -= cost; done(); fx('ding', 0.8); store(); keepScroll(shop); }
const keepScroll = f => { const s = $('shop').querySelector('.scroll'), y = s.scrollTop; f(); s.scrollTop = y; };
$('shop').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { r, h, u } = b.dataset; if (r) { const c = RUNNERS.find(x => x[0] === r)[2]; if (save.own.includes(r)) { save.who = r; store(); keepScroll(shop); fx('pop', 0.6); } else buy(c, () => { save.own.push(r); save.who = r; }); } if (h !== undefined) { const c = HATLIST.find(x => x[0] === h)[2]; if (!h || save.hats.includes(h)) { save.hat = h; store(); keepScroll(shop); fx('pop', 0.6); } else buy(c, () => { save.hats.push(h); save.hat = h; }); } if (u) buy(PRICES[save.up[u] || 0], () => save.up[u] = (save.up[u] || 0) + 1); });

const on = (id, f) => $(id).addEventListener('click', () => { fx('pop', 0.5); f(); });
on('go', () => start('free')); on('daily', () => start('daily')); on('shopb', shop); on('shopx', menu); on('misb', missionsPage); on('misx', menu); on('pauseb', pause); on('resume', () => { state = 'play'; vol = 0.2; show(null); });
on('restart', () => { const m = run.mode; bank(); start(m); }); on('quit', () => { bank(); menu(); }); on('again', () => { const m = run.mode; bank(); start(m); }); on('home', () => { bank(); menu(); }); on('revive', revive);
$('copy').addEventListener('click', () => copyText(`בריחה מהשירותים${run.mode === 'daily' ? ' - אתגר יומי' : ''}: ${num(run.score)} נקודות, ${num(run.d)} מטר. מי עוקף?`, $('copy')));
toggles();

// ---------- input: a swipe counts the moment it is long enough, no need to lift the finger ----------
let p0 = null;
cv.addEventListener('pointerdown', e => { p0 = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener('pointermove', e => { if (!p0 || e.pointerId !== p0.id) return; const x = e.clientX - p0.x, y = e.clientY - p0.y; if (Math.max(Math.abs(x), Math.abs(y)) < 22) return; act(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y < 0 ? 'up' : 'down'); p0 = { x: 1e9, y: 1e9, id: -1 }; });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => p0 = null);
addEventListener('keydown', e => { const a = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'up', a: 'left', d: 'right', w: 'up', s: 'down' }[e.key]; if (e.key === 'Escape' || e.key === 'p') return state === 'pause' ? $('resume').click() : pause(); if (a && state === 'play') { e.preventDefault(); if (!e.repeat) act(a); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (state === 'over') { bank(); $('revive').hidden = true; } if (ac) ac.suspend(); } else if (ac) ac.resume().catch(() => {}); });
function fit() { measure(); setView(); for (const k in cache) delete cache[k]; draw(); }
addEventListener('resize', fit); measure(); setView(); menu(); draw(); loop(update, draw);
document.fonts && document.fonts.ready.then(draw);
if (!location.hostname.endsWith('github.io')) window.dev = { manual, update, draw, act, start, menu, bot, get run() { return run; }, get state() { return state; }, set state(s) { state = s; }, SPR, ROOMS, save, speedAt };
try { if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
