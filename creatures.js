// The 11 creatures of the jar, smallest to biggest. Each is a full disc of radius 100 (legs, ears and hair may poke out a little).
// body() is cached as a sprite; eyes and gloss are drawn live, so they can look around and stay lit from the top.
const RADII = [15, 20, 26, 33, 39, 47, 55, 64, 77, 92, 110];
const disc = (a, b, c) => { const g = ctx.createRadialGradient(-25, -35, 10, 0, 0, 104); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, c); ell(0, 0, 97, 97); fs(g, INK, 7); };
const inDisc = fn => { ctx.save(); ell(0, 0, 93, 93); ctx.clip(); fn(); ctx.restore(); };
const rays = (n, r0, r1, col, lw, off = 0) => { ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = off + i / n * TAU; line([Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1], col, lw); } };
const mouth = (d, col = INK, lw = 7) => svg(d, col, lw);
const fangs = (y, w, h, col = '#fff') => { for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * w - 9, y); ctx.lineTo(s * w, y + h); ctx.lineTo(s * w + 9, y); ctx.closePath(); fs(col, INK, 4.5); } };
const KINDS = [
  { key: 'mite', name: 'קרדית', eyes: [[-26, 2, 19], [26, 2, 19]], say: 'pillow1', col: '#f0d9a0', from: 'הכרית',
    tip: 'ציפית? כביסה כל שבוע, שישים מעלות.', tip2: 'ועל הכרית כיסוי עם רוכסן נגד קרדית.',
    body() { rays(8, 80, 114, INK, 15, 0.39); rays(8, 80, 111, '#c79f5c', 7, 0.39); disc('#fff3cf', '#f0d9a0', '#cfa863'); ell(0, -56, 36, 17); fs('rgba(150,100,45,.35)'); ell(0, 62, 24, 9); fs('rgba(150,100,45,.3)'); mouth('M-16 36 Q0 52 16 36'); } },
  { key: 'ant', name: 'נמלה', eyes: [[-30, -4, 22], [30, -4, 22]], say: 'ants2', col: '#9c2f2f', from: 'השביל במטבח',
    tip: 'לא מרססים. שמים פיתיון נמלים ליד השביל, והן לוקחות אותו למלכה.', tip2: 'את השביל מנגבים במים וסבון. הריח נמחק והן הולכות לאיבוד.',
    body() { ctx.lineCap = 'round'; for (const s of [-1, 1]) { line([s * 28, -84, s * 46, -112, s * 70, -106], INK, 15); line([s * 28, -84, s * 46, -112, s * 70, -106], '#7a2323', 7); } disc('#d95a4e', '#9c2f2f', '#5f1719'); ell(0, -62, 44, 16); fs('rgba(255,190,170,.22)'); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 34, 42); ctx.quadraticCurveTo(s * 40, 76, s * 6, 72); ctx.quadraticCurveTo(s * 22, 60, s * 14, 44); ctx.closePath(); fs('#f7c873', INK, 5.5); } } },
  { key: 'beetle', name: 'חיפושית תבלינים', eyes: [[-27, -40, 19], [27, -40, 19]], say: 'paprika3', col: '#f2752b', from: 'צנצנת הפפריקה',
    tip: 'תבלינים אדומים עוברים למקרר. שם הן לא מתרבות.', tip2: 'שופכים כפית על צלחת לבנה. גרגיר שזז? לפח.',
    body() { disc('#ffb155', '#f2752b', '#b5440f'); inDisc(() => { ell(0, -92, 104, 80); fs('#5b2413', INK, 7); line([0, -12, 0, 100], INK, 7); for (const [x, y] of [[-46, 24], [46, 24], [-24, 60], [24, 60], [-66, 50], [66, 50]]) { ell(x, y, 8, 8); fs('#8c330d'); } }); mouth('M-11 -19 Q0 -28 11 -19', '#ffd9a8', 6); } },
  { key: 'germ', name: 'חיידק אסלה', eyes: [[0, -8, 38]], say: 'germ1', col: '#93cf2b', from: 'מברשת השיניים',
    tip: 'את המברשת שומרים זקופה, שתתייבש באוויר.', tip2: 'ומקרצפים את האסלה עם חומר חיטוי.',
    body() { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, x = Math.cos(a) * 100, y = Math.sin(a) * 100; ell(x, y, 13, 13); fs('#b9ea55', INK, 6); } disc('#dcf77e', '#93cf2b', '#56860f'); for (const [x, y, r] of [[-60, -34, 10], [62, 20, 12], [-50, 48, 8], [40, -62, 8]]) { ell(x, y, r, r); fs('rgba(60,95,5,.4)'); } ctx.beginPath(); ctx.moveTo(-26, 48); ctx.quadraticCurveTo(0, 82, 26, 48); ctx.closePath(); fs(INK, INK, 6); rr(-9, 48, 15, 11, 3); fs('#fff'); } },
  { key: 'fly', name: 'זבוב ניקוז', eyes: [], say: 'fly2', col: '#2b8c98', from: 'הניקוז במקלחת',
    tip: 'סלוטייפ על פתח הניקוז, ללילה. בבוקר יש עליו זבובים? מצאתם את הקן.', tip2: 'אקונומיקה עוברת מעל הריר. מברשת לצינור, ומשפשפים.',
    body() { disc('#6cc7cf', '#2b8c98', '#11525c'); inDisc(() => { for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 60, 58); ctx.rotate(s * 0.7); ell(0, 0, 32, 54); fs('rgba(230,250,255,.75)', INK, 5); line([0, -40, 0, 44], 'rgba(26,16,20,.35)', 3); ctx.restore(); } }); for (const s of [-1, 1]) { ell(s * 40, -22, 37, 42, s * 0.2); fs('#e23b3b', INK, 6.5); ctx.save(); ctx.clip(); for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { ell(s * 40 + i * 13 + (j % 2) * 6, -22 + j * 12, 4, 4); fs('rgba(110,8,16,.5)'); } ctx.restore(); ell(s * 40 - 10, -40, 11, 7, -0.5); fs('rgba(255,255,255,.75)'); } line([0, 30, 0, 52], INK, 11); ell(0, 60, 15, 8); fs('#11525c', INK, 5); } },
  { key: 'worm', name: 'תולעת סושי', eyes: [[-20, -6, 17], [20, -6, 17]], say: 'larva1', col: '#f79bb0', from: 'הדג הנא',
    tip: 'דג פרא לנא? רק אם הוקפא. הקפאה עמוקה הורגת את התולעת.', tip2: 'שואלים במסעדה אם הדג הוקפא. נעלבו? גם זאת תשובה.',
    body() { disc('#ffd0d8', '#f79bb0', '#c95f7c'); inDisc(() => { ctx.beginPath(); for (let i = 0; i <= 90; i++) { const a = 0.6 + i / 90 * TAU * 1.55, r = 42 + i / 90 * 48; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } fs(null, INK, 6); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; line([Math.cos(a) * 56, Math.sin(a) * 56, Math.cos(a + 0.07) * 88, Math.sin(a + 0.07) * 88], 'rgba(150,45,80,.28)', 4); } }); ell(0, 2, 45, 43); fs('#ffc0cb', INK, 6); ell(0, 24, 11, 9); fs('#7c1f3c', INK, 4.5); } },
  { key: 'tick', name: 'קרצייה', eyes: [[-28, -30, 20], [28, -30, 20]], say: 'tick3', col: '#a2357c', from: 'הטיול בשדה',
    tip: 'לא שורפים. פינצטה דקה, צמוד לעור, ומושכים למעלה בלי לסובב.', tip2: 'חום או פריחה בשבועות הקרובים? לרופא.',
    body() { ctx.lineCap = 'round'; for (const s of [-1, 1]) for (const a of [-0.95, -0.6, -0.25, 0.1]) { const p = [s * Math.cos(a) * 84, Math.sin(a) * 84, s * Math.cos(a) * 113, Math.sin(a) * 113 + 5]; line(p, INK, 17); line(p, '#4a1838', 8); } disc('#dd74b4', '#a2357c', '#5c1645'); inDisc(() => { for (const d of ['M-90 30 Q-40 34 -20 90', 'M90 30 Q40 34 20 90', 'M-60 34 Q-62 60 -80 70', 'M60 34 Q62 60 80 70']) svg(d, 'rgba(70,5,50,.4)', 6); ell(0, -98, 74, 40); fs('#4a1838', INK, 6); }); ctx.beginPath(); ctx.moveTo(-34, 14); ctx.quadraticCurveTo(0, 34, 34, 14); ctx.quadraticCurveTo(0, 58, -34, 14); fs('#3b0a2a', INK, 6); fangs(23, 15, 20); } },
  { key: 'roach', name: 'ג׳וק', eyes: [[-28, -36, 21], [28, -36, 21]], say: 'coffee3', col: '#9a5423', from: 'מכונת הקפה',
    tip: 'נקודות שחורות מאחורי המכונה, כמו קפה טחון? זה לא קפה.', tip2: 'פיתיון ג׳ל ליד המכונה. לא מרססים ליד אוכל.',
    body() { ctx.lineCap = 'round'; for (const s of [-1, 1]) { svg(`M${s * 24} -88 Q${s * 40} -122 ${s * 84} -92`, INK, 10); svg(`M${s * 24} -88 Q${s * 40} -122 ${s * 84} -92`, '#6b3213', 4); } disc('#cf8340', '#9a5423', '#50260c'); inDisc(() => { line([0, 0, 0, 100], INK, 6); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) svg(`M${s * 6} ${22 + i * 20} Q${s * 50} ${14 + i * 22} ${s * 96} ${36 + i * 20}`, 'rgba(50,20,4,.32)', 4); ell(0, -76, 98, 72); fs('#e0a35c', INK, 7); ell(0, -92, 58, 38); fs('rgba(90,42,12,.5)'); }); mouth('M-17 -11 Q0 -20 17 -11', INK, 6.5); } },
  { key: 'spider', name: 'עכביש', eyes: [[-25, -14, 25], [25, -14, 25], [-58, -30, 12], [58, -30, 12], [-28, -54, 10], [28, -54, 10]], say: 'listen', col: '#5a48a8', from: 'השרוול בארון',
    tip: 'מעיל ששכב חודשים בארון? מנערים לפני שלובשים.', tip2: 'נעליים? הופכים ודופקים לפני שנועלים.',
    body() { rays(38, 88, 109, INK, 7); disc('#9a8bea', '#5a48a8', '#2b1f63'); inDisc(() => { for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 40 + (i * 13 % 50); line([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + 13), Math.sin(a) * (r + 13)], 'rgba(30,18,80,.38)', 4); } }); ctx.beginPath(); ctx.moveTo(-34, 26); ctx.quadraticCurveTo(0, 42, 34, 26); ctx.quadraticCurveTo(30, 54, 0, 54); ctx.quadraticCurveTo(-30, 54, -34, 26); fs('#1a1040', INK, 5); fangs(36, 16, 32, '#c9f26b'); } },
  { key: 'mouse', name: 'עכבר', eyes: [[-32, -12, 21], [32, -12, 21]], say: 'mouse3', col: '#c9bdb3', from: 'מגירת המטבח',
    tip: 'לא רעל. מלכודת קפיץ, צמוד לקיר, עם חמאת בוטנים.', tip2: 'רואים הרבה? מדביר.',
    body() { for (const s of [-1, 1]) { ell(s * 66, -72, 36, 36); fs('#c9bdb3', INK, 7); ell(s * 66, -72, 21, 21); fs('#f4a9b4'); } disc('#f1e9e2', '#c9bdb3', '#8b7c72'); ell(0, 46, 46, 34); fs('#f8f3ee'); for (const s of [-1, 1]) for (const y of [-6, 6, 18]) line([s * 30, 34 + y * 0.4, s * 84, 26 + y * 1.5], INK, 3.5); rr(-13, 48, 13, 21, 3); fs('#fff', INK, 4.5); rr(0, 48, 13, 21, 3); fs('#fff', INK, 4.5); mouth('M-26 44 Q-12 54 0 44 Q12 54 26 44', INK, 6); ell(0, 24, 16, 12); fs('#f0788c', INK, 6); } },
  { key: 'rat', name: 'חולדת האסלה', eyes: [[-34, -14, 23], [34, -14, 23]], red: true, say: 'rat1', col: '#5d5b69', from: 'האסלה',
    tip: 'מכסה האסלה סגור. תמיד. הוויכוח בבית נגמר.', tip2: 'ראיתם אחת? מכסה למטה ומורידים מים. לא ירדה? סוגרים את הדלת ומדביר.',
    body() { for (const s of [-1, 1]) { ell(s * 70, -70, 32, 34); fs('#5d5b69', INK, 7); ell(s * 70, -70, 18, 20); fs('#c98089'); } ctx.beginPath(); ctx.moveTo(84, -108); ctx.lineTo(80, -80); ctx.lineTo(104, -84); ctx.closePath(); fs('#5d5b69', INK, 5); disc('#9694a4', '#5d5b69', '#2d2b38'); inDisc(() => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 50 + (i * 17 % 40); line([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + 11), Math.sin(a) * (r + 11) + 5], 'rgba(20,18,30,.35)', 4); } ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(30, -100); ctx.quadraticCurveTo(20, -62, 4, -66); ctx.quadraticCurveTo(-6, -40, -18, -66); ctx.quadraticCurveTo(-36, -74, -44, -46); ctx.quadraticCurveTo(-60, -34, -66, -58); ctx.lineTo(-100, -40); ctx.closePath(); fs('#8fc436', INK, 5); }); ell(0, 44, 50, 34); fs('#b3b0bd'); for (const s of [-1, 1]) { for (const y of [-6, 6, 18]) line([s * 34, 32 + y * 0.4, s * 90, 22 + y * 1.7], INK, 3.5); } rr(-17, 48, 17, 32, 3); fs('#f3d76b', INK, 5); rr(0, 48, 17, 32, 3); fs('#f3d76b', INK, 5); mouth('M-34 42 Q-14 54 0 44 Q14 54 34 42', INK, 6.5); ell(0, 22, 18, 13); fs('#e2637a', INK, 6); } },
];
const sprites = {};
function sprite(t, px) { // cached body, about px device pixels in radius
  const q = Math.max(16, Math.ceil(px / 12) * 12), k = t + '_' + q; if (sprites[k]) return sprites[k];
  const c = document.createElement('canvas'), n = c.width = c.height = Math.ceil(q * 2.5);
  withCtx(c.getContext('2d'), () => { ctx.translate(n / 2, n / 2); ctx.scale(q / 100, q / 100); ctx.lineJoin = 'round'; KINDS[t].body(); });
  return sprites[k] = c;
}
/** o: { a: rotation, sx, sy: squash, look: world angle, scared, t: clock, ph, dpr, alpha } */
function drawKind(t, x, y, r, o = {}) {
  const K = KINDS[t], s = r / 100, a = o.a || 0, c = sprite(t, r * (o.dpr || 2));
  ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1); ctx.save(); ctx.rotate(a); ctx.drawImage(c, -r * 1.25, -r * 1.25, r * 2.5, r * 2.5); ctx.scale(s, s);
  const blink = !o.scared && ((o.t || 0) + (o.ph || 0)) % 3.4 < 0.11, la = (o.look === undefined ? -Math.PI / 2 : o.look) - a;
  for (const [ex, ey, er] of K.eyes) {
    if (blink) { ell(ex, ey, er, er * 0.16); fs(INK); continue; }
    const e = er * (o.scared ? 1.14 : 1), p = er * (o.scared ? 0.28 : 0.5); ell(ex, ey, e, e); fs(K.red ? '#ffe3c2' : '#fff', INK, er > 14 ? 5.5 : 4); ell(ex + Math.cos(la) * (e - p - 2) * 0.72, ey + Math.sin(la) * (e - p - 2) * 0.72, p, p); fs(K.red ? '#c81e1e' : INK);
    if (K.red && !o.scared) { const q = Math.sign(ex); ctx.lineCap = 'round'; line([ex - q * 24, ey - 10, ex + q * 25, ey - 30], INK, 12); }
    if (er > 14) { ell(ex + Math.cos(la) * (e - p) * 0.72 - p * 0.3, ey + Math.sin(la) * (e - p) * 0.72 - p * 0.35, p * 0.3, p * 0.3); fs('#fff'); }
  }
  ctx.restore(); ctx.scale(s, s); ell(-42, -58, 26, 12, -0.6); fs('rgba(255,255,255,.42)'); ell(-68, -30, 6, 8, 0.4); fs('rgba(255,255,255,.42)'); ctx.beginPath(); ctx.arc(0, 0, 82, 0.25, 1.35); ctx.lineCap = 'round'; fs(null, 'rgba(255,255,255,.16)', 9); ctx.restore();
}
