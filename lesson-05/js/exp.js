/* ============================================================
   EXP (XP) — 상황 연습 2단계 '직접 해 보기' 체험 엔진
   · 1단계에서 알맞은 대처를 고르면 오른쪽이 실제 조작 화면으로 바뀐다.
   · 각 문제(S01~S18)마다 손으로 누르고·끌고·적는 체험을 XP.reg(id, def)로 등록.
   · def = { icon, title, hint, note, doneMsg, init(), html(st), on(st, ev, ...a), check(st) }
   ============================================================ */
'use strict';

/* ---------- 추가 효과음 (Web Audio · Snd 확장) ---------- */
Object.assign(Snd, {
  key() { this.tone(880, 0.03, 'square', 0.05); },
  ding() { this.tone(1046, 0.08, 'sine', 0.13); this.tone(1568, 0.16, 'sine', 0.11, 0.06); },
  pop2() { this.tone(620, 0.06, 'triangle', 0.09, 0, 1080); },
  scanOk() { this.tone(1760, 0.09, 'square', 0.06); this.tone(2349, 0.16, 'square', 0.06, 0.1); },
  scanErr() { this.tone(150, 0.38, 'sawtooth', 0.11); this.tone(143, 0.34, 'square', 0.06, 0.02); },
  stamp() { this.tone(112, 0.22, 'sine', 0.3, 0, 48); this.tone(70, 0.26, 'triangle', 0.22, 0.01); this.tone(620, 0.05, 'square', 0.07, 0.13); },
  dtmf(d) {
    const map = { '1': [697, 1209], '2': [697, 1336], '3': [697, 1477], '4': [770, 1209], '5': [770, 1336], '6': [770, 1477], '7': [852, 1209], '8': [852, 1336], '9': [852, 1477], '*': [941, 1209], '0': [941, 1336], '#': [941, 1477] };
    const f = map[d]; if (!f) return;
    this.tone(f[0], 0.11, 'sine', 0.08); this.tone(f[1], 0.11, 'sine', 0.06);
  },
  ring() { for (let i = 0; i < 3; i++) { this.tone(440, 0.34, 'sine', 0.07, i * 0.62); this.tone(480, 0.34, 'sine', 0.06, i * 0.62); } },
  ringShort() { this.tone(440, 0.3, 'sine', 0.07); this.tone(480, 0.3, 'sine', 0.06); },
  cardIn() { this.tone(320, 0.16, 'triangle', 0.1, 0, 150); this.tone(140, 0.12, 'sine', 0.12, 0.16); },
  print() { for (let i = 0; i < 5; i++) this.tone(i % 2 ? 380 : 460, 0.06, 'square', 0.035, i * 0.09); },
  pen() { this.tone(1300, 0.04, 'triangle', 0.05, 0, 900); },
  whoosh() { this.tone(220, 0.22, 'sine', 0.07, 0, 660); },
  knock() { this.tone(190, 0.07, 'triangle', 0.12); this.tone(170, 0.07, 'triangle', 0.1, 0.09); },
});

/* ---------- QR 그림 (모바일 건강보험증 · 교육용 모양) ---------- */
function xpQrSvg(seed) {
  const n = 21, cells = [];
  let s = (seed || 7) >>> 0;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const inFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (inFinder(r, c)) continue;
    if (rnd() > 0.5) cells.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
  }
  const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#0B2A45"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#0B2A45"/>`;
  return `<svg class="xpqr" viewBox="-1 -1 23 23" role="img" aria-label="모바일 건강보험증 QR"><rect x="-1" y="-1" width="23" height="23" rx="2" fill="#fff"/><g fill="#0B2A45">${cells.join('')}</g>${finder(0, 0)}${finder(14, 0)}${finder(0, 14)}</svg>`;
}

/* ---------- 공통 작은 조각 ---------- */
const XPU = {
  /* 전화 다이얼패드 (1~9, *, 0, # + 지우기) */
  padHtml(evPrefix) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    return `<div class="xpad">${keys.map(k => `<button class="xpad-k" data-hit="${evPrefix}:${k}" onclick="XP.hit('${evPrefix}','${k}')" aria-label="${k}">${k}${k === '1' ? '<small></small>' : ''}</button>`).join('')}</div>`;
  },
  /* 작은 점 진행 표시 */
  dots(cur, total) {
    let h = '';
    for (let i = 0; i < total; i++) h += `<i class="${i < cur ? 'on' : (i === cur ? 'now' : '')}"></i>`;
    return `<div class="xdots">${h}</div>`;
  },
};

