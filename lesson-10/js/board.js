/* ============================================================
   BOARD — 10차시 합의·조율 보드 (상황 연습 2단계 · 실전 시뮬레이션 공용)
   1) vote  🗳️ 투표판 & 소수 배려 체크
   2) check ✅ 합의 확인판 (약속 점검 체크)
   3) balance ⚖️ 양쪽 입장 절충안 보드 (talk 모드: 나-전달법 말 바꾸기)
   4) route 🗺️ 경로·순서 배치 보드  (점선 슬롯에 카드 드래그 or 클릭)
   5) seat  🗺️ 자리 배치 보드 (점선 자리에 카드 드래그 or 클릭)
   ============================================================ */
'use strict';

window.BOARD = {
  ic3(c) { const o = c || {}; return o.img ? `<img class="bd-ic3d" src="${o.img}" alt="" draggable="false">` : (o.ic || ''); },
  H: null, // { act, st, cb, sel }
  _bound: false, _drag: null, msg: null,

  /* ---------- mount / state ---------- */
  initState(act) {
    const st = { done: false };
    if (act.type === 'vote') { st.opt = null; st.cares = act.cares.map(() => false); }
    else if (act.type === 'check') { st.cares = act.checks.map(() => false); }
    else if (act.type === 'balance') { st.inZone = act.blocks.map(() => false); }
    else if (act.type === 'route') { st.slots = act.slots.map(() => null); }
    else if (act.type === 'seat') { st.placed = {}; }
    return st;
  },
  mount(act, st, cb) {
    if (!st || typeof st !== 'object') st = this.initState(act);
    if (!st.cares && (act.type === 'vote' || act.type === 'check')) st = this.initState(act);
    if (!st.inZone && act.type === 'balance') st = this.initState(act);
    if (!st.slots && act.type === 'route') st = this.initState(act);
    if (!st.placed && act.type === 'seat') st = this.initState(act);
    this.H = { act: act, st: st, cb: cb || {}, sel: null };
    this.msg = null;
    this.bind();
  },
  clear() { this.H = null; this.msg = null; this._drag = null; },

  /* ---------- helpers ---------- */
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  goodCount(act) {
    if (act.type === 'vote') return act.cares.filter(c => c.ok).length;
    if (act.type === 'check') return act.checks.filter(c => c.ok).length;
    if (act.type === 'balance') return act.blocks.filter(b => b.ok).length;
    return 0;
  },
  send(kind, text, shake) {
    this.msg = { kind: kind, text: text };
    const cb = this.H && this.H.cb;
    if (cb && cb.msg) cb.msg(kind, text, shake);
    if (cb && cb.refresh) cb.refresh();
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
    if (a.type === 'vote') inner = this.htmlVote(a, st);
    else if (a.type === 'check') inner = this.htmlCheck(a, st);
    else if (a.type === 'balance') inner = this.htmlBalance(a, st);
    else if (a.type === 'route') inner = this.htmlRoute(a, st);
    else if (a.type === 'seat') inner = this.htmlSeat(a, st);
    const m = this.msg;
    return `<div class="bd bd-${a.type} ${st.done ? 'is-done' : ''} ${a.mode === 'talk' ? 'mode-talk' : ''}" data-btype="${a.type}">
      ${inner}
      ${m ? `<div class="bd-msg ${m.kind}">${m.kind === 'ok' ? '✓' : m.kind === 'err' ? '!' : '💡'} ${this.esc(m.text)}</div>` : ''}
      ${st.done ? `<div class="bd-done">🎉 ${this.esc(a.doneMsg || '완료!')}</div>` : ''}
    </div>`;
  },

  head(ico, title, sub) {
    return `<div class="bd-head"><span class="bd-ico">${ico}</span><div class="bd-ht"><b>${this.esc(title)}</b>${sub ? `<small>${this.esc(sub)}</small>` : ''}</div></div>`;
  },

  htmlVote(a, st) {
    const max = Math.max.apply(null, a.tally.map(t => t.n).concat([1]));
    const tally = a.tally.map(t => `<div class="tl-row">
        <span class="tl-t">${this.esc(t.t)}</span>
        <div class="tl-bar"><i style="width:${Math.round(t.n / max * 100)}%"></i></div>
        <b class="tl-n">${t.n}표</b></div>`).join('');
    const opts = a.options.map((o, i) => {
      const cls = (st.opt === i) ? (o.ok ? 'ok' : 'bad') : (st.opt != null && st.opt !== i && o.ok ? '' : '');
      return `<button class="bdo ${cls}" onclick="BOARD.pick(${i})" ${st.done ? 'disabled' : ''}><span class="bdo-n">${['①', '②', '③', '④'][i] || (i + 1)}</span><span>${this.esc(o.t)}</span></button>`;
    }).join('');
    const locked = st.opt == null || !a.options[st.opt] || !a.options[st.opt].ok;
    const cares = a.cares.map((c, i) => `<button class="bd-care ${st.cares[i] ? 'on' : ''}" onclick="BOARD.care(${i})" ${st.done ? 'disabled' : ''}>
        <span class="bx">${st.cares[i] ? '✓' : ''}</span><span>${this.esc(c.t)}</span></button>`).join('');
    return `${this.head('🗳️', a.title || '투표판 & 소수 배려 체크', a.hint)}
      <div class="bd-tally">${tally}</div>
      <div class="bd-q">${this.esc(a.q)}</div>
      <div class="bd-opts">${opts}</div>
      <div class="bd-cares ${locked && !st.done ? 'lock' : ''}">
        <div class="bd-sub">✅ ${this.esc(a.careTitle || '소수 배려 체크')} <small>${locked ? '먼저 위에서 방법을 골라요' : '꼭 챙겨야 할 항목을 모두 체크'}</small></div>
        ${cares}
      </div>
      <div class="bd-foot"><button class="bd-go" onclick="BOARD.go()" ${(locked || st.done) ? 'disabled' : ''}>${this.esc(a.go || '이대로 정하기')}</button></div>`;
  },

  htmlCheck(a, st) {
    const checks = a.checks.map((c, i) => `<button class="bd-care big ${st.cares[i] ? 'on' : ''}" onclick="BOARD.care(${i})" ${st.done ? 'disabled' : ''}>
        <span class="bx">${st.cares[i] ? '✓' : ''}</span><span>${this.esc(c.t)}</span></button>`).join('');
    return `${this.head('✅', a.title || '합의 확인판', a.hint)}
      <div class="bd-q">${this.esc(a.q)}</div>
      <div class="bd-cares open">${checks}</div>
      <div class="bd-foot"><button class="bd-go" onclick="BOARD.go()" ${st.done ? 'disabled' : ''}>${this.esc(a.go || '이대로 확인!')}</button></div>`;
  },

  htmlBalance(a, st) {
    const talk = a.mode === 'talk';
    const sides = `<div class="bd-sides">
        <div class="bd-side l"><span class="av">${a.left.av || '🙂'}</span><div><b>${this.esc(a.left.who)}</b><p>${this.esc(a.left.want)}</p></div></div>
        <div class="bd-vs">${talk ? '→' : '↔'}</div>
        <div class="bd-side r"><span class="av">${a.right.av || '🙂'}</span><div><b>${this.esc(a.right.who)}</b><p>${this.esc(a.right.want)}</p></div></div>
      </div>`;
    const pool = a.blocks.map((b, i) => st.inZone[i] ? '' :
      `<button class="bd-card" data-i="${i}" data-label="${this.esc(b.t)}" ${st.done ? 'disabled' : ''}>🧩 ${this.esc(b.t)}</button>`).join('');
    const inZone = a.blocks.map((b, i) => st.inZone[i] ?
      `<button class="bd-card in" data-i="${i}" data-label="${this.esc(b.t)}" ${st.done ? 'disabled' : ''}>${this.esc(b.t)} <i>✕</i></button>` : '').join('');
    const nIn = st.inZone.filter(Boolean).length;
    const need = this.goodCount(a);
    return `${this.head(talk ? '🗣️' : '⚖️', a.title || '양쪽 입장 절충안 보드', '')}
      ${sides}
      <div class="bd-sub">🧩 ${talk ? '카드를 눌러' : '블록을 끌어다 놓거나 눌러서'} ${talk ? '‘이렇게 말하기’ 칸에' : '절충안 바구니에'} 담아요 <small>${nIn}/${need}개</small></div>
      <div class="bd-pool ${talk ? 'onecol' : ''}">${pool || '<span class="bd-pool-empty">모든 블록을 담았어요</span>'}</div>
      <div class="bd-zone" data-z="zone" onclick="BOARD.zoneTap()">
        <span class="bd-zone-l">${talk ? '🙂 이렇게 말하기' : '🧺 절충안 바구니'}</span>
        <div class="bd-zone-in">${inZone || '<span class="bd-zph">여기로 끌어다 놓아요 (또는 카드를 눌러요)</span>'}</div>
      </div>
      <div class="bd-foot"><button class="bd-go" onclick="BOARD.go()" ${st.done ? 'disabled' : ''}>${this.esc(a.go || '이 안으로 정하기')}</button></div>`;
  },

  htmlRoute(a, st) {
    const n = a.slots.length;
    const track = a.slots.map((s, si) => {
      const cid = st.slots[si];
      const c = cid ? a.cards.find(x => x.id === cid) : null;
      return `<div class="bd-slot ${c ? 'filled' : ''}" data-z="${si}" onclick="BOARD.slot(${si})">
          <span class="bd-slot-l">${this.esc(s)}</span>
          ${c ? `<span class="bd-card in"><em class="${c.img ? 'has3d' : ''}">${this.ic3(c)}</em>${this.esc(c.t)}</span>` : `<span class="bd-plus">＋</span>`}
        </div>${si < n - 1 ? '<span class="bd-arrow">›</span>' : ''}`;
    }).join('');
    const pool = a.cards.map((c, i) => `<button class="bd-card ${this.H.sel === i ? 'sel' : ''}" data-i="${i}" data-label="${this.esc((c.ic || '') + ' ' + c.t)}" ${st.done ? 'disabled' : ''}><em class="${c.img ? 'has3d' : ''}">${this.ic3(c)}</em>${this.esc(c.t)}</button>`).join('');
    return `${this.head('🗺️', a.title || '경로·순서 배치 보드', a.hint)}
      <div class="bd-q">${this.esc(a.q)}</div>
      <div class="bd-track ${n > 3 ? 'many' : ''}">${track}</div>
      <div class="bd-sub">🎴 카드를 눌러 차례대로 놓거나, 슬롯으로 끌어다 놓아요</div>
      <div class="bd-pool">${pool}</div>
      <div class="bd-foot"><button class="bd-go" onclick="BOARD.go()" ${st.done ? 'disabled' : ''}>${this.esc(a.go || '완성!')}</button></div>`;
  },

  htmlSeat(a, st) {
    const cellMap = {};
    (a.fixed || []).forEach(f => { cellMap[f.r + ',' + f.c] = { kind: 'fixed', f: f }; });
    (a.slots || []).forEach(s => { cellMap[s.r + ',' + s.c] = { kind: 'slot', s: s }; });
    const placedBySlot = st.placed || {};
    const usedCards = Object.keys(placedBySlot).map(k => placedBySlot[k]);
    let cells = '';
    for (let r = 0; r < a.rows; r++) {
      for (let c = 0; c < a.cols; c++) {
        const key = r + ',' + c, m = cellMap[key];
        if (m && m.kind === 'fixed') {
          cells += `<div class="bd-cell fixed"><span class="${m.f.img ? 'has3d' : ''}">${this.ic3(m.f)}</span><small>${this.esc(m.f.t)}</small></div>`;
        } else if (m && m.kind === 'slot') {
          const cid = placedBySlot[m.s.z];
          const cd = cid ? a.cards.find(x => x.id === cid) : null;
          cells += `<button class="bd-cell slot ${cd ? 'filled' : ''}" data-z="${m.s.z}" onclick="BOARD.slot('${m.s.z}')" ${st.done ? 'disabled' : ''}>
              ${cd ? `<span class="${cd.img ? 'has3d' : ''}">${this.ic3(cd)}</span><small>${this.esc(cd.t)}</small>` : `<span class="bd-plus">＋</span><small>점선 자리</small>`}
            </button>`;
        } else {
          const why = a.blockers && a.blockers[key];
          cells += `<button class="bd-cell empty" onclick="BOARD.cellTap('${key}')" ${st.done ? 'disabled' : ''}><small>${why ? '✖' : '·'}</small></button>`;
        }
      }
    }
    const pool = a.cards.map((c, i) => {
      const used = usedCards.indexOf(c.id) >= 0;
      return `<button class="bd-card ${this.H.sel === i ? 'sel' : ''} ${used ? 'used' : ''}" data-i="${i}" data-label="${this.esc(c.ic + ' ' + c.t)}" ${(used || st.done) ? 'disabled' : ''}><em class="${c.img ? 'has3d' : ''}">${this.ic3(c)}</em>${this.esc(c.t)}${used ? ' ✓' : ''}</button>`;
    }).join('');
    return `${this.head('🗺️', a.title || '자리 배치 보드', a.hint)}
      <div class="bd-q">${this.esc(a.q)}</div>
      <div class="bd-grid" style="grid-template-columns:repeat(${a.cols},minmax(0,1fr))">${cells}</div>
      <div class="bd-sub">🎴 카드를 점선 자리로 끌어다 놓거나, 카드를 누른 뒤 자리를 눌러요</div>
      <div class="bd-pool onecol">${pool}</div>
      <div class="bd-foot"><button class="bd-go" onclick="BOARD.go()" ${st.done ? 'disabled' : ''}>${this.esc(a.go || '배치 확인!')}</button></div>`;
  },

  /* ---------- interactions ---------- */
  pick(i) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, o = a.options[i];
    if (!o) return;
    if (!o.ok) {
      st.opt = i;
      if (window.Snd) Snd.err();
      this.send('err', o.why || '이 방법은 아니에요. 다시 생각해 봐요.', true);
      return;
    }
    st.opt = i;
    if (window.Snd) Snd.ok();
    this.send('ok', '좋아요! 이제 아래 소수 배려 항목을 하나씩 체크해요.', false);
  },

  care(i) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    const list = a.type === 'vote' ? a.cares : a.checks;
    if (a.type === 'vote') {
      const picked = st.opt != null && a.options[st.opt] && a.options[st.opt].ok;
      if (!picked) { if (window.Snd) Snd.err(); this.send('err', '먼저 위에서 알맞은 방법을 골라요.', true); return; }
    }
    st.cares[i] = !st.cares[i];
    if (window.Snd) Snd.tap();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
  },

  go() {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (a.type === 'vote' || a.type === 'check') {
      const list = a.type === 'vote' ? a.cares : a.checks;
      if (a.type === 'vote') {
        const picked = st.opt != null && a.options[st.opt] && a.options[st.opt].ok;
        if (!picked) { if (window.Snd) Snd.err(); this.send('err', '먼저 위에서 알맞은 방법을 골라요.', true); return; }
      }
      for (let i = 0; i < list.length; i++) {
        if (st.cares[i] && !list[i].ok) { if (window.Snd) Snd.err(); this.send('err', '‘' + list[i].t + '’ — ' + (list[i].why || '이건 배려가 아니에요.'), true); return; }
      }
      for (let i = 0; i < list.length; i++) {
        if (list[i].ok && !st.cares[i]) { if (window.Snd) Snd.err(); this.send('err', '아직 체크하지 않은 항목이 있어요. ' + (list[i].why || '꼭 챙겨야 할 항목을 모두 체크해요.'), true); return; }
      }
      if (window.Snd) Snd.ok();
      this.finish(a.doneMsg); return;
    }
    if (a.type === 'balance') {
      const bad = [], miss = [];
      a.blocks.forEach((b, i) => { if (st.inZone[i] && !b.ok) bad.push(b); if (b.ok && !st.inZone[i]) miss.push(b); });
      if (bad.length) { if (window.Snd) Snd.err(); this.send('err', '‘' + bad[0].t + '’ — ' + (bad[0].why || '한쪽만 편한 안이에요.'), true); return; }
      if (miss.length) { if (window.Snd) Snd.err(); this.send('err', '양쪽을 모두 살리려면 블록이 더 필요해요. ' + (a.hint || ''), true); return; }
      if (window.Snd) Snd.ok();
      this.finish(a.doneMsg); return;
    }
    if (a.type === 'route') {
      if (st.slots.some(s => !s)) { if (window.Snd) Snd.err(); this.send('err', '아직 비어 있는 칸이 있어요. 카드를 모두 놓아요.', true); return; }
      if (window.Snd) Snd.ok();
      this.finish(a.doneMsg); return;
    }
    if (a.type === 'seat') {
      const missing = a.slots.filter(s => !st.placed[s.z]);
      if (missing.length) { if (window.Snd) Snd.err(); this.send('err', '점선 자리가 비어 있어요. 카드 ' + missing.length + '장을 더 놓아요.', true); return; }
      if (window.Snd) Snd.ok();
      this.finish(a.doneMsg); return;
    }
  },

  /* cards: tap toggles (balance) / selects (route·seat) */
  cardTap(i) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (a.type === 'balance') { this.toggleBlock(i); return; }
    if (a.type === 'route') { this.placeRoute(i, -1); return; }
    if (a.type === 'seat') {
      H.sel = (H.sel === i) ? null : i;
      if (window.Snd) Snd.tap();
      const cb = H.cb; if (cb && cb.refresh) cb.refresh();
      if (H.sel != null) this.msg = { kind: 'hint', text: '‘' + a.cards[i].t + '’ 카드를 골랐어요. 알맞은 점선 자리를 눌러요.' };
      else this.msg = null;
      if (cb && cb.refresh) cb.refresh();
    }
  },
  toggleBlock(i) {
    const H = this.H; if (!H || H.st.done) return;
    H.st.inZone[i] = !H.st.inZone[i];
    if (window.Snd) Snd.tap();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
  },
  zoneTap() {
    const H = this.H; if (!H || H.st.done) return;
    if (H.act.type !== 'balance') return;
    // nothing: cards are tapped directly
  },
  placeRoute(i, slot) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, c = a.cards[i]; if (!c) return;
    if (slot < 0) { slot = st.slots.indexOf(null); }
    if (slot < 0) { if (window.Snd) Snd.err(); this.send('err', '자리가 다 찼어요. 슬롯의 카드를 눌러 빼거나 [완성]을 눌러요.', true); return; }
    if (st.slots[slot] && slot === -1) return;
    if (st.slots[slot]) { if (window.Snd) Snd.err(); this.send('err', '그 자리는 이미 카드가 있어요. 카드를 눌러 빼고 다시 놓아요.', true); return; }
    const need = a.answer[slot];
    if (c.id !== need) {
      if (window.Snd) Snd.err();
      this.send('err', '‘' + c.t + '’은(는) ' + a.slots[slot] + ' 자리에 맞지 않아요. ' + (c.why || a.hint || ''), true);
      return;
    }
    st.slots[slot] = c.id;
    H.sel = null;
    if (window.Snd) Snd.ok();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
    if (st.slots.every(s => !!s)) {
      if (cb && cb.refresh) cb.refresh();
      this.msg = { kind: 'ok', text: '차례대로 다 놓았어요! [' + (a.go || '완성!') + ']을 눌러 확인해요.' };
      if (cb && cb.refresh) cb.refresh();
    }
  },
  slot(z) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (a.type === 'route') {
      const si = +z;
      if (st.slots[si]) { // take it out
        st.slots[si] = null; if (window.Snd) Snd.tap(); this.msg = null;
        const cb = H.cb; if (cb && cb.refresh) cb.refresh(); return;
      }
      if (H.sel != null) { this.placeRoute(H.sel, si); return; }
      this.send('hint', '카드를 먼저 누르거나, 카드를 이 자리로 끌어다 놓아요.', false);
      return;
    }
    if (a.type === 'seat') {
      const sl = a.slots.find(s => s.z === z); if (!sl) return;
      if (st.placed[z]) { delete st.placed[z]; if (window.Snd) Snd.tap(); this.msg = null; const cb = H.cb; if (cb && cb.refresh) cb.refresh(); return; }
      if (H.sel == null) { this.send('hint', '카드를 먼저 누르거나, 카드를 이 점선 자리로 끌어다 놓아요.', false); return; }
      this.placeSeat(H.sel, z);
    }
  },
  placeSeat(i, z) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st, c = a.cards[i]; if (!c) return;
    const sl = a.slots.find(s => s.z === z); if (!sl) return;
    if (st.placed[z]) { if (window.Snd) Snd.err(); this.send('err', '그 자리는 이미 카드가 있어요. 먼저 빼요.', true); return; }
    if (c.id !== sl.need) {
      if (window.Snd) Snd.err();
      this.send('err', '‘' + c.t + '’은(는) 이 자리에 맞지 않아요. 문·화면·통로를 다시 살펴봐요.', true);
      return;
    }
    st.placed[z] = c.id; H.sel = null;
    if (window.Snd) Snd.ok();
    this.msg = null;
    const cb = H.cb; if (cb && cb.refresh) cb.refresh();
    if (a.slots.every(s => st.placed[s.z])) {
      this.msg = { kind: 'ok', text: '카드를 다 놓았어요! [' + (a.go || '배치 확인!') + ']을 눌러 확인해요.' };
      if (cb && cb.refresh) cb.refresh();
    }
  },
  cellTap(key) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act;
    const why = (a.blockers && a.blockers[key]) || '여기는 알맞은 자리가 아니에요. 문·화면·통로를 다시 살펴봐요.';
    if (window.Snd) Snd.err();
    this.send('err', why, true);
  },

  /* drag across whole board (pointer events: works on touch + mouse) */
  bind() {
    if (this._bound) return; this._bound = true;
    document.addEventListener('pointerdown', e => {
      const H = this.H; if (!H || H.st.done) return;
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
    // clicking empty area cancels a selection
    document.addEventListener('click', e => {
      const H = this.H; if (!H || H.sel == null) return;
      if (e.target.closest && (e.target.closest('.bd-slot') || e.target.closest('.bd-card'))) return;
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
    const zone = under && under.closest && under.closest('.bd-zone, [data-z]');
    document.querySelectorAll('.bd-zone.over, .bd-slot.over, .bd-cell.slot.over').forEach(x => x.classList.remove('over'));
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
    document.querySelectorAll('.bd-zone.over, .bd-slot.over, .bd-cell.slot.over').forEach(x => x.classList.remove('over'));
    if (!d.moved) { this.cardTap(d.i); return; } // tap
    const H = this.H; if (!H || H.st.done) return;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const zone = under && under.closest && under.closest('.bd-zone, [data-z]');
    const a = H.act;
    if (!zone) { return; }
    if (a.type === 'balance') {
      if (zone.classList.contains('bd-zone')) { if (!H.st.inZone[d.i]) this.toggleBlock(d.i); }
      else this.send('hint', '절충안 바구니에 놓아 주세요.', false);
      return;
    }
    if (a.type === 'route') { this.placeRoute(d.i, +zone.dataset.z); return; }
    if (a.type === 'seat') { this.placeSeat(d.i, zone.dataset.z); return; }
  },

  /* checklist for the left step-2 card */
  checklist(a, st) {
    if (a.type === 'vote') {
      const picked = st.opt != null && a.options[st.opt] && a.options[st.opt].ok;
      const good = a.cares.filter(c => c.ok).length;
      const checked = a.cares.filter((c, i) => c.ok && st.cares[i]).length;
      return [
        { t: '투표 결과를 어떻게 다룰지 고르기', done: picked },
        { t: `소수 배려 체크 ${good}개 모두 체크하기`, done: checked === good },
        { t: `[${a.go || '이대로 정하기'}] 누르기`, done: !!st.done },
      ];
    }
    if (a.type === 'check') {
      const good = a.checks.filter(c => c.ok).length;
      const checked = a.checks.filter((c, i) => c.ok && st.cares[i]).length;
      return [
        { t: `확인 항목 ${good}개 모두 체크하기`, done: checked === good },
        { t: `[${a.go || '이대로 확인!'}] 누르기`, done: !!st.done },
      ];
    }
    if (a.type === 'balance') {
      const need = this.goodCount(a);
      const inN = st.inZone.filter(Boolean).length;
      return [
        { t: (a.mode === 'talk' ? '말 블록' : '절충안 블록') + ` ${need}개 ${a.mode === 'talk' ? '담기' : '바구니에 담기'}`, done: inN === need && a.blocks.every((b, i) => !b.ok || st.inZone[i]) },
        { t: `[${a.go || '이 안으로 정하기'}] 누르기`, done: !!st.done },
      ];
    }
    if (a.type === 'route') {
      const n = a.slots.length, placed = st.slots.filter(Boolean).length;
      return [
        { t: `${n}칸 순서 자리에 카드 놓기`, done: placed === n },
        { t: `[${a.go || '완성!'}] 누르기`, done: !!st.done },
      ];
    }
    if (a.type === 'seat') {
      const n = a.slots.length, placed = Object.keys(st.placed || {}).length;
      return [
        { t: `점선 자리 ${n}곳에 카드 놓기`, done: placed === n },
        { t: `[${a.go || '배치 확인!'}] 누르기`, done: !!st.done },
      ];
    }
    return [];
  },

  /* lock preview for step 1 */
  lockHtml(a) {
    const ico = a.type === 'vote' ? '🗳️' : a.type === 'check' ? '✅' : a.type === 'balance' ? (a.mode === 'talk' ? '🗣️' : '⚖️') : '🗺️';
    const name = a.type === 'vote' ? '투표판 & 소수 배려 체크' : a.type === 'check' ? '합의 확인판' : a.type === 'balance' ? (a.mode === 'talk' ? '말 바꾸기 보드 · 나-전달법' : '양쪽 입장 절충안 보드') : (a.type === 'seat' ? '자리 배치 보드' : '경로·순서 배치 보드');
    return `<div class="bd-lock">
      <div class="bd-lock-ico">${ico}</div>
      <b>${name}</b>
      <p>왼쪽에서 알맞은 대처를 고르면<br>이 보드에서 직접 조작할 수 있어요!</p>
      <span class="bd-lock-tag">🔒 1단계 정답을 고르면 열려요</span>
    </div>`;
  },
};
