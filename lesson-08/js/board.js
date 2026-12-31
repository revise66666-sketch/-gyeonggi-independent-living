/* ============================================================
   BOARD — 8차시 표현·거절 보드 공통 부품 (상황 연습 · 실전 시뮬레이션 공용)
   반응 카드(얼굴 포트레이트) · 감정·단호함 온도계 · 말풍선 블록 조립(클릭+드래그)
   · AAC ‘싫어요’ 카드/손 신호 · 단서 칩 · 표
   ============================================================ */
'use strict';

window.BOARD = {
  /* ---------- 상대 반응 카드 (3D 얼굴 포트레이트 + 표정 배지) ---------- */
  react(r) {
    r = r || {};
    const tone = r.tone || 'calm';
    const av = r.avatar
      ? `<div class="react-av has-img" style="background-image:url(${esc(r.avatar)})"><span class="react-emoji">${r.face || '😐'}</span></div>`
      : `<div class="react-av"><span class="react-emoji solo">${r.face || '😐'}</span></div>`;
    return `<div class="react-card ${tone}" id="reactCard">
      ${av}
      <div class="react-meta">
        <div class="rm-top"><span class="rm-who">${esc(r.who || '상대의 지금 표정')}</span><span class="rm-label" id="reactLabel">${esc(r.label || '지켜보는 중')}</span></div>
        <div class="rm-line" id="reactLine">${esc(r.line || '상대가 지금 어떤 마음인지 살펴보세요.')}</div>
      </div>
    </div>`;
  },

  /* ---------- ① 감정·단호함 온도계 ---------- */
  dial(d, st, ns) {
    d = d || {}; st = st || {};
    const levels = window.L08_DIAL;
    const v = Math.max(0, Math.min(4, st.value == null ? 2 : +st.value));
    const L = levels[v];
    const ok = !!st.ok;
    const tgt = d.target || [2, 3];
    const zone = ok ? '맞춤!' : ('알맞은 온도 ' + (tgt[0] === tgt[1] ? tgt[0] : (tgt[0] + '~' + tgt[1])) + '단계');
    return `<div class="dial-box ${ok ? 'ok' : ''}" id="dialBox">
      <div class="dial-top">
        <div class="dial-face ${ok ? 'ok' : ''}" id="dialFace">${L.emoji}</div>
        <div class="dial-meta">
          <b id="dialLabel">${esc(L.label)}</b>
          <small id="dialSub">${esc(L.sub)}</small>
        </div>
        <button class="dial-btn" id="dialBtn" onclick="${ns}.dialConfirm()" ${ok ? 'disabled' : ''}>${ok ? '✓ 온도 맞춤!' : '이 온도로 말해요'}</button>
      </div>
      <div class="dial-q"><span>${esc(d.q || '내 마음을 어떻게 말할까요?')}</span><em class="dial-zone ${ok ? 'ok' : ''}" id="dialZone">${ok ? '✓ 맞춤!' : esc(zone)}</em></div>
      <div class="dial-track-wrap">
        <input type="range" class="dial-range" id="dialRange" min="0" max="4" step="1" value="${v}" ${ok ? 'disabled' : ''}
          oninput="${ns}.dialInput(this.value)" aria-label="감정·단호함 온도계">
        <div class="dial-ticks">${levels.map(x => `<span class="${x.n === v ? 'on' : ''}" data-n="${x.n}">${['참아요', '부드럽게', '싫어요', '단호하게', '화내요'][x.n]}</span>`).join('')}</div>
      </div>
      ${ok ? `<div class="dial-hint ok" id="dialHint">✓ ${esc(d.why || '')}</div>` : ''}
    </div>`;
  },

  /* ---------- ② 말풍선 블록 조립 (클릭 + 드래그 겸용 점선 드롭존) ---------- */
  bubble(b, st, ns) {
    b = b || {}; st = st || {};
    const slots = b.slots || [{ key: 'say', label: '내 마음·거절 말' }, { key: 'why', label: '이유·대안' }];
    const filled = st.filled || {};
    const usedIds = {};
    slots.forEach(sl => { if (filled[sl.key]) usedIds[filled[sl.key].id] = true; });
    const ok = slots.every(sl => filled[sl.key]);
    const wrongId = st.wrongId;
    const slotHtml = slots.map((sl, si) => {
      const f = filled[sl.key];
      return `<div class="bslot ${f ? 'filled' : ''} ${f ? 'ok' : ''}" id="slot-${sl.key}"
        ondragover="${ns}.dropOver(event,'${sl.key}')" ondragleave="${ns}.dropLeave(event)" ondrop="${ns}.dropBlock(event,'${sl.key}')"
        onclick="${ns}.slotHint('${sl.key}')" role="button" tabindex="0" aria-label="${esc(sl.label)} 칸">
        <span class="bsl-k">${si === 0 ? '①' : '②'} ${esc(sl.label)}</span>
        ${f ? `<b class="bsl-txt">${esc(f.t)}</b><span class="bsl-ok">✓</span>` : `<span class="bsl-h">여기에 <b>끌어다 놓거나</b> 아래 블록을 눌러요</span>`}
      </div>`;
    }).join('');
    const bank = (b.bank || []).map((bk, i) => {
      const used = !!usedIds[bk.id];
      return `<button class="bank-block ${used ? 'used' : ''} ${wrongId === bk.id ? 'wrong' : ''}" id="bb-${bk.id}" draggable="${used ? 'false' : 'true'}"
        data-idx="${i}" ondragstart="${ns}.dragBlock(event,${i})" ondragend="${ns}.dragEnd(event)" onclick="${ns}.blockClick(${i})">${esc(bk.t)}</button>`;
    }).join('');
    return `<div class="bubble-box ${ok ? 'ok' : ''}" id="bubbleBox">
      <div class="bub-preview">
        <span class="bub-av">💬</span>
        <div class="bub-lines">
          <div class="bub-line ${filled.say ? 'on' : ''}" id="bubSay">${filled.say ? esc(filled.say.t) : '내 말이 여기에 들어가요'}</div>
          <div class="bub-line why ${filled.why ? 'on' : ''}" id="bubWhy">${filled.why ? esc(filled.why.t) : '이유·대안이 여기에 들어가요'}</div>
        </div>
      </div>
      <div class="bslots">${slotHtml}</div>
      <div class="bank">${bank}</div>
    </div>`;
  },

  /* ---------- ③ AAC ‘싫어요’ 카드·손 신호 ---------- */
  aac(a, st, ns) {
    a = a || {}; st = st || {};
    const sel = st.selected || [];
    const ok = !!st.ok;
    return `<div class="aac-box ${ok ? 'ok' : ''}" id="aacBox">
      <div class="aac-grid">${(window.L08_AAC || []).map(c => {
        const on = sel.indexOf(c.id) >= 0;
        const bad = st.wrongId === c.id;
        return `<button class="aac-card ${on ? 'on' : ''} ${bad ? 'wrong' : ''}" id="aac-${c.id}" onclick="${ns}.aacPick('${c.id}')" ${ok ? 'disabled' : ''} aria-pressed="${on}">
          <span class="aac-ico">${c.icon}</span>
          <b>${esc(c.name)}</b>
          <small>${esc(c.sub)}</small>
          <span class="aac-tick">${on ? '✓' : ''}</span>
        </button>`;
      }).join('')}</div>
      ${ok ? `<div class="aac-done">✓ ${esc(a.why || '알맞은 신호 카드를 골랐어요!')}</div>` : ''}
    </div>`;
  },

  /* ---------- 현장 단서 카드 ---------- */
  clueGrid(clues, ns) {
    return `<div class="clue-grid">${clues.map((c, i) => `<button class="clue-card ${c.seen ? 'seen' : ''} ${c.need && !c.seen ? 'need' : ''}" onclick="${ns}.openClue(${i})" aria-label="${esc(c.name)} 확대해서 보기">
      <span class="ci">${c.icon || '🔎'}</span>
      <span class="ct"><b>${esc(c.name)}</b><small>🔍 눌러서 크게 보기</small></span>
      <span class="tick">${c.seen ? '✓' : ''}</span>
    </button>`).join('')}</div>`;
  },

  table(t) {
    if (!t) return '';
    return `<div class="tbl-wrap">
      ${t.title ? `<div class="tbl-cap">${esc(t.title)}</div>` : ''}
      <table class="tbl">
        <thead><tr>${(t.cols || []).map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${(t.rows || []).map((r, i) => `<tr class="${i === t.chg ? 'chg' : ''}">${r.map((cell, j) => `<td class="${j === 0 ? 'k' : (i === t.chg ? 'arrow' : '')}">${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
      ${t.note ? `<div class="tbl-note">${esc(t.note)}</div>` : ''}
    </div>`;
  },
};
