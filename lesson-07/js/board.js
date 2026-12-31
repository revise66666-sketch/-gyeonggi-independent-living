/* ============================================================
   BOARD — 🙏 도움 요청 & 감사 보드 (상황 연습 2단계 · 실전 시뮬레이션 공용)
   ⑴ 상대방 바쁨·표정 살피기 (3D 얼굴 포트레이트 + 말풍선)
   ⑵ [부르기] → [상황·필요한 것 말하기] → [감사 인사] 3단계 말풍선 블록 조립
      · 점선 드롭존에 클릭 또는 끌어다 놓기 (겸용)
      · 오선택 시 표정 급변 + -15 💔 플로팅 + 수습 안내 / 정답 시 +10 ❤️
   ============================================================ */
'use strict';

window.BOARD = {
  H: null,      // { bd, st, cb, hostId }
  _drag: null,
  _resetT: null,

  /* ---------- state ---------- */
  initState() {
    return { look: null, lookDone: false, slots: [null, null, null], wrong: null, sel: null, msg: null, done: false, face: null };
  },
  bubs(bd) {
    if (this.H && this.H.bubs) return this.H.bubs;
    return (bd.bub || []).map((b, i) => ({ i: i, slot: b[0], ok: !!b[1], t: b[2], fb: b[3] || '' }));
  },
  shuffle(list, seedText) {
    const a = list.slice();
    let seed = 2166136261;
    const s = String(seedText || 'L07');
    for (let k = 0; k < s.length; k++) { seed ^= s.charCodeAt(k); seed = Math.imul(seed, 16777619); }
    const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 10000) / 10000; };
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    // 같은 자리의 정답이 맨 앞·연속으로 몰리지 않게 한 번 더 섞는다
    a.forEach((b, i) => { b.i = i; });
    return a;
  },
  mount(bd, st, cb, hostId, seed) {
    if (!st || !Array.isArray(st.slots)) st = this.initState();
    this.clearT();
    const list = (bd.bub || []).map((b, i) => ({ i: i, slot: b[0], ok: !!b[1], t: b[2], fb: b[3] || '' }));
    const bubs = this.shuffle(list, seed || ((bd.who || 'b') + '|' + (bd.bub || []).length + '|' + (bd.bub || []).map(x => x[2]).join('/')));
    this.H = { bd: bd, st: st, cb: cb || {}, hostId: hostId, bubs: bubs };
    this._drag = null;
    this.render();
  },
  clear() { this.clearT(); this.H = null; this._drag = null; },
  clearT() { if (this._resetT) { clearTimeout(this._resetT); this._resetT = null; } },

  /* ---------- render ---------- */
  render() {
    const H = this.H; if (!H) return;
    const el = document.getElementById(H.hostId); if (!el) return;
    const bd = H.bd, st = H.st;
    const bubs = this.bubs(bd);
    const face = st.face || bd.face || '🙂';
    const lookDone = st.lookDone;
    const filled = st.slots.filter(x => x != null).length;
    const allDone = st.done;
    const lookStatus = lookDone ? (bd.lookOk.label || '잘 살폈어요') : '살펴보는 중';

    // ⑴ 상대 살피기
    let lookHtml;
    if (lookDone) {
      lookHtml = `<div class="db-observe good">
        <span class="db-o-ico">✓</span>
        <div class="db-o-tx"><b>${esc(bd.person ? '' : '')}${esc(bd.lookOk.label || '좋은 타이밍!')}</b><span>${esc(bd.lookOk.line || '')}</span></div>
      </div>`;
    } else {
      lookHtml = `<div class="db-look-q">${esc(bd.status || '상대가 지금 어떤 상태인지 살펴보세요.')}</div>
        <div class="db-look-opts">${(bd.look || []).map((o, i) => `<button class="db-look-btn ${st.look === i ? (o.ok ? 'ok' : 'bad') : ''}" onclick="BOARD.pickLook(${i})"><span class="db-r"><i></i></span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
    }

    // ⑵ 말풍선 3단계
    const slotsHtml = (window.L07_SLOTS || []).map((sl, i) => {
      const bi = st.slots[i];
      const b = bi != null ? bubs[bi] : null;
      const wrongHere = st.wrong && st.wrong.slot === i;
      if (b) {
        return `<div class="db-slot filled ${wrongHere ? 'wrong shake' : ''}" id="dbSlot${i}">
          <span class="db-slot-tag">${sl.ico} ${i + 1} ${esc(sl.label)}</span>
          <div class="db-bubble out"><span>${esc(b.t)}</span><i class="db-ok">${wrongHere ? '✕' : '✓'}</i></div>
        </div>`;
      }
      return `<div class="db-slot ${st.wrong && st.wrong.slot === i ? 'wrong shake' : ''}" id="dbSlot${i}" data-slot="${i}"
          onclick="BOARD.slotTap(${i})" ondragover="BOARD.dragOver(event,${i})" ondragleave="BOARD.dragLeave(event,${i})" ondrop="BOARD.drop(event,${i})">
        <span class="db-slot-tag">${sl.ico} ${i + 1} ${esc(sl.label)}</span>
        <div class="db-drop"><span class="db-drop-ico">⬇</span> 여기에 말풍선을 <b>끌어다 놓거나</b>, 말풍선을 눌러요<small>${esc(sl.hint)}</small></div>
      </div>`;
    }).join('');

    const poolHtml = bubs.filter(b => st.slots.indexOf(b.i) < 0).map(b => `<button class="db-bub ${b.ok ? '' : 'is-wrong'} ${this._drag === b.i ? 'dragging' : ''}" id="dbBub${b.i}" draggable="true"
        ondragstart="BOARD.dragStart(event,${b.i})" ondragend="BOARD.dragEnd(event,${b.i})" onclick="BOARD.bubTap(${b.i})" aria-label="${esc(b.t)}">
        <span class="db-bub-dot">💬</span><span class="db-bub-tx">${esc(b.t)}</span></button>`).join('');

    const msg = st.msg;
    const reply = allDone ? `<div class="db-reply">
        <div class="db-rp"><img src="${esc(bd.pt)}" alt="${esc(bd.who)}" class="db-pt sm"><span class="db-rface">${esc((bd.lookOk && bd.lookOk.face) || '😊')}</span></div>
        <div class="db-rbub"><b>${esc(bd.who)}</b> ${esc(bd.reply || '')}</div>
      </div>
      <div class="db-done">🎉 ${esc(bd.doneMsg || '도움 요청과 감사 인사를 잘 마쳤어요!')}</div>` : '';

    el.innerHTML = `<div class="dboard ${st.tone === 'bad' ? 'bad' : (lookDone || filled ? 'good' : '')} ${allDone ? 'is-done' : ''}">
      <div class="db-head">
        <span class="db-title">🙏 도움 요청 &amp; 감사 보드</span>
        <span class="db-prog">
          <i class="bp ${lookDone ? 'done' : ''}">살피기 ${lookDone ? '✓' : '0/1'}</i>
          <i class="bp ${filled === 3 ? 'done' : ''}">말풍선 ${filled}/3</i>
        </span>
      </div>
      <div class="db-body">
        <section class="bsec db-sec-look">
          <div class="bsec-h"><span class="ico">👀</span>① 상대방 바쁨·표정 살펴보기 <span class="cnt ${lookDone ? 'ok' : ''}">${esc(lookStatus)}</span></div>
          <div class="db-person">
            <div class="db-pt-wrap"><img src="${esc(bd.pt)}" alt="${esc(bd.who)} 3D 얼굴" class="db-pt"><span class="db-face ${st.tone === 'bad' ? 'bad' : (lookDone ? 'good' : '')}">${esc(face)}</span></div>
            <div class="db-pinfo"><b>${esc(bd.who)}</b><small>${esc(bd.role || '')}</small>
              <p><span class="db-qbub">“${esc(lookDone ? ((bd.lookOk && bd.lookOk.line) || '') : (bd.status || ''))}”</span></p></div>
          </div>
          ${lookHtml}
        </section>
        <section class="bsec db-sec-talk">
          <div class="bsec-h"><span class="ico">💬</span>② 3단계 말풍선 조립 <span class="cnt ${allDone ? 'ok' : ''}">${allDone ? '완성!' : '클릭 또는 끌어다 놓기'}</span></div>
          <div class="db-slots">${slotsHtml}</div>
          ${allDone ? reply : `<div class="db-pool-t">🎈 말풍선 블록 — 알맞은 말을 순서대로 넣어요</div>
          <div class="db-pool">${poolHtml}</div>
          ${msg ? `<div class="db-msg ${msg.kind}">${msg.kind === 'ok' ? '✓' : msg.kind === 'err' ? '!' : '💡'} ${esc(msg.text)}</div>` : ''}`}
        </section>
      </div>
      <div class="pop-layer" id="dbPop"></div>
    </div>`;
  },

  /* ---------- popup ---------- */
  pop(text, good) {
    const layer = document.getElementById('dbPop'); if (!layer) return;
    const d = document.createElement('div');
    d.className = 'pop ' + (good ? 'good' : 'bad');
    d.textContent = text;
    layer.appendChild(d);
    setTimeout(() => { try { d.remove(); } catch (e) { /* ignore */ } }, 1350);
  },

  /* ---------- ⑴ 표정·바쁨 살피기 ---------- */
  pickLook(i) {
    const H = this.H; if (!H) return;
    const st = H.st, bd = H.bd; if (st.lookDone) return;
    const o = (bd.look || [])[i]; if (!o) return;
    if (o.ok) {
      st.look = i; st.lookDone = true; st.face = (bd.lookOk && bd.lookOk.face) || '😊'; st.tone = 'good';
      st.msg = { kind: 'ok', text: (bd.lookOk && bd.lookOk.line) || '좋은 타이밍이에요!' };
      Snd.ok(); Snd.love();
      this.render(); this.pop('+10 ❤️', true);
      if (H.cb.onLook) { try { H.cb.onLook(); } catch (e) { /* ignore */ } }
      if (H.cb.refresh) { try { H.cb.refresh(); } catch (e) { /* ignore */ } }
    } else {
      st.look = i; st.face = (bd.lookBad && bd.lookBad.face) || '😥'; st.tone = 'bad';
      st.msg = { kind: 'err', text: o.fb || '아직은 때가 아니에요. 다시 살펴봐요.' };
      Snd.err(); Snd.broken();
      this.render(); this.pop('-15 💔', false);
      this.clearT();
      this._resetT = setTimeout(() => {
        if (this.H !== H) return;
        st.look = null; st.tone = '';
        if (!st.lookDone) st.face = bd.face || '🙂';
        this.render();
      }, 1700);
      if (H.cb.refresh) { try { H.cb.refresh(); } catch (e) { /* ignore */ } }
    }
  },

  /* ---------- ⑵ 말풍선 조립 ---------- */
  bubTap(i) {
    const H = this.H; if (!H || H.st.done) return;
    const slot = H.st.slots.findIndex(x => x == null);
    if (slot < 0) return;
    this.place(i, slot);
  },
  slotTap(s) {
    const H = this.H; if (!H || H.st.done) return;
    if (H.st.slots[s] != null) return;
    if (H.st.sel == null) {
      H.st.msg = { kind: 'hint', text: '아래 말풍선 블록을 먼저 누르거나, 블록을 이 칸으로 끌어다 놓아요.' };
      this.render(); return;
    }
    this.place(H.st.sel, s);
  },
  place(bi, slot) {
    const H = this.H; if (!H || H.st.done) return;
    const st = H.st, bd = H.bd, b = this.bubs(bd)[bi];
    if (!b || st.slots[slot] != null) return;
    const sl = (window.L07_SLOTS || [])[slot] || { label: '말풍선' };
    if (b.slot === slot && b.ok) {
      st.slots[slot] = bi; st.wrong = null; st.sel = null; st.tone = 'good';
      st.msg = { kind: 'ok', text: '좋아요! ' + (b.t.length > 22 ? b.t.slice(0, 22) + '…' : b.t) };
      Snd.ok(); Snd.love();
      const full = st.slots.every(x => x != null);
      if (full) { st.done = true; st.face = '🥳'; }
      this.render(); this.pop('+10 ❤️', true);
      if (full) {
        Snd.fanfare();
        if (H.cb.onDone) { try { H.cb.onDone(); } catch (e) { /* ignore */ } }
      } else if (H.cb.refresh) { try { H.cb.refresh(); } catch (e) { /* ignore */ } }
    } else {
      st.wrong = { bi: bi, slot: slot }; st.sel = null;
      st.face = (bd.lookBad && bd.lookBad.face) || '😟'; st.tone = 'bad';
      const fb = (b.slot === slot && b.fb) ? b.fb
        : (b.ok ? '이 말은 ‘' + ((window.L07_SLOTS || [])[b.slot] || {}).label + '’ 자리에 어울려요. 순서를 다시 생각해 봐요.'
          : (b.fb || '이 말은 어울리지 않아요. 다시 살펴봐요.'));
      st.msg = { kind: 'err', text: fb };
      Snd.err(); Snd.broken();
      this.render(); this.pop('-15 💔', false);
      const H2 = H;
      this.clearT();
      this._resetT = setTimeout(() => {
        if (this.H !== H2) return;
        H2.st.wrong = null; H2.st.tone = '';
        if (!H2.st.done) H2.st.face = H2.st.lookDone ? ((bd.lookOk && bd.lookOk.face) || '😊') : (bd.face || '🙂');
        this.render();
      }, 1500);
      if (H.cb.refresh) { try { H.cb.refresh(); } catch (e) { /* ignore */ } }
    }
  },

  /* ---------- drag & drop ---------- */
  dragStart(e, i) {
    if (!this.H || this.H.st.done) return;
    this._drag = i; this.H.st.sel = i;
    try { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'copy'; } catch (err) { /* ignore */ }
    const el = document.getElementById('dbBub' + i); if (el) el.classList.add('dragging');
  },
  dragEnd() {
    this._drag = null;
    document.querySelectorAll('.db-bub.dragging').forEach(el => el.classList.remove('dragging'));
    document.querySelectorAll('.db-slot.over').forEach(el => el.classList.remove('over'));
  },
  dragOver(e, s) {
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'copy'; } catch (err) { /* ignore */ }
    const el = document.getElementById('dbSlot' + s); if (el) el.classList.add('over');
  },
  dragLeave(e, s) {
    const el = document.getElementById('dbSlot' + s); if (el) el.classList.remove('over');
  },
  drop(e, s) {
    e.preventDefault();
    let i = this._drag;
    try { const d = e.dataTransfer.getData('text/plain'); if (d !== '' && d != null) i = +d; } catch (err) { /* ignore */ }
    this.dragEnd();
    if (i != null && !isNaN(i)) this.place(i, s);
  },
};
