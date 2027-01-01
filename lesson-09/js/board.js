/* ============================================================
   BOARD — 갈등 탐정 보드 공통 부품 (상황 연습 · 실전 시뮬레이션 공용)
   반응 카드 · 단서 카드 · 양쪽 마음 뒤집기 · 겸용 드롭존(클릭+드래그) · 표 · 한 줄 정리
   ============================================================ */
'use strict';

window.BOARD = {
  react(r) {
    r = r || {};
    const tone = r.tone || 'calm';
    const pic = r.pic || (typeof portraitKey === 'function' ? portraitKey(r.who) : 'boy');
    return `<div class="react-card ${tone}" id="reactCard">
      <div class="react-face" id="reactFace" data-pic="${pic}"><img class="rf-img" src="img/p-${pic}.jpg" alt="${esc(r.who || '상대')} 3D 얼굴"><span class="rf-em">${r.face || '😐'}</span></div>
      <div class="react-meta">
        <div class="rm-top"><span class="rm-who">${esc(r.who || '상대의 지금 표정')}</span><span class="rm-label" id="reactLabel">${esc(r.label || '지켜보는 중')}</span></div>
        <div class="rm-line" id="reactLine">${esc(r.line || '상대가 지금 어떤 마음인지 살펴보세요.')}</div>
      </div>
    </div>`;
  },

  clueGrid(clues, ns) {
    return `<div class="clue-grid">${clues.map((c, i) => `<button class="clue-card ${c.seen ? 'seen' : ''} ${c.need && !c.seen ? 'need' : ''}" onclick="${ns}.openClue(${i})" aria-label="${esc(c.name)} 확대해서 보기">
      <span class="ci">${c.icon || '🔎'}</span>
      <span class="ct"><b>${esc(c.name)}</b><small><img class="mag3d mini" src="img/3d/prop-magnifier.webp" alt="" draggable="false"> 눌러서 크게 보기</small></span>
      <span class="tick">${c.seen ? '✓' : ''}</span>
    </button>`).join('')}</div>`;
  },

  flips(flip, flipped, ns, badKey) {
    const card = (k, p) => {
      const on = !!flipped[k];
      return `<div class="flip ${on ? 'on' : ''} ${badKey === k ? 'bad shake' : ''}" id="flip${k.toUpperCase()}" onclick="${ns}.flip('${k}')" role="button" tabindex="0" aria-label="${esc(p.who)} 마음 카드 뒤집기">
        <div class="flip-in">
          <div class="flip-face flip-front">
            <span class="ff-face"><img class="ff-img" src="img/p-${typeof portraitKey === 'function' ? portraitKey(p.who) : 'boy'}.jpg" alt=""><span class="ff-em">${p.face || '😐'}</span></span>
            <span class="ff-who">${esc(p.who)}</span>
            <span class="ff-outer">${esc(p.outer)}</span>
            <span class="ff-hint">👆 눌러서 속마음 보기</span>
          </div>
          <div class="flip-face flip-back">
            <span class="fb-h">💭 ${esc(p.who)}의 속마음</span>
            <span class="fb-t">${esc(p.inner)}</span>
          </div>
        </div>
      </div>`;
    };
    return `<div class="flip-row">${card('a', flip.a)}${card('b', flip.b)}</div>`;
  },

  causes(st, ns) {
    st = st || {};
    const picked = st.picked ? causeOf(st.picked) : null;
    const wrong = st.wrongK && st.wrongK === st.picked;
    let dz;
    if (picked) {
      dz = `<div class="dropzone filled ${wrong ? 'wrong' : ''}" id="dropzone" ondragover="${ns}.dragOver(event)" ondragleave="${ns}.dragLeave(event)" ondrop="${ns}.dropCause(event)">
        <span class="dz-ico">${picked.icon}</span>
        <span class="dz-tx"><b>${esc(picked.label)}</b><small>${esc(wrong ? (st.wrongMsg || '다시 생각해 봐요.') : picked.sub)}</small></span>
        <span class="dz-ok">${wrong ? '✕' : '✓'}</span>
      </div>`;
    } else {
      dz = `<div class="dropzone" id="dropzone" ondragover="${ns}.dragOver(event)" ondragleave="${ns}.dragLeave(event)" ondropevent="return false" ondrop="${ns}.dropCause(event)">
        <span>🎯 진짜 원인 카드를 여기에 <b>끌어다 놓거나</b>, 눌러서 넣어요</span>
      </div>`;
    }
    return `${dz}
      <div class="cause-grid">${CAUSES.map(c => `<button class="cause-card ${st.picked === c.k && !wrong ? 'picked' : ''} ${st.wrongK === c.k ? 'wrong' : ''}" id="cause-${c.k}" draggable="true" data-k="${c.k}"
        ondragstart="${ns}.dragStart(event,'${c.k}')" ondragend="${ns}.dragEnd(event)" onclick="${ns}.pickCause('${c.k}')" aria-label="${esc(c.label)}">
        <span class="ico">${c.icon}</span><span class="cc-t"><b>${esc(c.label)}</b></span>
      </button>`).join('')}</div>`;
  },

  write(w, ns) {
    if (!w) return '';
    if (w.done) return `<div class="write-done">✓ ${esc(w.okText || '정리 완성!')}</div>`;
    return `<div class="write-box">
      <div class="write-q">${esc(w.q || '진짜 이유를 한 줄로 정리해 보세요.')}</div>
      <div class="write-chips">${(w.chips || []).map((c, i) => `<button class="qchip" onclick="${ns}.writeChip(${i})">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="write-row">
        <textarea id="writeTa" rows="2" placeholder="여기에 한 줄로 정리해 보세요" oninput="${ns}.writeInput(this.value)">${esc(w.value || '')}</textarea>
        <button class="write-btn" id="writeBtn" onclick="${ns}.writeSubmit()" ${(w.value || '').trim().length < 4 ? 'disabled' : ''}>정리<br>완성!</button>
      </div>
    </div>`;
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

  /* 드래그 앤 드롭 공통 */
  dragStart(owner, e, k) {
    owner._dragK = k;
    try { e.dataTransfer.setData('text/plain', k); e.dataTransfer.effectAllowed = 'copy'; } catch (err) { /* ignore */ }
    const el = document.getElementById('cause-' + k); if (el) el.classList.add('dragging');
  },
  dragEnd(owner, e) {
    owner._dragK = null;
    document.querySelectorAll('.cause-card.dragging').forEach(el => el.classList.remove('dragging'));
    const dz = document.getElementById('dropzone'); if (dz) dz.classList.remove('over');
  },
  dragOver(owner, e) {
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'copy'; } catch (err) { /* ignore */ }
    const dz = document.getElementById('dropzone'); if (dz) dz.classList.add('over');
  },
  dragLeave(owner, e) {
    const dz = document.getElementById('dropzone'); if (dz) dz.classList.remove('over');
  },
  dropCause(owner, e, ns) {
    e.preventDefault();
    let k = '';
    try { k = e.dataTransfer.getData('text/plain'); } catch (err) { k = ''; }
    if (!k) k = owner._dragK || '';
    BOARD.dragEnd(owner, e);
    if (k) owner.pickCause(k);
  },
};