/* ---------- XP 엔진 ---------- */
window.XP = {
  defs: {}, H: null, timers: [], _drag: null,

  reg(id, def) { this.defs[id] = def; return this; },
  def() { return this.H ? this.H.def : null; },

  initState(id) {
    const d = this.defs[id];
    const st = d ? d.init() : {};
    st.__done = false; st.__doneMsg = '';
    return st;
  },

  clearTimers() { this.timers.forEach(t => clearTimeout(t)); this.timers = []; },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },
  clear() { this.clearTimers(); this.H = null; this._drag = null; },

  mount(id, st, cb) {
    this.clearTimers();
    this.H = { id: id, def: this.defs[id], st: st || {}, cb: cb || {} };
    this._drag = null;
  },

  /* ----- 그리기 ----- */
  html() {
    const H = this.H; if (!H || !H.def) return '';
    const d = H.def, st = H.st, done = !!st.__done;
    const hint = typeof d.hint === 'function' ? d.hint(st) : d.hint;
    const sc = d.scene;
    const strip = sc ? `<div class="xp-strip"><img src="${esc(sc.src)}" alt="${esc(sc.alt || '')}" decoding="async"><span>${esc(sc.cap || '')}</span></div>` : '';
    return `<div class="xp ${done ? 'is-done' : ''} ${sc ? 'has-scene' : ''}" data-xp="${H.id}">
      <div class="xp-head">
        <span class="xp-ico">${d.icon || '🏥'}</span>
        <div class="xp-ht"><b>${esc(d.title)}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</div>
      </div>
      <div class="xp-body">${strip}${d.html(st)}</div>
      ${done ? `<div class="xp-fin"><span>✓</span> ${esc(st.__doneMsg || d.doneMsg || '완료!')}</div>` : ''}
    </div>`;
  },

  lockHtml(sit) {
    const d = this.defs[sit.id] || {};
    return `<div class="xp xp-lock">
      <div class="xp-head">
        <span class="xp-ico">${d.icon || sit.act.icon || '🏥'}</span>
        <div class="xp-ht"><b>${esc(d.title || sit.act.title || '직접 해 보기')}</b><small>${esc(d.lockHint || '1단계 정답을 고르면 열려요')}</small></div>
      </div>
      <div class="xp-lockbox">
        <div class="lk-ic">🔒</div>
        <b>왼쪽 1단계에서 알맞은 대처를 고르면<br>여기서 직접 해볼 수 있어요!</b>
        <small>${esc(d.lockSub || sit.act.hint || '')}</small>
      </div>
    </div>`;
  },

  /* ----- 조작 ----- */
  hit(ev, ...args) {
    const H = this.H; if (!H || !H.def) return;
    if (H.st.__done) return;
    H.def.on(H.st, ev, ...args);
    if (!H.st.__done) this.refresh();
  },
  drag(ev, id) {
    this._drag = id;
    try { ev.dataTransfer.setData('text/plain', String(id)); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { /* */ }
    document.body.classList.add('xp-dragging');
  },
  dragEnd() { document.body.classList.remove('xp-dragging'); this._drag = null; },
  drop(ev, zone) {
    if (ev) ev.preventDefault();
    document.body.classList.remove('xp-dragging');
    let id = this._drag;
    if (id == null && ev && ev.dataTransfer) id = ev.dataTransfer.getData('text/plain') || null;
    this._drag = null;
    if (id == null) return;
    const H = this.H; if (!H || H.st.__done) return;
    H.def.on(H.st, 'drop', String(id), String(zone));
    if (!H.st.__done) this.refresh();
  },
  over(ev) { if (ev) ev.preventDefault(); },

  refresh() {
    const H = this.H; if (!H) return;
    const cb = H.cb;
    if (cb && cb.refresh) cb.refresh();
  },

  ok(text) {
    if (window.Snd) Snd.ok();
    const H = this.H;
    if (H && H.cb && H.cb.msg) H.cb.msg('ok', text || '맞아요!');
  },
  info(text) {
    if (window.Snd) Snd.tap();
    const H = this.H;
    if (H && H.cb && H.cb.msg) H.cb.msg('hint', text || '');
  },
  err(text) {
    if (window.Snd) Snd.err();
    const H = this.H;
    if (H && H.cb && H.cb.msg) H.cb.msg('err', text || '다시 살펴봐요!', true);
  },

  finish(text) {
    const H = this.H; if (!H) return;
    if (H.st.__done) return;
    H.st.__done = true; H.st.__doneMsg = text || '';
    if (window.Snd) Snd.fanfare();
    const cb = H.cb;
    if (cb && cb.done) cb.done(text || '');
  },

  checklist() {
    const H = this.H; if (!H || !H.def) return [];
    try { return H.def.check(H.st) || []; } catch (e) { return []; }
  },
};
