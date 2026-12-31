/* ============================================================
   11차시 · 전화 화면 공용 조각 (상황 연습 · 실전 시뮬레이션 함께 사용)
   ============================================================ */

function phoneShell(inner, o) {
  o = o || {};
  return `<div class="phone ${o.cls || ''}"><div class="ph-frame"><div class="ph-screen ${o.scrCls || ''}" ${o.id ? `id="${o.id}"` : ''}>${inner}</div><div class="ph-island"></div></div></div>`;
}
function phStatus(time, batt, wifi) {
  time = time || '2:12'; batt = batt == null ? 76 : batt; wifi = wifi !== false;
  return `<div class="ph-status"><span>${esc(time)}</span><span class="st-r"><span class="wifi ${wifi ? '' : 'off'}" title="${wifi ? '' : '연결 없음'}">${wifi ? '▂▄▆' : '⚠ 끊김'}</span><span class="batt" style="--bw:${batt}%"></span></span></div>`;
}
function onAttr(js) { return String(js || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
function fmtPhone(d) {
  d = String(d || '');
  if (d.length <= 4) return d;
  if (d.indexOf('02') === 0) return d.length <= 6 ? d.replace(/(\d{2})(\d{0,4})/, '$1-$2') : d.replace(/(\d{2})(\d{7,8})$/, (m, a, b) => a + '-' + (b.length === 8 ? b.slice(0, 4) + '-' + b.slice(4) : b.slice(0, 3) + '-' + b.slice(3)));
  if (d.indexOf('0') === 0) {
    if (d.length <= 7) return d.replace(/(\d{3})(\d+)/, '$1-$2');
    if (d.length === 10) return d.replace(/(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3');
    return d.replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3').replace(/(\d{3})(\d{3})(\d{0,4})$/, (m, a, b, c) => c ? a + '-' + b + '-' + c : a + '-' + b);
  }
  return d;
}
function fmtTimer(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(sec / 60), s = sec % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
function fmtDur(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

/* ---------------- 수신 화면 ---------------- */
function csAvHtml(c, cls) {
  return `<span class="cs-av ${cls || ''} ${c.bad ? 'bad' : ''}">${c.photo ? `<img class="cs-av-img" src="${esc(c.photo)}" alt="">` : esc(c.av || '?')}</span>`;
}
function callIncomingHtml(c, o) {
  o = o || {};
  const slide = !!o.slide;
  const pb = slide ? ` onpointerdown="PhoneSlide.down(event)" onpointermove="PhoneSlide.move(event)" onpointerup="PhoneSlide.up(event)" onpointercancel="PhoneSlide.up(event)"` : '';
  return phStatus(o.time || '2:12', o.batt, o.wifi) +
    `<div class="callscr incoming">
      <div class="cs-top">
        ${csAvHtml(c, '')}
        <b class="cs-name">${esc(c.name || '모르는 번호')}</b>
        <span class="cs-num">${esc(c.num || '')}${c.sub ? ' · ' + esc(c.sub) : ''}</span>
        <em class="cs-bell">📳 전화가 와요</em>
      </div>
      <div class="cs-mid"><span class="cs-ripple"></span><span class="cs-ripple"></span></div>
      <div class="cs-btns">
        <button class="cs-round red" onclick="${onAttr(o.onDecline || '')}" aria-label="거절"><span class="cs-ic">📵</span><span>거절</span></button>
        <button class="cs-round green ${slide ? 'ring slidey' : ''}" onclick="${onAttr(o.onAccept || '')}" aria-label="받기"${pb}><span class="cs-ic">📞</span><span>${slide ? '↑ 밀어서 받기' : '받기'}</span></button>
      </div>
    </div>`;
}

/* 수신 버튼을 위로 밀면 받아져요 (그냥 눌러도 받아져요) */
const PhoneSlide = {
  down(e) {
    const b = e.currentTarget; if (!b || !b.classList.contains('slidey')) return;
    b._sy = e.clientY; b._dy = 0; b._drag = true; b._moved = false;
    b.classList.add('drag');
    try { b.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  },
  move(e) {
    const b = e.currentTarget; if (!b || !b._drag) return;
    const dy = Math.min(0, e.clientY - b._sy); b._dy = dy;
    if (Math.abs(dy) > 6) b._moved = true;
    b.style.transform = `translateY(${dy}px)`;
    b._armed = dy < -34;
    b.classList.toggle('armed', !!b._armed);
  },
  up(e) {
    const b = e.currentTarget; if (!b || !b._drag) return;
    b._drag = false; b.classList.remove('drag', 'armed');
    const armed = b._armed; const moved = b._moved;
    b.style.transform = '';
    if (armed) {
      b._selfClick = true;
      try { Snd.connect(); b.click(); } finally { b._selfClick = false; }
      b._skipClick = true; setTimeout(() => { b._skipClick = false; }, 80);
    } else if (moved) {
      b._skipClick = true; setTimeout(() => { b._skipClick = false; }, 80);
    }
  }
};
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('.cs-round.slidey') : null;
  if (b && b._skipClick && !b._selfClick) { e.stopPropagation(); e.preventDefault(); }
}, true);

/* ---------------- 연결 중 화면 ---------------- */
function callConnectingHtml(c, o) {
  o = o || {};
  return phStatus(o.time || '2:12', o.batt, o.wifi) +
    `<div class="callscr connecting">
      <div class="cs-top">
        ${csAvHtml(c, 'sm')}
        <b class="cs-name">${esc(c.name || '')}</b>
        <span class="cs-num">${esc(c.num || '')}</span>
      </div>
      <div class="cs-mid"><span class="cs-ripple"></span><span class="cs-ripple"></span><span class="cs-connecting">연결 중… 뚜— 뚜—</span></div>
      <div class="cs-btnrow"><button onclick="${onAttr(o.onCancel || '')}">발신 취소</button></div>
    </div>`;
}

/* ---------------- 통화 중 화면 ---------------- */
function callActiveHtml(c, o) {
  o = o || {};
  const btn = (hand, cls, ic, lab, extra) => {
    const dis = !hand;
    return `<button class="cs-g ${cls || ''} ${dis ? 'dis' : ''}" ${dis ? 'disabled' : `onclick="${onAttr(hand)}"`}><span>${ic}</span>${esc(lab)}${extra || ''}</button>`;
  };
  const memoCls = (o.memoDone ? 'done' : (o.next === 'memo' ? 'next' : ''));
  return phStatus(o.time || '2:12', o.batt, o.wifi) +
    `<div class="callscr active">
      <div class="cs-top">
        ${csAvHtml(c, 'sm')}
        <b class="cs-name">${esc(c.name || '')}</b>
        <span class="cs-num">${esc(c.num || '')}${c.sub ? ' · ' + esc(c.sub) : ''}</span>
        <span class="cs-timer" id="callTimer">${esc(o.timer || '00:00')}</span>
        <span class="cs-state">${esc(o.state || '통화 중')}</span>
      </div>
      ${o.caption ? `<div class="cs-cap ${o.mine ? 'mine' : ''}">${o.captionWho ? `<b>${esc(o.captionWho)}</b>` : ''}${esc(o.caption)}</div>` : ''}
      ${(!o.caption && o.capQuiet) ? `<div class="cs-cap quiet">${esc(o.capQuiet)}</div>` : ''}
      ${o.memoPrev ? `<div class="cs-memo-prev"><i>📝 내 메모</i>${esc(o.memoPrev)}</div>` : ''}
      ${o.extra || ''}
      <div class="cs-grid">
        ${btn(o.onSpeaker, o.speaker ? 'on' : '', '🔊', '스피커')}
        ${btn(o.onMute, o.mute ? 'on' : '', '🔇', '음소거')}
        ${btn(o.onMemo, memoCls, '📝', '메모')}
      </div>
      <button class="cs-end ${o.endRing ? 'ring' : ''}" onclick="${onAttr(o.onEnd || '')}" aria-label="통화 종료">📵</button>
      ${o.tray || ''}
      ${o.sheet || ''}
    </div>`;
}

/* ---------------- 통화 중 하단 말하기 선택판 (버튼을 누르면 대사가 바로 보여요) ---------------- */
function sayTrayHtml(o) {
  o = o || {};
  const opts = o.opts || [];
  if (!opts.length) return '';
  return `<div class="cs-tray ${o.muted ? 'muted' : ''}" id="csSayTray">
    <div class="cs-tray-h"><b>🎙️ ${esc(o.title || '무슨 말을 할까요?')}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</div>
    <div class="cs-tray-opts">${opts.map((op, i) => `<button class="cs-say" onclick="${onAttr(o.onPick)}(${i})">${esc(op.t || op)}</button>`).join('')}</div>
    ${o.muted ? '<div class="cs-tray-mute">🔇 음소거를 풀면 말할 수 있어요</div>' : ''}
  </div>`;
}

/* ---------------- 발신 키패드 화면 ---------------- */
function callDialerHtml(o) {
  o = o || {};
  const d = String(o.digits || '');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  return phStatus(o.time || '2:12', o.batt, o.wifi) +
    `<div class="callscr dialer">
      <div class="cs-top" style="padding-top:3%">
        <b class="cs-name">${esc(o.title || '전화 걸기')}</b>
        ${o.contact ? `<span class="cs-num">${esc(o.contact)}</span>` : ''}
      </div>
      <div class="cs-dialnum ${d ? '' : 'empty'}" id="csDialNum">${d ? esc(fmtPhone(d)) : esc(o.placeholder || '번호를 눌러요')}</div>
      <div class="cs-pad">${keys.map(k => `<button class="cs-key" onclick="${onAttr(o.onKey)}('${k}')" aria-label="${k}">${k}</button>`).join('')}</div>
      <div class="cs-dialrow">
        <span class="cs-ddel" style="visibility:hidden">⌫</span>
        <button class="cs-dcall ${d ? 'ring' : ''}" onclick="${onAttr(o.onCall || '')}" aria-label="발신">📞</button>
        <button class="cs-ddel" onclick="${onAttr(o.onDel || '')}" aria-label="한 자 지우기">⌫</button>
      </div>
      ${o.hint ? `<div class="cs-dialhint">${esc(o.hint)}</div>` : ''}
    </div>`;
}

/* ---------------- 통화 종료 · 최근 기록 → ⓘ 통화 상세 → 차단/스팸 신고 → 확인 ---------------- */
function callEndedHtml(c, o) {
  o = o || {};
  const head = phStatus(o.time || '2:12', o.batt, o.wifi);
  const dur = esc(o.dur || '0:03');
  const ui = o.ui || 'ended';
  const blocked = !!o.blocked, reported = !!o.reported;
  const statusNote = (blocked && reported)
    ? `<div class="cs-blocked">🚫 스팸으로 신고하고 차단했어요<br>이 번호로부터 전화·문자를 받지 않아요.</div>`
    : blocked
      ? `<div class="cs-blocked">🚫 차단한 번호예요<br>같은 번호가 다시 걸려와도 받지 않아요.</div>`
      : reported
        ? `<div class="cs-noted">🚨 스팸으로 신고했어요. 같은 번호가 다시 걸려와도 받지 않아요.</div>`
        : '';
  if (ui === 'detail') {
    const acts = [];
    if (!blocked && o.onBlock) acts.push(`<button class="cs-log-b danger" onclick="${onAttr(o.onBlock)}">🚫 이 번호 차단</button>`);
    if (!(blocked && reported) && o.onSpam) acts.push(`<button class="cs-log-b warn" onclick="${onAttr(o.onSpam)}">🚨 스팸 신고 및 차단</button>`);
    const cf = o.confirm;
    const sheet = cf ? `<div class="cs-sheet"><div class="cs-sheet-in cs-confirm">
        <b>${esc(cf.title || '이 번호를 차단할까요?')}</b>
        <p>${esc(cf.text || '차단하면 이 번호로부터 전화와 문자를 받지 않아요.')}</p>
        <div class="cs-sh-row">
          <button onclick="${onAttr(o.onCancelConfirm || '')}">취소</button>
          <button class="pri danger" onclick="${onAttr(o.onConfirm || '')}">${esc(cf.label || '차단하기')}</button>
        </div>
      </div></div>` : '';
    return head +
      `<div class="callscr ended detail">
        <div class="cs-top">
          <button class="cs-detail-back" onclick="${onAttr(o.onBack || '')}">‹ 최근 기록</button>
          <div class="cs-log-h" style="margin-top:3%">통화 상세</div>
          <div class="cs-log-card">
            ${csAvHtml(c, 'sm')}
            <div><b>${esc(c.num || c.name || '')}</b><small>${esc(c.name || '')}${c.sub ? ' · ' + esc(c.sub) : ''}</small></div>
          </div>
          <div class="cs-detail-rows">
            <div><span>통화 시간</span><b>${dur}</b></div>
            <div><span>구분</span><b>${blocked ? '차단한 번호' : (reported ? '스팸으로 신고함' : '모르는 번호')}</b></div>
          </div>
          ${statusNote}
          ${acts.join('')}
          ${o.extra || ''}
        </div>
        ${sheet}
      </div>`;
  }
  return head +
    `<div class="callscr ended">
      <div class="cs-top">
        <div class="cs-log-h">📵 통화가 끝났어요</div>
        <div class="cs-log-card">
          ${csAvHtml(c, 'sm')}
          <div><b>${esc(c.name || '')}</b><small>${esc(c.num || '')} · 통화 시간 ${dur}</small></div>
        </div>
      </div>
      ${statusNote}
      ${o.onInfo ? `<div class="cs-recent-h">최근 기록</div>
        <div class="cs-recent">
          <span class="cs-rec-ic">📞</span>
          <span class="cs-rec-main"><b>${esc(c.num || '')}</b><small>${esc(o.stamp || '오늘')} · ${esc(c.name || '')}</small></span>
          <button class="cs-rec-info" onclick="${onAttr(o.onInfo)}" aria-label="통화 상세">ⓘ</button>
        </div>
        <div class="cs-recent-tip">번호 옆 <b>ⓘ</b>를 누르면 차단·스팸 신고를 할 수 있어요</div>` : ''}
      ${o.extra || ''}
      ${o.onRedial ? `<button class="cs-log-b ghost" onclick="${onAttr(o.onRedial)}">↩ 다시 걸기</button>` : ''}
      ${o.onClose ? `<button class="cs-log-b ghost" onclick="${onAttr(o.onClose)}">닫기</button>` : ''}
    </div>`;
}

/* ---------------- 통화 중 메모 시트 ---------------- */
function memoSheetHtml(o) {
  o = o || {};
  return `<div class="cs-sheet">
    <div class="cs-sheet-in">
      <div class="cs-sh-t"><span>📝 통화 중 메모</span><small>${esc(o.hint || '')}</small></div>
      <textarea class="cs-memo-ta" id="csMemoTa" placeholder="${esc(o.placeholder || '통화 내용을 적어요')}" oninput="${o.onInput}(this.value)">${esc(o.text || '')}</textarea>
      ${(o.chips || []).length ? `<div class="cs-mchips">${o.chips.map((c, i) => `<button class="cs-mchip" onclick="${o.onChip}(${i})">＋ ${esc(c)}</button>`).join('')}</div>` : ''}
      ${o.err ? `<div class="cs-memo-err">${esc(o.err)}</div>` : ''}
      ${o.ok ? `<div class="cs-memo-ok">${esc(o.ok)}</div>` : ''}
      <div class="cs-sh-row">
        <button onclick="${o.onClose}()">닫기</button>
        <button class="pri" onclick="${o.onSave}()">메모 저장 ✓</button>
      </div>
    </div>
  </div>`;
}

/* ---------------- 상황 연습 속 전화 속지(연락처 · 영수증 · 상황 카드) ---------------- */
function clueScreenHtml(o) {
  // o: { type:'contacts'|'receipt'|'clue', data, time, batt }
  const d = o.data || {};
  let body = '';
  if (o.type === 'contacts') {
    body = `<div class="card" style="margin-bottom:6px"><b>연락처</b>전화할 곳을 찾아 번호를 확인해요.</div>` +
      (d.rows || []).map(r => `<div class="clue-row"><span class="cr-ic">${esc(r.ic || r.name.slice(0, 1))}</span><span><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></div>`).join('');
  } else if (o.type === 'receipt') {
    body = `<div class="receipt-paper"><b>${esc(d.shop)}</b>${(d.lines || []).map(x => `<div>${esc(x)}</div>`).join('')}<div class="rp-num">${esc(d.num)}</div></div>
      <div class="card hi">영수증의 <b style="display:inline">매장 번호</b>로 전화해요.</div>`;
  } else {
    body = (d.rows || []).map(r => `<div class="clue-row"><span class="cr-ic">${esc(r.ic || '•')}</span><span><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></div>`).join('');
  }
  return phStatus(o.time || '2:12', o.batt, o.wifi) +
    `<div class="ph-head" style="background:#fbfbfc">
      <span class="av" style="background:#E0F2FE;color:#0284C7">📒</span>
      <span class="who"><b>${esc(d.title || (o.type === 'contacts' ? '연락처' : o.type === 'receipt' ? '영수증' : '내 메모'))}</b><span>${esc(d.sub || '오른쪽 화면을 보고 확인해요')}</span></span>
    </div>
    <div class="ph-body" style="padding-top:3%">${body}</div>`;
}

/* ---------------- 단서·소지품 확대 뷰 (가방 아이템을 누르면 실물처럼 커다랗게 보여요) ---------------- */
function cluePaperHtml(it) {
  it = it || {};
  const k = it.kind || 'card';
  if (k === 'receipt') {
    return `<div class="clue-paper cp-receipt">
      <div class="rcp-t">영수증</div>
      <div class="rcp-shop">${esc(it.shop || it.title || '')}</div>
      <div class="rcp-dash"></div>
      ${(it.lines || []).map(l => `<div class="rcp-line">${esc(l)}</div>`).join('')}
      <div class="rcp-dash"></div>
      ${it.label ? `<div class="rcp-lab">${esc(it.label)}</div>` : ''}
      <div class="rcp-num">${esc(it.num || '')}</div>
      <div class="rcp-barcode"></div>
      <div class="rcp-thanks">오늘도 찾아 주셔서 감사합니다</div>
    </div>`;
  }
  if (k === 'memo') {
    return `<div class="clue-paper cp-memo">
      <span class="cp-tape"></span>
      <div class="memo-who">${esc(it.who || '가족이 붙인 메모')}</div>
      ${(it.lines || []).map(l => `<div class="memo-line">${l}</div>`).join('')}
    </div>`;
  }
  if (k === 'notice') {
    return `<div class="clue-paper cp-notice">
      <div class="nt-head"><span>📌 안내문</span><b>${esc(it.title || '')}</b></div>
      <div class="nt-rows">${(it.rows || []).map(r => `<div class="nt-row"><span class="nt-k">${esc(r[0])}</span><b class="nt-v">${esc(r[1])}</b></div>`).join('')}</div>
      <div class="nt-foot">${esc(it.foot || '')}</div>
    </div>`;
  }
  if (k === 'schedule') {
    return `<div class="clue-paper cp-schedule">
      <div class="sch-head">📅 ${esc(it.title || '실습 시간표')}</div>
      <div class="sch-grid">${(it.rows || []).map(r => `<div class="sch-row"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div>
      <div class="sch-foot">${esc(it.foot || '')}</div>
    </div>`;
  }
  if (k === 'contact') {
    return `<div class="clue-paper cp-contact">
      <div class="ct-head">📒 ${esc(it.title || '연락처')}</div>
      ${(it.rows || []).map(r => `<div class="ct-row"><span class="ct-av">${esc(r.ic || String(r.name || '?').slice(0, 1))}</span><span class="ct-t"><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span></div>`).join('')}
    </div>`;
  }
  if (k === 'bus') {
    return `<div class="clue-paper cp-bus">
      <div class="bus-head">🚌 ${esc(it.title || '버스 지연 안내')}</div>
      ${(it.lines || []).map((l, i) => `<div class="bus-line ${i === 0 ? 'big' : ''}">${esc(l)}</div>`).join('')}
    </div>`;
  }
  if (k === 'sign') {
    return `<div class="clue-paper cp-sign">
      <div class="sg-ico">🚌</div>
      <div class="sg-name">${esc(it.title || '')}</div>
      <div class="sg-sub">${esc(it.sub || '버스 정류장')}</div>
      ${it.badge ? `<div class="sg-badge">${esc(it.badge)}</div>` : ''}
    </div>`;
  }
  if (k === 'seat') {
    return `<div class="clue-paper cp-seat">
      <div class="seat-scene"><span class="seat-win">🪟</span><span class="seat-ico">🪑</span></div>
      <div class="seat-name">${esc(it.title || '창가 자리')}</div>
      ${(it.lines || []).map(l => `<div class="seat-line">${esc(l)}</div>`).join('')}
    </div>`;
  }
  if (k === 'friend') {
    return `<div class="clue-paper cp-friend">
      <div class="fr-ico">🤕</div>
      <div class="fr-name">${esc(it.who || it.title || '다친 친구')}</div>
      ${(it.lines || []).map(l => `<div class="fr-line">${l}</div>`).join('')}
    </div>`;
  }
  if (k === 'bag') {
    return `<div class="clue-paper cp-bag">
      <div class="bag-head">👜 ${esc(it.title || '검은 가방')}</div>
      <div class="bag-tag">🔑 노란 키링</div>
      <div class="bag-rows">${(it.items || []).map(r => `<div class="bag-row"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div>
      <div class="bag-foot">${esc(it.foot || '가방 안 소지품이 모두 그대로 있어요!')}</div>
    </div>`;
  }
  if (k === 'situation') {
    return `<div class="clue-paper cp-situation">
      <div class="st-head">📋 ${esc(it.title || '지금 상황')}</div>
      ${(it.rows || []).map(r => `<div class="st-row"><span class="st-ic">${esc(r.ic || '•')}</span><span><b>${esc(r.name)}</b><small>${esc(r.sub || '')}</small></span></div>`).join('')}
    </div>`;
  }
  return `<div class="clue-paper cp-plain">
    <div class="cp-title">${esc(it.icon || '📄')} ${esc(it.name || it.title || '')}</div>
    <div class="cp-body">${esc(it.sub || '')}</div>
  </div>`;
}
/* closeFn: 전역 닫기 함수 이름 (예: 'SIM.closeModal' / 'SIT.closeClue') */
function clueZoomHtml(it, closeFn) {
  it = it || {};
  const c = closeFn || 'SIM.closeModal';
  let body;
  if (it.img) {
    /* 실물 인쇄물·화면 이미지 (생성 이미지) — 종이 모양 대신 그대로 크게 보여 준다 */
    body = `<div class="cz-real"><img src="${esc(it.img)}" alt="${esc(it.name || it.title || '단서')} 실물 사진"></div>` + (it.caption ? `<div class="cz-cap">${esc(it.caption)}</div>` : '');
  } else {
    body = (it.photo ? `<div class="cz-photo"><img src="${esc(it.photo)}" alt="${esc(it.name || it.title || '단서')} 실물 사진"${it.photoPos ? ` style="object-position:${it.photoPos}"` : ''}></div>` : '') + cluePaperHtml(it);
  }
  return `<div class="clue-zoom" id="clueZoom" role="dialog" aria-modal="true" aria-label="${esc(it.name || '단서')} 확대 보기" onclick="if(event.target===this)${c}()">
    <div class="clue-zoom-in">
      <div class="clue-zoom-bar"><span class="cz-tag">🔍 ${esc(it.name || it.title || '단서')} · 크게 보기</span><button class="cz-x" onclick="${c}()" aria-label="닫기">✕</button></div>
      <div class="clue-zoom-stage"><div class="cz-stack">${body}</div></div>
      <button class="clue-zoom-close" onclick="${c}()">닫기</button>
    </div>
  </div>`;
}

function scrollPhone(id) {
  const sc = document.getElementById(id || 'svScreen');
  if (!sc) return;
  const b = sc.querySelector('.ph-body') || sc.querySelector('.app-body') || sc.querySelector('.home-scr');
  if (b) b.scrollTop = b.scrollHeight;
}
