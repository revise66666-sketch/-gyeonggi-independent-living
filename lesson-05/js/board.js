/* ============================================================
   BOARD — 5차시 병원 접수·예약·서류 보드 (상황 연습 2단계 · 실전 시뮬레이션 공용)
   1) sort  🔀 카드를 알맞은 칸에 나누기 (클릭 + 드래그)
   2) order 🔢 순서대로 놓기
   3) form  📝 문진표·예약 칸 채우기
   4) pick  ✅ 해당하는 것 모두 고르기
   5) spots 🗺️ 안내도에서 찾기
   ============================================================ */
'use strict';

window.BOARD = {
  H: null, // { act, st, cb }
  msg: null, _drag: null,

  /* ---------- state ---------- */
  initState(act) {
    const st = { done: false };
    if (act.type === 'sort') { st.placed = act.items.map(() => null); st.sel = null; }
    else if (act.type === 'order') { st.seq = []; st.pool = act.items.map((_, i) => i); }
    else if (act.type === 'form') { st.ans = act.rows.map(() => null); }
    else if (act.type === 'pick') { st.on = act.items.map(() => false); }
    else if (act.type === 'spots') { st.found = {}; }
    return st;
  },
  mount(act, st, cb) {
    if (!st || typeof st !== 'object') st = this.initState(act);
    this.H = { act: act, st: st, cb: cb || {} };
    this.msg = null;
  },
  clear() { this.H = null; this.msg = null; this._drag = null; },

  /* ---------- helpers ---------- */
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  send(kind, text, shake) {
    this.msg = { kind: kind, text: text };
    const cb = this.H && this.H.cb;
    if (cb && cb.msg) cb.msg(kind, text, shake);
    if (cb && cb.refresh) cb.refresh();
  },
  okMsg(text) { this.send('ok', text || '맞아요!'); },
  errMsg(text) { this.send('err', text || '다시 생각해 봐요!', true); if (window.Snd) Snd.err(); },
  finish(text) {
    const H = this.H; if (!H) return;
    H.st.done = true; this.msg = null;
    const cb = H.cb;
    if (cb && cb.refresh) cb.refresh();
    if (cb && cb.done) cb.done(text || H.act.doneMsg || '보드 완성!');
  },

  /* ---------- art strip (실물 서식 미리보기 · 눌러서 확대) ---------- */
  arts(act) {
    if (!act.art) return [];
    return Array.isArray(act.art) ? act.art : [act.art];
  },
  artHtml(act) {
    const ids = this.arts(act);
    if (!ids.length) return '';
    const th = ids.map(id => {
      const v = (window.ITEMVIEW && ITEMVIEW.resolve(id)) || { src: '', name: id };
      return `<button class="bart" onclick="ITEMVIEW.open('${id}')" aria-label="${this.esc(v.name)} 크게 보기">
        <img src="${v.src}" alt=""><span>🔍 ${this.esc(v.name)}</span></button>`;
    }).join('');
    return `<div class="barts">${th}</div>`;
  },

  /* ---------- html ---------- */
  html() {
    const H = this.H; if (!H) return '';
    const a = H.act, st = H.st;
    let inner = '';
    if (a.type === 'sort') inner = this.htmlSort(a, st);
    else if (a.type === 'order') inner = this.htmlOrder(a, st);
    else if (a.type === 'form') inner = this.htmlForm(a, st);
    else if (a.type === 'pick') inner = this.htmlPick(a, st);
    else if (a.type === 'spots') inner = this.htmlSpots(a, st);
    const m = this.msg;
    return `<div class="bd bd-${a.type} ${st.done ? 'is-done' : ''}" data-btype="${a.type}">
      ${this.head(a)}
      ${inner}
      ${m ? `<div class="bd-msg ${m.kind}">${m.kind === 'ok' ? '✓' : m.kind === 'err' ? '!' : '💡'} ${this.esc(m.text)}</div>` : ''}
      ${st.done ? `<div class="bd-done">🎉 ${this.esc(a.doneMsg || '완료!')}</div>` : ''}
    </div>`;
  },
  head(a) {
    return `<div class="bd-head"><span class="bd-ico">${a.icon || '🏥'}</span><div class="bd-ht"><b>${this.esc(a.title || '병원 보드')}</b>${a.hint ? `<small>${this.esc(a.hint)}</small>` : ''}</div></div>${this.artHtml(a)}`;
  },

  /* ---------- 1) sort ---------- */
  htmlSort(a, st) {
    const chips = a.items.map((it, i) => {
      if (st.placed[i] != null) return '';
      return `<button class="bitem ${st.sel === i ? 'sel' : ''}" draggable="true" ondragstart="BOARD.dragStart(event,${i})" onclick="BOARD.tapItem(${i})">${this.esc(it.t)}</button>`;
    }).join('');
    const bins = a.bins.map(b => {
      const got = a.items.map((it, i) => st.placed[i] === b.id ? `<span class="bin-pill">${this.esc(it.t)}</span>` : '').join('');
      return `<div class="bbin" ondragover="event.preventDefault()" ondrop="BOARD.drop(event,'${b.id}')">
        <button class="bbin-t" onclick="BOARD.drop(null,'${b.id}')">${b.icon ? b.icon + ' ' : ''}${this.esc(b.label)}</button>
        <div class="bbin-in">${got || '<span class="bbin-ph">여기에 놓아요</span>'}</div>
      </div>`;
    }).join('');
    return `${chips ? `<div class="bpool">${chips}</div>` : ''}
      <div class="bins" style="grid-template-columns:repeat(${Math.min(a.bins.length, 3)},minmax(0,1fr))">${bins}</div>
      ${st.done ? '' : `<div class="btip">카드를 누른 뒤 칸을 누르거나, 그대로 끌어다 놓아요</div>`}`;
  },
  tapItem(i) {
    const st = this.H && this.H.st; if (!st || st.done) return;
    st.sel = (st.sel === i) ? null : i;
    if (window.Snd) Snd.tap();
    this.rerender();
  },
  dragStart(ev, i) {
    this._drag = i;
    try { ev.dataTransfer.setData('text/plain', String(i)); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { /* */ }
    document.body.classList.add('bd-dragging');
  },
  drop(ev, binId) {
    if (ev) { ev.preventDefault(); document.body.classList.remove('bd-dragging'); }
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    let i = this._drag;
    if (i == null && ev && ev.dataTransfer) { const d = ev.dataTransfer.getData('text/plain'); if (d !== '') i = +d; }
    if (i == null || isNaN(i)) i = st.sel;
    this._drag = null;
    if (i == null || st.placed[i] != null) { st.sel = null; this.rerender(); return; }
    const it = a.items[i];
    if (it.bin === binId) {
      st.placed[i] = binId; st.sel = null;
      if (window.Snd) Snd.ok();
      const left = st.placed.filter(x => x == null).length;
      this.msg = { kind: 'ok', text: '맞아요! ' + (left ? `${left}개 남았어요.` : '모두 알맞게 넣었어요!') };
      this.rerender();
      if (left === 0) this.finish(a.doneMsg);
    } else {
      st.sel = null;
      this.errMsg(it.fb || '그 칸이 아니에요. 다시 생각해 봐요!');
      this.rerender();
    }
  },

  /* ---------- 2) order ---------- */
  htmlOrder(a, st) {
    const n = a.items.length;
    const slots = [];
    for (let k = 0; k < n; k++) {
      const idx = st.seq[k];
      slots.push(`<div class="oslot ${idx != null ? 'on' : ''}"><i>${k + 1}</i><span>${idx != null ? this.esc(a.items[idx].t) : ''}</span></div>`);
    }
    const pool = st.pool.filter(i => st.seq.indexOf(i) < 0).map(i =>
      `<button class="bitem" onclick="BOARD.tapOrder(${i})">${this.esc(a.items[i].t)}</button>`).join('');
    return `<div class="oslots">${slots.join('')}</div>
      ${pool && !st.done ? `<div class="bpool">${pool}</div><div class="btip">${this.esc(a.tip || '1번부터 차례대로 눌러요')}</div>` : ''}`;
  },
  tapOrder(i) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    const nextIdx = a.items.findIndex((_, k) => st.seq.indexOf(k) < 0);
    if (i === nextIdx) {
      st.seq.push(i);
      if (window.Snd) Snd.ok();
      this.msg = { kind: 'ok', text: '맞아요!' };
      this.rerender();
      if (st.seq.length === a.items.length) this.finish(a.doneMsg);
    } else {
      this.errMsg((a.items[i] && a.items[i].fb) || '순서가 맞지 않아요. 다음 차례를 다시 생각해 봐요!');
      this.rerender();
    }
  },

  /* ---------- 3) form ---------- */
  htmlForm(a, st) {
    const rows = a.rows.map((r, ri) => {
      const ans = st.ans[ri];
      const opts = r.opts.map((o, oi) => {
        const txt = typeof o === 'string' ? o : o.t;
        const locked = ans != null;
        const cls = (ans === oi ? 'on' : '') + (locked ? ' lk' : '');
        return `<button class="fopt${cls}" onclick="BOARD.formPick(${ri},${oi})" ${locked ? 'disabled' : ''}>${this.esc(txt)}</button>`;
      }).join('');
      return `<div class="frow ${ans != null ? 'ok' : ''}">
        <b class="flabel">${this.esc(r.label)}</b>
        <div class="fopts">${opts}</div>
        ${ans != null && r.okNote ? `<small class="fnote">✓ ${this.esc(r.okNote)}</small>` : ''}
      </div>`;
    }).join('');
    return `<div class="frows">${rows}</div>`;
  },
  formPick(ri, oi) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (st.ans[ri] != null) return;
    const row = a.rows[ri];
    const good = row.ok;
    if (oi === good) {
      st.ans[ri] = oi;
      if (window.Snd) Snd.ok();
      this.msg = { kind: 'ok', text: row.okMsg || '맞아요!' };
      this.rerender();
      if (st.ans.every(x => x != null)) this.finish(a.doneMsg);
    } else {
      const o = row.opts[oi];
      this.errMsg((o && o.fb) || row.fb || '다시 생각해 봐요!');
      this.rerender();
    }
  },

  /* ---------- 4) pick ---------- */
  htmlPick(a, st) {
    const items = a.items.map((it, i) => `<button class="pitem ${st.on[i] ? 'on' : ''}" onclick="BOARD.pickToggle(${i})" ${st.done ? 'disabled' : ''}>
        <span class="bx">${st.on[i] ? '✓' : ''}</span><span>${this.esc(it.t)}</span></button>`).join('');
    return `<div class="pitems">${items}</div>
      ${st.done ? '' : `<div class="bfoot"><button class="bd-go" onclick="BOARD.go()">${this.esc(a.go || '확인')}</button></div>`}`;
  },
  pickToggle(i) {
    const H = this.H; if (!H || H.st.done) return;
    H.st.on[i] = !H.st.on[i];
    if (window.Snd) Snd.tap();
    this.msg = null;
    this.rerender();
  },
  go() {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    let ok = true, missed = 0, extra = 0;
    a.items.forEach((it, i) => {
      if (!!it.ok !== st.on[i]) { ok = false; if (it.ok) missed++; else extra++; }
    });
    if (ok) {
      if (window.Snd) Snd.ok();
      this.finish(a.doneMsg);
    } else {
      this.errMsg(a.fail || (missed ? '꼭 골라야 할 것이 더 있어요. 다시 살펴봐요!' : '고르지 않아도 되는 것이 들어 있어요. 다시 살펴봐요!'));
      this.rerender();
    }
  },

  /* ---------- 5) spots ---------- */
  htmlSpots(a, st) {
    const dots = (a.spots || []).map(sp => {
      const found = !!st.found[sp.key];
      return `<button class="spt ${found ? 'found' : ''}" style="left:${sp.x}%;top:${sp.y}%" onclick="BOARD.spot('${sp.key}')" aria-label="${this.esc(sp.label || '')}">
        <span class="spt-dot">${found ? '✓' : ''}</span>${found ? `<span class="spt-lab">${this.esc(sp.label || '')}</span>` : ''}</button>`;
    }).join('');
    const need = (a.find || []).map(k => { const sp = (a.spots || []).find(s => s.key === k) || {}; return `<span class="sneed ${st.found[k] ? 'on' : ''}">${st.found[k] ? '✓ ' : ''}${this.esc(sp.label || k)}</span>`; }).join('');
    return `<div class="sneed-row"><small>찾을 곳</small>${need}<button class="bzoom" onclick="ITEMVIEW.open('p-floor')">🔍 안내도 크게 보기</button></div>
      <div class="spt-wrap"><img class="spt-img" src="img/${a.img || 'prop-floor-guide.png'}" alt="층별 안내도">${dots}</div>`;
  },
  spot(key) {
    const H = this.H; if (!H || H.st.done) return;
    const a = H.act, st = H.st;
    if (st.found[key]) return;
    if ((a.find || []).indexOf(key) >= 0) {
      st.found[key] = true;
      if (window.Snd) Snd.ok();
      const left = a.find.filter(k => !st.found[k]).length;
      this.msg = { kind: 'ok', text: left ? '찾았어요! ' + left + '곳 남았어요.' : '모두 찾았어요!' };
      this.rerender();
      if (left === 0) this.finish(a.doneMsg);
    } else {
      const sp = (a.spots || []).find(s => s.key === key) || {};
      this.errMsg((sp.label ? `여기는 ‘${sp.label}’이에요. ` : '') + (a.wrong || '찾는 곳이 아니에요. 다시 찾아봐요!'));
      this.rerender();
    }
  },

  /* ---------- checklist (SIT step2 / dock) ---------- */
  checklist(act, st) {
    st = st || this.initState(act);
    if (act.type === 'sort') {
      const left = st.placed.filter(x => x == null).length;
      return [{ t: `카드 ${act.items.length - left}/${act.items.length}개를 알맞은 칸에 넣기`, done: left === 0 }];
    }
    if (act.type === 'order') {
      return [{ t: `${act.items.length}단계를 차례대로 놓기 (${st.seq.length}/${act.items.length})`, done: st.seq.length === act.items.length }];
    }
    if (act.type === 'form') {
      const done = st.ans.filter(x => x != null).length;
      return [{ t: `${act.rows.length}칸 채우기 (${done}/${act.rows.length})`, done: done === act.rows.length }];
    }
    if (act.type === 'pick') {
      const n = st.on.filter(Boolean).length;
      return [{ t: `해당하는 것을 고르고 [${act.go || '확인'}] 누르기 (${n}개 고름)`, done: !!st.done }];
    }
    if (act.type === 'spots') {
      const n = (act.find || []).filter(k => st.found[k]).length;
      return [{ t: `안내도에서 ${(act.find || []).length}곳 찾기 (${n}/${(act.find || []).length})`, done: n === (act.find || []).length }];
    }
    return [];
  },

  /* ---------- locked preview (SIT step1 / SIM dock before board) ---------- */
  lockHtml(act) {
    const a = act || {};
    return `<div class="bd bd-lock">
      <div class="bd-head"><span class="bd-ico">${a.icon || '🏥'}</span><div class="bd-ht"><b>${this.esc(a.title || '병원 보드')}</b><small>${this.esc(a.hint || '1단계 정답을 고르면 열려요')}</small></div></div>
      ${this.artHtml(a)}
      <div class="bd-lockbox"><div class="lk-ic">🔒</div><b>왼쪽 1단계에서 알맞은 대처를 고르면<br>이 보드가 열려요!</b></div>
    </div>`;
  },

  /* ---------- rerender hooks ---------- */
  rerender() {
    const H = this.H; if (!H) return;
    const cb = H.cb;
    if (cb && cb.refresh) cb.refresh();
  }
};
