/* ============================================================
   BOARD — 6차시 약국 보드 (상황 연습 2단계 · 실전 시뮬레이션 공용)
   1) match    💊 약 모습 ↔ 사용 방법 연결
   2) envelope 💌 내 이름 약봉투 확인
   3) schedule 🕒 하루 일과표에 복용 시간 놓기
   4) measure  🧪 물약 0~10mL 눈금컵 채우기  (클릭 + 드래그)
   5) sort     🗂️ 보관·폐의약품·심야약국 분류
   6) make     🗣️ 내가 할 말 · 확인 카드 만들기
   7) check    ✅ 꼭 확인할 것 체크판
   8) label    🧾 약봉투 4가지 정보 찾기 (핫스팟)
   9) find     🔬 두 약의 같은 성분 찾기
   10) handoff 💌 처방전 건네기 (드래그 or 클릭)
   ============================================================ */
'use strict';

window.BOARD = {
  H: null, // { act, st, cb, sel }
  _bound: false, _drag: null, _msr: false, msg: null,

  /* ---------- mount / state ---------- */
  initState(act) {
    const st = { done: false };
    if (act.type === 'match') st.placed = {};
    else if (act.type === 'envelope') { st.bag = null; st.nameSeen = false; }
    else if (act.type === 'schedule') st.placed = {};
    else if (act.type === 'measure') st.ml = 0;
    else if (act.type === 'sort') st.placed = {};
    else if (act.type === 'make') st.picked = {};
    else if (act.type === 'check') st.cares = act.checks.map(() => false);
    else if (act.type === 'label') st.seen = {};
    else if (act.type === 'find') st.picked = {};
    else if (act.type === 'handoff') st.given = false;
    return st;
  },
  ensureState(a, st) {
    if (!st || typeof st !== 'object') return this.initState(a);
    if (a.type === 'match' || a.type === 'schedule' || a.type === 'sort') { if (!st.placed) return this.initState(a); }
    if (a.type === 'envelope' && st.nameSeen === undefined) return this.initState(a);
    if (a.type === 'measure' && st.ml == null) return this.initState(a);
    if (a.type === 'make' || a.type === 'find') { if (!st.picked) return this.initState(a); }
    if (a.type === 'check' && !st.cares) return this.initState(a);
    if (a.type === 'label' && !st.seen) return this.initState(a);
    if (a.type === 'handoff' && st.given === undefined) return this.initState(a);
    return st;
  },
  mount(act, st, cb) {
    st = this.ensureState(act, st);
    this.H = { act: act, st: st, cb: cb || {}, sel: null };
    this.msg = null;
    this.bind();
    if (act.type === 'measure') this.paintMeasure();
  },
  clear() { this.H = null; this.msg = null; this._drag = null; this._msr = false; },

  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },

  send(kind, text, shake) {
    this.msg = { kind: kind, text: text };
    const cb = this.H && this.H.cb;
    if (cb && cb.msg) cb.msg(kind, text, shake);
    if (cb && cb.refresh) cb.refresh();
  },
  clearMsg() {
    this.msg = null;
    const cb = this.H && this.H.cb; if (cb && cb.refresh) cb.refresh();
  },
  finish(text) {
    const H = this.H; if (!H) return;
    H.st.done = true; H.sel = null;
    this.msg = null;
    const cb = H.cb;
    if (cb && cb.refresh) cb.refresh();
    if (cb && cb.done) cb.done(text || H.act.doneMsg || '보드 완성!');
  },

  /* ---------- html ---------- */
  html() {
    const H = this.H; if (!H) return '';
    const a = H.act, st = H.st;
    let inner = '';
    if (a.type === 'match') inner = this.htmlMatch(a, st);
    else if (a.type === 'envelope') inner = this.htmlEnvelope(a, st);
    else if (a.type === 'schedule') inner = this.htmlSchedule(a, st);
    else if (a.type === 'measure') inner = this.htmlMeasure(a, st);
    else if (a.type === 'sort') inner = this.htmlSort(a, st);
    else if (a.type === 'make') inner = this.htmlMake(a, st);
    else if (a.type === 'check') inner = this.htmlCheck(a, st);
    else if (a.type === 'label') inner = this.htmlLabel(a, st);
    else if (a.type === 'find') inner = this.htmlFind(a, st);
    else if (a.type === 'handoff') inner = this.htmlHandoff(a, st);
    const m = this.msg;
    return `<div class="bd bd-${a.type} ${st.done ? 'is-done' : ''}" data-btype="${a.type}">
      ${inner}
      ${m ? `<div class="bd-msg ${m.kind}">${m.kind === 'ok' ? '✓' : m.kind === 'err' ? '!' : '💡'} ${this.esc(m.text)}</div>` : ''}
      ${st.done ? `<div class="bd-done">🎉 ${this.esc(a.doneMsg || '완료!')}</div>` : ''}
    </div>`;
  },
  head(ico, title, sub) {
    return `<div class="bd-head"><span class="bd-ico">${ico}</span><div class="bd-ht"><b>${this.esc(title)}</b>${sub ? `<small>${this.esc(sub)}</small>` : ''}</div></div>`;
  },
  goBtn(a, st) {
    return `<div class="bd-foot"><button class="bd-go" onclick="BOARD.go()" ${st.done ? 'disabled' : ''}>${this.esc(a.go || '확인!')}</button></div>`;
  },

  /* 1) match — 약 ↔ 사용 방법 */
  htmlMatch(a, st) {
    const slots = a.slots.map(sl => {
      const cid = st.placed[sl.id]; const c = cid ? a.cards.find(x => x.id === cid) : null;
      return `<div class="bd-slot bd-mslot ${c ? 'filled' : ''}" data-z="${sl.id}" onclick="BOARD.slot('${sl.id}')">
          <span class="bd-slot-l">${sl.ic} ${this.esc(sl.t)}</span>
          ${c ? `<span class="bd-card in">${c.ic} ${this.esc(c.t)}</span>` : `<span class="bd-plus">＋</span>`}
        </div>`;
    }).join('');
    const used = Object.values(st.placed);
    const pool = a.cards.map((c, i) => {
      const u = used.indexOf(c.id) >= 0;
      return `<button class="bd-card ${this.H.sel === i ? 'sel' : ''} ${u ? 'used' : ''}" data-i="${i}" data-label="${this.esc(c.ic + ' ' + c.t)}" ${(u || st.done) ? 'disabled' : ''}><em>${c.ic}</em>${this.esc(c.t)}${u ? ' ✓' : ''}</button>`;
    }).join('');
    return `${this.head('💊', a.title || '약 모습 · 사용 방법 연결 보드', a.hint)}
      <div class="bd-sub">🔗 약 카드에 맞는 사용 방법을 연결해요 <small>${Object.keys(st.placed).length}/${a.slots.length}</small></div>
      <div class="bd-mslots">${slots}</div>
      <div class="bd-sub">🎴 사용 방법 카드 — 끌어다 놓거나, 카드를 누른 뒤 자리를 눌러요</div>
      <div class="bd-pool">${pool}</div>
      ${this.goBtn(a, st)}`;
  },
  placeMatch(i, slotId) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, c = a.cards[i]; if (!c) return;
    const sl = a.slots.find(s => s.id === slotId); if (!sl) return;
    if (st.placed[slotId]) { if (window.Snd) Snd.err(); this.send('err', '그 자리는 이미 카드가 있어요. 먼저 카드를 눌러 빼요.', true); return; }
    if (c.id !== sl.need) { if (window.Snd) Snd.err(); this.send('err', c.why || sl.why || ('‘' + c.t + '’은(는) ' + sl.t + '에 맞지 않아요.'), true); return; }
    st.placed[slotId] = c.id; H.sel = null;
    if (window.Snd) Snd.ok();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
    if (a.slots.every(s => st.placed[s.id])) { this.msg = { kind: 'ok', text: '모두 연결했어요! [' + (a.go || '확인!') + ']을 눌러 확인해요.' }; if (cb && cb.refresh) cb.refresh(); }
  },

  /* 2) envelope — 내 이름 약봉투 확인 */
  htmlEnvelope(a, st) {
    let body = '';
    if (!st.bag) {
      body = `<div class="bd-envs">${a.bags.map(b => `<button class="bd-envbag" onclick="BOARD.envPick('${b.id}')"><img src="${b.img}" alt="${this.esc(b.name)} 님 약봉투"><span>🔍 이름 확인하기</span></button>`).join('')}</div>`;
    } else {
      const bag = a.bags.find(b => b.id === st.bag);
      const r = a.nameRect || [2.5, 10.5, 15, 8.5];
      body = `<div class="bd-envview">
          <img class="bd-envimg" src="${bag.img}" alt="${this.esc(bag.name)} 님 약봉투">
          ${st.nameSeen
            ? `<span class="bd-envok" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%">✓ ${this.esc(bag.name)} 님</span>`
            : `<button class="bd-envhot" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%" onclick="BOARD.envName()">👆 이름 칸 누르기</button>`}
        </div>
        <div class="bd-sub">${st.nameSeen ? '내 이름이 맞아요! [' + (a.go || '확인') + ']을 눌러요' : '봉투 왼쪽 위의 이름을 눌러 확인해요'}</div>`;
    }
    return `${this.head('💌', a.title || '내 이름 약봉투 확인 보드', a.hint)}
      <div class="bd-q">${this.esc(a.q || '내 이름(민준)이 적힌 약봉투를 찾아요.')}</div>
      ${body}
      ${this.goBtn(a, st)}`;
  },
  envPick(id) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, b = a.bags.find(x => x.id === id); if (!b) return;
    if (id !== a.target) {
      if (window.Snd) Snd.err();
      this.send('err', '‘' + b.name + '’ 님의 약봉투예요. 내 이름이 적힌 봉투를 찾아요.', true);
      return;
    }
    st.bag = id;
    if (window.Snd) Snd.ok();
    this.send('ok', '내 이름이 적힌 봉투를 찾았어요! 이제 봉투의 이름 칸을 눌러 확인해요.', false);
  },
  envName() {
    const H = this.H; if (!H || H.st.done) return;
    const st = H.st;
    st.nameSeen = true;
    if (window.Snd) Snd.ok();
    this.send('ok', '민준 님 — 내 이름이 맞아요! [' + (H.act.go || '확인') + ']을 눌러요.', false);
  },

  /* 3) schedule — 일과표에 복용 시간 놓기 */
  htmlSchedule(a, st) {
    const strip = a.strip.map(sl => {
      const cid = st.placed[sl.id]; const c = cid ? a.cards.find(x => x.id === cid) : null;
      return `<button class="bd-tl ${c ? 'filled' : ''}" data-z="${sl.id}" onclick="BOARD.slot('${sl.id}')">
          <span class="bd-tl-ic">${sl.ic}</span><span class="bd-tl-t">${this.esc(sl.t)}</span>
          ${c ? `<span class="bd-tl-c">${c.ic} ${this.esc(c.t)}</span>` : `<span class="bd-plus">＋</span>`}
        </button>`;
    }).join('');
    const used = Object.values(st.placed);
    const pool = a.cards.map((c, i) => {
      const u = used.indexOf(c.id) >= 0;
      return `<button class="bd-card ${this.H.sel === i ? 'sel' : ''} ${u ? 'used' : ''}" data-i="${i}" data-label="${this.esc(c.ic + ' ' + c.t)}" ${(u || st.done) ? 'disabled' : ''}><em>${c.ic}</em>${this.esc(c.t)}${u ? ' ✓' : ''}</button>`;
    }).join('');
    const n = a.need.filter(id => st.placed[id]).length;
    return `${this.head('🕒', a.title || '하루 일과표 보드', a.hint)}
      <div class="bd-sub">✅ 약봉투에 적힌 시간 칸에 약을 놓아요 <small>${n}/${a.need.length}</small></div>
      <div class="bd-day">${strip}</div>
      <div class="bd-sub">🎴 약 카드 — 끌어다 놓거나, 카드를 누른 뒤 시간 칸을 눌러요</div>
      <div class="bd-pool">${pool}</div>
      ${this.goBtn(a, st)}`;
  },
  placeSched(i, slotId) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, c = a.cards[i]; if (!c) return;
    if (st.placed[slotId]) { if (window.Snd) Snd.err(); this.send('err', '그 시간 칸에는 이미 약이 있어요. 먼저 칸을 눌러 빼요.', true); return; }
    if (a.need.indexOf(slotId) < 0) {
      const why = (a.wrongWhy && a.wrongWhy[slotId]) || '그 시간이 아니에요. 약봉투에 적힌 시간을 다시 봐요.';
      if (window.Snd) Snd.err(); this.send('err', why, true); return;
    }
    st.placed[slotId] = c.id; H.sel = null;
    if (window.Snd) Snd.ok();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
    if (a.need.every(id => st.placed[id])) { this.msg = { kind: 'ok', text: '복용 시간을 다 놓았어요! [' + (a.go || '확인!') + ']을 눌러 확인해요.' }; if (cb && cb.refresh) cb.refresh(); }
  },

  /* 4) measure — 물약 0~10mL 눈금컵 */
  htmlMeasure(a, st) {
    const max = a.max || 10, top = 56, bot = 296, span = bot - top;
    let ticks = '';
    for (let k = 0; k <= max * 2; k++) {
      const v = k / 2, y = bot - (v / max) * span, major = (k % 2 === 0);
      ticks += `<line x1="74" y1="${y}" x2="${major ? 96 : 86}" y2="${y}" stroke="#0E7490" stroke-width="${major ? 2.4 : 1.4}" opacity="${major ? .95 : .65}"/>`;
      if (major) ticks += `<text x="64" y="${y + 5}" text-anchor="end" font-size="15" font-weight="800" fill="#0b4a5c">${v}</text>`;
      ticks += `<rect data-v="${v}" class="msr-tick" x="66" y="${y - 9}" width="38" height="18" fill="transparent" onclick="BOARD.msrSet(${v})"></rect>`;
    }
    const h0 = (st.ml / max) * span, y0 = bot - h0;
    const targetY = bot - (a.target / max) * span;
    return `${this.head('🧪', a.title || '물약 눈금컵 보드', a.hint)}
      <div class="bd-msr">
        <div class="bd-msr-read">
          <div class="msr-goal">목표 <b>${a.target}mL</b></div>
          <div class="msr-now">지금 담긴 양 <b id="msrRead">${st.ml}mL</b></div>
        </div>
        <div class="msr-stage">
          <svg id="msrSvg" class="msr-svg" viewBox="0 0 240 340" role="img" aria-label="0부터 10mL까지 눈금이 있는 약컵"
               onpointerdown="BOARD.msrDown(event)" onpointermove="BOARD.msrMove(event)" onpointerup="BOARD.msrUp(event)" onpointercancel="BOARD.msrUp(event)">
            <rect x="74" y="42" width="112" height="268" rx="20" fill="#EAF9FD" stroke="#0E7490" stroke-width="4"/>
            <rect id="msrFill" x="78" y="${y0}" width="104" height="${h0}" rx="14" fill="url(#msrGrad)"/>
            <defs><linearGradient id="msrGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#67E8F9"/><stop offset=".5" stop-color="#22D3EE"/><stop offset="1" stop-color="#0891B2"/>
            </linearGradient></defs>
            <line x1="74" y1="${targetY}" x2="186" y2="${targetY}" stroke="#F04452" stroke-width="2.2" stroke-dasharray="7 5"/>
            <line id="msrKnobLine" x1="186" y1="${y0}" x2="222" y2="${y0}" stroke="#0E7490" stroke-width="5" stroke-linecap="round"/>
            <circle id="msrKnob" cx="222" cy="${y0}" r="11" fill="#fff" stroke="#0E7490" stroke-width="5"/>
            ${ticks}
          </svg>
          <div class="msr-hint">컵을 누르거나 끌어서 양을 맞춰요<br><small>빨간 점선 = 목표 ${a.target}mL</small></div>
        </div>
        <div class="msr-btns">
          <button class="msr-b" onclick="BOARD.msrSet(${Math.max(0, st.ml - 0.5)})">− 0.5mL</button>
          <button class="msr-b" onclick="BOARD.msrSet(${Math.min(max, st.ml + 0.5)})">+ 0.5mL</button>
          <button class="msr-b ghost" onclick="BOARD.msrSet(0)">다시 비우기</button>
        </div>
      </div>
      ${this.goBtn(a, st)}`;
  },
  msrDown(e) {
    const H = this.H; if (!H || H.st.done || H.act.type !== 'measure') return;
    this._msr = true;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    this.msrFromEvent(e);
    if (e.cancelable) e.preventDefault();
  },
  msrMove(e) {
    if (!this._msr) return;
    this.msrFromEvent(e);
    if (e.cancelable) e.preventDefault();
  },
  msrUp(e) {
    if (!this._msr) return;
    this._msr = false;
    if (window.Snd) Snd.tap();
  },
  msrFromEvent(e) {
    const svg = document.getElementById('msrSvg'); if (!svg) return;
    const r = svg.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height * 340;
    const v = (296 - y) / 24;
    this.msrSet(Math.max(0, Math.min(10, Math.round(v * 2) / 2)), true);
  },
  msrSet(v, silent) {
    const H = this.H; if (!H || H.st.done || H.act.type !== 'measure') return;
    v = Math.max(0, Math.min(H.act.max || 10, Math.round(v * 2) / 2));
    H.st.ml = v;
    if (!silent && window.Snd) Snd.tap();
    this.paintMeasure();
  },
  paintMeasure() {
    const H = this.H; if (!H) return;
    const st = H.st, a = H.act; if (a.type !== 'measure') return;
    const max = a.max || 10, span = 296 - 56;
    const h = Math.max(0, (st.ml / max) * span), y = 296 - h;
    const f = document.getElementById('msrFill'); if (f) { f.setAttribute('y', String(y)); f.setAttribute('height', String(h)); }
    const k = document.getElementById('msrKnob'); if (k) k.setAttribute('cy', String(y));
    const kl = document.getElementById('msrKnobLine'); if (kl) { kl.setAttribute('y1', String(y)); kl.setAttribute('y2', String(y)); }
    const rd = document.getElementById('msrRead'); if (rd) rd.textContent = st.ml + 'mL';
    const svg = document.getElementById('msrSvg');
    if (svg) svg.querySelectorAll('.msr-tick').forEach(t => { t.setAttribute('fill', Math.abs(parseFloat(t.dataset.v) - st.ml) < 0.01 ? 'rgba(8,145,178,.22)' : 'transparent'); });
  },

  /* 5) sort — 분류 */
  htmlSort(a, st) {
    const bins = a.bins.map(b => {
      const cards = a.cards.filter(c => st.placed[c.id] === b.id).map(c => `<span class="bd-card in dn">${c.ic} ${this.esc(c.t)}</span>`).join('');
      return `<div class="bd-bin ${cards ? 'has' : ''}" data-z="${b.id}" onclick="BOARD.slot('${b.id}')">
          <div class="bd-bin-h">${b.ic} ${this.esc(b.t)}</div>
          <div class="bd-bin-in">${cards || '<span class="bd-zph">여기로 끌어다 놓아요</span>'}</div>
        </div>`;
    }).join('');
    const pool = a.cards.map((c, i) => {
      const u = !!st.placed[c.id];
      return `<button class="bd-card ${this.H.sel === i ? 'sel' : ''} ${u ? 'used' : ''}" data-i="${i}" data-label="${this.esc(c.ic + ' ' + c.t)}" ${(u || st.done) ? 'disabled' : ''}><em>${c.ic}</em>${this.esc(c.t)}${u ? ' ✓' : ''}</button>`;
    }).join('');
    const n = Object.keys(st.placed).length;
    return `${this.head('🗂️', a.title || '분류 보드', a.hint)}
      ${a.q ? `<div class="bd-q">${this.esc(a.q)}</div>` : ''}
      <div class="bd-bins" style="grid-template-columns:repeat(${Math.min(a.bins.length, 3)},minmax(0,1fr))">${bins}</div>
      <div class="bd-sub">🎴 카드 — 끌어다 놓거나, 카드를 누른 뒤 곳을 눌러요 <small>${n}/${a.cards.length}</small></div>
      <div class="bd-pool">${pool}</div>
      ${this.goBtn(a, st)}`;
  },
  placeSort(i, binId) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, c = a.cards[i]; if (!c) return;
    if (st.placed[c.id]) return;
    const bin = a.bins.find(b => b.id === binId); if (!bin) return;
    if (c.need !== binId) {
      if (window.Snd) Snd.err();
      this.send('err', c.why || ('‘' + c.t + '’은(는) ' + bin.t + '에 맞지 않아요. 다시 생각해 봐요.'), true);
      return;
    }
    st.placed[c.id] = binId; H.sel = null;
    if (window.Snd) Snd.ok();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
    if (a.cards.every(x => st.placed[x.id])) { this.msg = { kind: 'ok', text: '모두 알맞은 곳에 넣었어요! [' + (a.go || '확인!') + ']을 눌러 확인해요.' }; if (cb && cb.refresh) cb.refresh(); }
  },

  /* 6) make — 내가 할 말 · 카드 만들기 */
  htmlMake(a, st) {
    const rows = a.rows.map(r => {
      const sel = st.picked[r.id];
      const opts = r.opts.map((o, i) => {
        const on = sel === i;
        const cls = on ? (o.ok ? 'ok' : 'bad') : '';
        return `<button class="bd-mk ${cls}" onclick="BOARD.mk('${r.id}',${i})" ${st.done ? 'disabled' : ''}>${on ? (o.ok ? '✓ ' : '! ') : ''}${this.esc(o.t)}</button>`;
      }).join('');
      return `<div class="bd-mkrow"><div class="bd-mkq">${this.esc(r.q)}</div><div class="bd-mkopts">${opts}</div></div>`;
    }).join('');
    return `${this.head('🗣️', a.title || '내가 할 말 카드', a.hint)}
      ${rows}
      ${this.goBtn(a, st)}`;
  },
  mk(rowId, i) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    const row = a.rows.find(r => r.id === rowId); if (!row) return;
    const o = row.opts[i]; if (!o) return;
    if (!o.ok) {
      st.picked[rowId] = i;
      if (window.Snd) Snd.err();
      this.send('err', o.why || '다시 생각해 보고 골라요.', true);
      return;
    }
    st.picked[rowId] = i;
    if (window.Snd) Snd.ok();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
    if (a.rows.every(r => { const p = st.picked[r.id]; return p != null && r.opts[p] && r.opts[p].ok; })) {
      this.msg = { kind: 'ok', text: '내 카드를 다 만들었어요! [' + (a.go || '확인!') + ']을 눌러 확인해요.' };
      if (cb && cb.refresh) cb.refresh();
    }
  },

  /* 7) check — 체크판 */
  htmlCheck(a, st) {
    const checks = a.checks.map((c, i) => `<button class="bd-care big ${st.cares[i] ? 'on' : ''}" onclick="BOARD.care(${i})" ${st.done ? 'disabled' : ''}>
        <span class="bx">${st.cares[i] ? '✓' : ''}</span><span>${this.esc(c.t)}</span></button>`).join('');
    return `${this.head('✅', a.title || '확인 체크판', a.hint)}
      ${a.q ? `<div class="bd-q">${this.esc(a.q)}</div>` : ''}
      <div class="bd-cares open">${checks}</div>
      ${this.goBtn(a, st)}`;
  },
  care(i) {
    const H = this.H; if (!H || H.st.done) return;
    H.st.cares[i] = !H.st.cares[i];
    if (window.Snd) Snd.tap();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
  },

  /* 8) label — 약봉투 정보 핫스팟 */
  htmlLabel(a, st) {
    const spots = a.spots.map(sp => {
      const on = !!st.seen[sp.id];
      return `<button class="bd-lhot ${on ? 'done' : ''}" style="left:${sp.rect[0]}%;top:${sp.rect[1]}%;width:${sp.rect[2]}%;height:${sp.rect[3]}%" onclick="BOARD.lbl('${sp.id}')" aria-label="${this.esc(sp.label)}"><span>${on ? '✓ ' + this.esc(sp.short || sp.label) : this.esc(sp.label)}</span></button>`;
    }).join('');
    const n = Object.keys(st.seen).length;
    return `${this.head('🧾', a.title || '약봉투 정보 찾기', a.hint)}
      ${a.q ? `<div class="bd-q">${this.esc(a.q)}</div>` : ''}
      <div class="bd-lwrap"><img class="bd-limg" src="${a.img}" alt="민준 님 약봉투"><div class="bd-lspots">${spots}</div></div>
      <div class="bd-sub">👆 반짝이는 곳을 눌러 약봉투를 읽어요 <small>${n}/${a.spots.length}</small></div>
      ${this.goBtn(a, st)}`;
  },
  lbl(id) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, sp = a.spots.find(s => s.id === id); if (!sp) return;
    st.seen[id] = true;
    if (window.Snd) Snd.ok();
    const n = Object.keys(st.seen).length;
    if (n >= a.spots.length) this.send('ok', '약봉투의 모든 정보를 확인했어요! [' + (a.go || '확인!') + ']을 눌러요', false);
    else this.send('ok', (sp.msg || sp.label + ' 확인!'), false);
  },

  /* 9) find — 두 약의 같은 성분 찾기 */
  htmlFind(a, st) {
    const groups = a.groups.map(g => {
      const items = g.items.map(it => {
        const on = !!st.picked[g.id + ':' + it.key];
        return `<button class="bd-fchip ${on ? 'ok' : ''}" onclick="BOARD.fn('${g.id}','${it.key}')" ${st.done ? 'disabled' : ''}>${on ? '✓ ' : ''}${this.esc(it.t)}</button>`;
      }).join('');
      return `<div class="bd-fgroup"><div class="bd-fg-h">${g.ic} ${this.esc(g.t)}</div><div class="bd-fg-items">${items}</div></div>`;
    }).join('');
    const got = a.groups.filter(g => a.answerKeys.some(k => st.picked[g.id + ':' + k])).length;
    return `${this.head('🔬', a.title || '같은 성분 찾기', a.hint)}
      ${a.q ? `<div class="bd-q">${this.esc(a.q)}</div>` : ''}
      <div class="bd-fgroups">${groups}</div>
      <div class="bd-sub">👆 두 약에 <b>모두</b> 들어 있는 성분을 양쪽에서 하나씩 눌러요 <small>${got}/${a.groups.length}</small></div>
      ${this.goBtn(a, st)}`;
  },
  fn(gid, key) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (a.answerKeys.indexOf(key) < 0) {
      if (window.Snd) Snd.err();
      this.send('err', (a.whyWrong || '이 성분은 한쪽 약에만 있어요. 두 약에 모두 있는 성분을 찾아요.'), true);
      return;
    }
    st.picked[gid + ':' + key] = true;
    if (window.Snd) Snd.ok();
    const all = a.groups.every(g => a.answerKeys.some(k => st.picked[g.id + ':' + k]));
    if (all) this.send('ok', (a.foundMsg || '맞아요! 이 성분이 두 약에 모두 들어 있어요.'), false);
    else this.send('ok', '맞아요! 다른 약에도 같은 성분이 있는지 눌러 봐요.', false);
  },

  /* 10) handoff — 처방전 건네기 */
  htmlHandoff(a, st) {
    return `${this.head('💌', a.title || '처방전 건네기', a.hint)}
      ${a.q ? `<div class="bd-q">${this.esc(a.q)}</div>` : ''}
      <div class="bd-ho" style="background-image:url(${a.bg})">
        <div class="bd-ho-desk"></div>
        <button class="bd-ho-zone ${st.given ? 'given' : ''}" data-z="counter" onclick="BOARD.slot('counter')">${st.given ? '✓ 처방전을 약사님께 건넸어요!' : '💌 여기에 처방전을 건네요'}</button>
        ${st.given ? '' : `<button class="bd-card bd-ho-card ${this.H.sel === 0 ? 'sel' : ''}" data-i="0" data-label="민준 처방전"><img src="${a.card.img}" alt=""><span>${this.esc(a.card.label)}</span></button>`}
      </div>
      <div class="bd-sub">🎴 처방전을 접수대 칸으로 끌어다 놓거나, 처방전을 누른 뒤 칸을 눌러요</div>
      ${st.given ? `<div class="bd-done">🎉 ${this.esc(a.doneMsg || '처방전을 건넸어요!')}</div>` : ''}`;
  },
  handGive() {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    st.given = true; H.sel = null;
    if (window.Snd) Snd.ok();
    this.finish(a.doneMsg || '처방전을 약사님께 건넸어요!');
  },

  /* ---------- interactions ---------- */
  go() {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (a.type === 'match') {
      const miss = a.slots.filter(s => !st.placed[s.id]);
      if (miss.length) { if (window.Snd) Snd.err(); this.send('err', '아직 연결하지 않은 약이 있어요. 카드를 모두 연결해요.', true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'envelope') {
      if (!st.bag) { if (window.Snd) Snd.err(); this.send('err', '먼저 내 이름이 적힌 약봉투를 눌러요.', true); return; }
      if (!st.nameSeen) { if (window.Snd) Snd.err(); this.send('err', '봉투의 이름 칸을 눌러 이름을 확인해요.', true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'schedule') {
      const miss = a.need.filter(id => !st.placed[id]);
      if (miss.length) { if (window.Snd) Snd.err(); this.send('err', '아직 약을 놓지 않은 시간이 있어요. 약봉투에 적힌 시간을 다시 봐요.', true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'measure') {
      if (Math.abs(st.ml - a.target) > 0.01) {
        if (window.Snd) Snd.err();
        const diff = st.ml < a.target ? '더 채워요' : '조금 덜어내요';
        this.send('err', '목표는 ' + a.target + 'mL예요. 지금 ' + st.ml + 'mL예요 — ' + diff + '!', true);
        return;
      }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'sort') {
      const miss = a.cards.filter(c => !st.placed[c.id]);
      if (miss.length) { if (window.Snd) Snd.err(); this.send('err', '아직 넣지 않은 카드가 ' + miss.length + '장 있어요.', true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'make') {
      const bad = a.rows.find(r => { const p = st.picked[r.id]; return p == null || !r.opts[p] || !r.opts[p].ok; });
      if (bad) { if (window.Snd) Snd.err(); this.send('err', '아직 고르지 않았거나 알맞지 않은 줄이 있어요: ' + bad.q, true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'check') {
      for (let i = 0; i < a.checks.length; i++) {
        if (st.cares[i] && !a.checks[i].ok) { if (window.Snd) Snd.err(); this.send('err', '‘' + a.checks[i].t + '’ — ' + (a.checks[i].why || '이건 아니에요.'), true); return; }
      }
      for (let i = 0; i < a.checks.length; i++) {
        if (a.checks[i].ok && !st.cares[i]) { if (window.Snd) Snd.err(); this.send('err', '아직 체크하지 않은 항목이 있어요. 꼭 챙겨야 할 항목을 모두 체크해요.', true); return; }
      }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'label') {
      const miss = a.spots.filter(sp => !st.seen[sp.id]);
      if (miss.length) { if (window.Snd) Snd.err(); this.send('err', '아직 확인하지 않은 곳이 ' + miss.length + '곳 있어요. 반짝이는 곳을 눌러 봐요.', true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'find') {
      const miss = a.groups.filter(g => !a.answerKeys.some(k => st.picked[g.id + ':' + k]));
      if (miss.length) { if (window.Snd) Snd.err(); this.send('err', '두 약에서 같은 성분을 하나씩 눌러요.', true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
    if (a.type === 'handoff') {
      if (!st.given) { if (window.Snd) Snd.err(); this.send('err', '처방전을 접수대 칸에 건네요.', true); return; }
      if (window.Snd) Snd.ok(); this.finish(a.doneMsg); return;
    }
  },

  cardTap(i) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (a.type === 'handoff') {
      H.sel = (H.sel === 0) ? null : 0;
      if (window.Snd) Snd.tap();
      if (H.sel != null) this.msg = { kind: 'hint', text: '처방전을 골랐어요. 이제 점선 칸(약사님 앞 접수대)을 눌러요.' };
      else this.msg = null;
      const cb = H.cb; if (cb && cb.refresh) cb.refresh();
      return;
    }
    H.sel = (H.sel === i) ? null : i;
    if (window.Snd) Snd.tap();
    const cb = H.cb;
    if (H.sel != null) this.msg = { kind: 'hint', text: '‘' + this.cardLabel(a, i) + '’ 카드를 골랐어요. 알맞은 자리를 눌러요.' };
    else this.msg = null;
    if (cb && cb.refresh) cb.refresh();
  },
  cardLabel(a, i) {
    const c = (a.cards || [])[i];
    return c ? (c.t || '') : '';
  },
  slot(z) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (a.type === 'match') {
      if (st.placed[z]) { delete st.placed[z]; if (window.Snd) Snd.tap(); this.msg = null; const cb = H.cb; if (cb && cb.refresh) cb.refresh(); return; }
      if (H.sel != null) { this.placeMatch(H.sel, z); return; }
      this.send('hint', '사용 방법 카드를 먼저 누르거나, 카드를 이 자리로 끌어다 놓아요.', false);
      return;
    }
    if (a.type === 'schedule') {
      if (st.placed[z]) { delete st.placed[z]; if (window.Snd) Snd.tap(); this.msg = null; const cb = H.cb; if (cb && cb.refresh) cb.refresh(); return; }
      if (H.sel != null) { this.placeSched(H.sel, z); return; }
      this.send('hint', '약 카드를 먼저 누르거나, 카드를 이 시간 칸으로 끌어다 놓아요.', false);
      return;
    }
    if (a.type === 'sort') {
      if (H.sel != null) { this.placeSort(H.sel, z); return; }
      this.send('hint', '카드를 먼저 누르거나, 카드를 이곳으로 끌어다 놓아요.', false);
      return;
    }
    if (a.type === 'handoff') {
      this.handGive();
      return;
    }
  },

  /* drag across whole board (pointer events: touch + mouse) */
  bind() {
    if (this._bound) return; this._bound = true;
    document.addEventListener('pointerdown', e => {
      const H = this.H; if (!H || H.st.done) return;
      if (H.act.type === 'measure') return;
      const card = e.target.closest && e.target.closest('.bd-card[data-i]');
      if (!card || card.disabled) return;
      if (e.button != null && e.button !== 0) return;
      this._drag = { i: +card.dataset.i, x: e.clientX, y: e.clientY, moved: false, el: card, ghost: null, label: card.dataset.label || card.textContent.trim() };
      this._mv = ev => this.dragMove(ev);
      this._up = ev => this.dragEnd(ev);
      window.addEventListener('pointermove', this._mv);
      window.addEventListener('pointerup', this._up);
      window.addEventListener('pointercancel', this._up);
    }, true);
    document.addEventListener('click', e => {
      const H = this.H; if (!H || H.sel == null) return;
      if (e.target.closest && (e.target.closest('[data-z]') || e.target.closest('.bd-card'))) return;
      H.sel = null; this.msg = null;
      const cb = H.cb; if (cb && cb.refresh) cb.refresh();
    });
  },
  dragMove(e) {
    const d = this._drag; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.sqrt(dx * dx + dy * dy) < 8) return;
    if (!d.moved) {
      d.moved = true;
      const g = document.createElement('div'); g.className = 'bd-ghost'; g.textContent = d.label;
      document.body.appendChild(g); d.ghost = g;
      d.el.classList.add('dragging');
      document.body.classList.add('bd-dragging');
    }
    d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px';
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const zone = under && under.closest && under.closest('[data-z]');
    document.querySelectorAll('[data-z].over').forEach(x => x.classList.remove('over'));
    if (zone) zone.classList.add('over');
    if (e.cancelable) e.preventDefault();
  },
  dragEnd(e) {
    const d = this._drag; this._drag = null;
    if (this._mv) { window.removeEventListener('pointermove', this._mv); this._mv = null; }
    if (this._up) { window.removeEventListener('pointerup', this._up); window.removeEventListener('pointercancel', this._up); this._up = null; }
    if (!d) return;
    if (d.ghost) d.ghost.remove();
    if (d.el) d.el.classList.remove('dragging');
    document.body.classList.remove('bd-dragging');
    document.querySelectorAll('[data-z].over').forEach(x => x.classList.remove('over'));
    if (!d.moved) { this.cardTap(d.i); return; }
    const H = this.H; if (!H || H.st.done) return;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const zone = under && under.closest && under.closest('[data-z]');
    if (!zone) return;
    const a = H.act, z = zone.dataset.z;
    if (a.type === 'match') this.placeMatch(d.i, z);
    else if (a.type === 'schedule') this.placeSched(d.i, z);
    else if (a.type === 'sort') this.placeSort(d.i, z);
    else if (a.type === 'handoff') this.handGive();
  },

  /* checklist for the left step-2 card */
  checklist(a, st) {
    if (a.type === 'match') {
      return [{ t: `${a.slots.length}개 약에 사용 방법 연결하기`, done: a.slots.every(s => !!st.placed[s.id]) }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'envelope') {
      return [{ t: '내 이름이 적힌 약봉투 찾기', done: !!st.bag }, { t: '봉투의 이름 칸 눌러 확인하기', done: !!st.nameSeen }, { t: `[${a.go || '확인'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'schedule') {
      return [{ t: `약봉투에 적힌 시간 ${a.need.length}곳에 약 놓기`, done: a.need.every(id => !!st.placed[id]) }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'measure') {
      return [{ t: `눈금컵을 ${a.target}mL에 맞추기`, done: Math.abs(st.ml - a.target) < 0.01 }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'sort') {
      return [{ t: `카드 ${a.cards.length}장 알맞은 곳에 넣기`, done: a.cards.every(c => !!st.placed[c.id]) }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'make') {
      return [{ t: `${a.rows.length}줄 모두 알맞게 고르기`, done: a.rows.every(r => { const p = st.picked[r.id]; return p != null && r.opts[p] && r.opts[p].ok; }) }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'check') {
      const good = a.checks.filter(c => c.ok).length;
      const checked = a.checks.filter((c, i) => c.ok && st.cares[i]).length;
      return [{ t: `확인 항목 ${good}개 모두 체크하기`, done: checked === good }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'label') {
      return [{ t: `약봉투 정보 ${a.spots.length}곳 눌러 확인하기`, done: a.spots.every(sp => !!st.seen[sp.id]) }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'find') {
      return [{ t: '두 약에 모두 있는 성분 찾기', done: a.groups.every(g => a.answerKeys.some(k => st.picked[g.id + ':' + k])) }, { t: `[${a.go || '확인!'}] 누르기`, done: !!st.done }];
    }
    if (a.type === 'handoff') {
      return [{ t: '처방전을 약사님 앞 접수대에 건네기', done: !!st.given }];
    }
    return [];
  },

  /* lock preview for step 1 */
  lockHtml(a) {
    const M = {
      match: ['💊', '약 모습 · 사용 방법 연결 보드'],
      envelope: ['💌', '내 이름 약봉투 확인 보드'],
      schedule: ['🕒', '하루 일과표 보드'],
      measure: ['🧪', '물약 눈금컵 보드'],
      sort: ['🗂️', '분류 보드'],
      make: ['🗣️', '내가 할 말 · 확인 카드'],
      check: ['✅', '확인 체크판'],
      label: ['🧾', '약봉투 정보 찾기 보드'],
      find: ['🔬', '같은 성분 찾기 보드'],
      handoff: ['💌', '처방전 건네기 보드'],
    };
    const m = M[a.type] || ['🧩', '보드'];
    return `<div class="bd-lock">
      <div class="bd-lock-ico">${m[0]}</div>
      <b>${m[1]}</b>
      <p>왼쪽에서 알맞은 대처를 고르면<br>이 보드에서 직접 조작할 수 있어요!</p>
      <span class="bd-lock-tag">🔒 1단계 정답을 고르면 열려요</span>
    </div>`;
  },
};
