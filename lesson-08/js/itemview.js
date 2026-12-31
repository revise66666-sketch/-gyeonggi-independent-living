/* ============================================================
   ITEMVIEW — 단서 아이템 실물 확대 뷰
   메모지 · 안내 문서 · 표지판 · 사진 · 카드 · 이름표 · 시간표 · 메시지 캡처 · 영수증
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  resolve(item) {
    if (!item) return null;
    if (item.view) return item.view;
    return { kind: 'memo', tone: 'plain', title: item.name || '단서', lines: [item.sub || ''], foot: '' };
  },

  modal(item, closeJs) {
    const v = this.resolve(item);
    const c = closeJs || 'SIM.closeModal()';
    const head = v.img ? `<div class="iz-head"><img src="${esc(v.img)}" alt="${esc(item.name || '단서')} 클로즈업 사진"></div>` : '';
    return `<div class="iz-veil" onclick="if(event.target===this)${c}">
      <div class="iz-shell" role="dialog" aria-modal="true" aria-label="${esc(item.name || '단서')}">
        <div class="iz-stage"><div class="iz-inner">${head}${this.html(v)}</div></div>
        <div class="iz-bar">
          <span class="iz-cap">${esc(item.icon || '🔎')} ${esc(item.name || '단서')}</span>
          <button class="iz-close" onclick="${c}">닫기</button>
        </div>
      </div>
    </div>`;
  },

  html(v) {
    switch (v.kind) {
      case 'memo': return this.memo(v);
      case 'doc': return this.doc(v);
      case 'sign': return this.sign(v);
      case 'photo': return this.photo(v);
      case 'card': return this.card(v);
      case 'tag': return this.tag(v);
      case 'tt': return this.tt(v);
      case 'shot': return this.shot(v);
      case 'receipt': return this.receipt(v);
      case 'real': return this.real(v);
      default: return `<div class="iz-paper iz-doc"><h4>${esc(v.title || '')}</h4><p class="iz-doc-note">${esc(v.sub || '')}</p></div>`;
    }
  },

  memo(v) {
    return `<div class="iz-paper iz-memo tone-${esc(v.tone || 'yellow')}">
      <span class="iz-tape"></span>
      <div class="iz-memo-pin">${v.pin || '📌'}</div>
      <div class="iz-memo-h">${esc(v.title || '')}</div>
      <div class="iz-memo-lines">${(v.lines || []).map(l => `<p>${esc(l)}</p>`).join('')}</div>
      ${v.foot ? `<div class="iz-memo-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
  doc(v) {
    return `<div class="iz-paper iz-doc">
      <div class="iz-doc-top"><span class="iz-doc-org">${esc(v.org || '')}</span><span class="iz-doc-tag">${esc(v.tag || '안내')}</span></div>
      <h4>${esc(v.title || '')}</h4>
      <div class="iz-doc-rule"></div>
      <div class="iz-doc-rows">${(v.rows || []).map(r => `<div class="iz-doc-row"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div>
      ${v.note ? `<p class="iz-doc-note">${esc(v.note)}</p>` : ''}
      <div class="iz-doc-foot">${esc(v.foot || '')}</div>
    </div>`;
  },
  sign(v) {
    return `<div class="iz-sign-wrap">
      <div class="iz-sign tone-${esc(v.tone || 'green')}">
        <span class="iz-sign-ico">${v.icon || '🪧'}</span>
        <b>${esc(v.main || '')}</b>
        <small>${esc(v.sub || '')}</small>
      </div>
      <div class="iz-sign-post"></div>
      ${v.foot ? `<div class="iz-sign-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
  photo(v) {
    const m = v.mosaic;
    return `<div class="iz-photo">
      <div class="iz-photo-img" style="background-image:url(${v.src || 'img/st1.jpg'})">
        ${m ? `<span class="iz-photo-mosaic" style="left:${m.x}%;top:${m.y}%;width:${m.w}%;height:${m.h}%"></span>` : ''}
        ${v.callout ? `<span class="iz-photo-call">${esc(v.callout)}</span>` : ''}
      </div>
      <div class="iz-photo-cap">${esc(v.cap || '')}</div>
    </div>`;
  },
  card(v) {
    return `<div class="iz-idcard tone-${esc(v.tone || 'sense')}">
      <div class="iz-id-top"><span>${esc(v.org || '')}</span><span>${esc(v.cardType || 'CARD')}</span></div>
      <div class="iz-id-mid">
        <div class="iz-id-av">${esc(v.av || '?')}</div>
        <div><b>${esc(v.name || '')}</b><small>${esc(v.sub || '')}</small></div>
      </div>
      <div class="iz-id-num">${esc(v.number || '')}</div>
      ${v.foot ? `<div class="iz-id-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
  tag(v) {
    return `<div class="iz-tag-wrap">
      <div class="iz-tag">
        <span class="iz-tag-str"></span>
        <div class="iz-tag-board">
          <small>${esc(v.label || '')}</small>
          <b>${esc(v.name || '')}</b>
        </div>
      </div>
      <p class="iz-tag-note">${esc(v.note || '')}</p>
    </div>`;
  },
  tt(v) {
    return `<div class="iz-paper iz-tt">
      <div class="iz-tt-h"><b>${esc(v.title || '')}</b><span>${esc(v.day || '')}</span></div>
      <div class="iz-tt-grid">
        ${(v.rows || []).map(r => `<div class="iz-tt-row"><span class="t">${esc(r[0])}</span><span class="b">${esc(r[1])}</span><span class="p">${esc(r[2])}</span></div>`).join('')}
      </div>
      ${v.note ? `<p class="iz-tt-note">${esc(v.note)}</p>` : ''}
    </div>`;
  },
  shot(v) {
    return `<div class="iz-shot">
      <div class="iz-shot-head"><span class="dots"><i></i><i></i><i></i></span><b>${esc(v.title || '메시지 캡처')}</b><span class="r">💬</span></div>
      <div class="iz-shot-body">
        ${(v.threads || []).map((t, i) => `<div class="iz-shot-th">
          <div class="iz-shot-num">${esc(t.num)}</div>
          ${(t.msgs || []).map(x => `<div class="iz-sms in">${esc(x)}</div>`).join('')}
          ${t.link ? `<div class="iz-sms link">${esc(t.link)}</div>` : ''}
        </div>${i < v.threads.length - 1 ? '<div class="iz-shot-sep"></div>' : ''}`).join('')}
      </div>
      <div class="iz-shot-foot">${esc(v.foot || '')}</div>
    </div>`;
  },
  /* 실제 인쇄물/사물 고퀄리티 이미지 확대 뷰 */
  real(v) {
    return `<div class="iz-real">
      <div class="iz-real-img" style="background-image:url(${esc(v.src || '')})"></div>
      <div class="iz-real-body">
        <h4>${esc(v.title || '')}</h4>
        ${v.cap ? `<p class="iz-real-cap">${esc(v.cap)}</p>` : ''}
        ${(v.rows || []).length ? `<div class="iz-real-rows">${v.rows.map(r => `<div class="iz-real-row"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div>` : ''}
      </div>
    </div>`;
  },
  receipt(v) {
    return `<div class="iz-receipt-wrap">
      <div class="iz-receipt">
        <div class="iz-rc-top"><b>${esc(v.store || '카페')}</b><span>${esc(v.no || '')}</span></div>
        <div class="iz-rc-rule"></div>
        ${(v.items || []).map(it => `<div class="iz-rc-item"><span>${esc(it[0])}</span><b>${esc(it[1])}</b></div>`).join('')}
        <div class="iz-rc-rule"></div>
        <div class="iz-rc-total"><span>합계</span><b>${esc(v.total || '')}</b></div>
        <div class="iz-rc-barcode"></div>
        ${v.note ? `<div class="iz-rc-note">${esc(v.note)}</div>` : ''}
        <div class="iz-rc-foot">${esc(v.foot || '')}</div>
      </div>
    </div>`;
  },
};
