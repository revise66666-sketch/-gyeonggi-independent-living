/* ============================================================
   3차시 · 상황 연습 2단계 직접 해 보기 — 손 조작 체험 6종
   time      시간 막대·시계 슬라이더로 남는 시간 확인 → 시간 칸 배치
   priority  우선순위 저울 / 할 일 순서표 (눌러서 옮기기)
   cond      조건 체크리스트 비교판 체크 → 결정 도장
   aac       AAC 태블릿(TTS 말하기) / 말풍선 조립 전송
   flip      결과 카드 뒤집기 → 더 나은 선택으로 조정
   plan      계획표의 바뀐 칸 교체 → 상대에게 알림 말풍선
   ============================================================ */
'use strict';

function xpEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function xpMins(hhmm) { const p = String(hhmm).split(':'); return (+p[0]) * 60 + (+p[1]); }
function xpClock(m) { const h = Math.floor(m / 60) % 24, mm = m % 60; return `${h}:${String(mm).padStart(2, '0')}`; }
function xpSpeak(text) {
  try {
    if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = 0.95; u.pitch = 1.0;
      window.speechSynthesis.speak(u);
    }
  } catch (e) { /* ignore */ }
}

const XP = {
  /* ---------------- state ---------------- */
  init(E) {
    const base = { done: false, msg: '', msgTone: '', sel: null };
    if (!E) return base;
    if (E.type === 'thinkcard' || E.type === 'smallstart') return EXT03.init(E);
    switch (E.type) {
      case 'time': return Object.assign(base, { val: 0, slid: false, slot: null, tried: false });
      case 'priority':
        if (E.mode === 'scale') return Object.assign(base, { placed: E.items.map(() => null) });
        return Object.assign(base, { slots: E.cards.map(() => null) });
      case 'cond': return Object.assign(base, { checked: E.cands.map(c => c.items.map(() => false)), stamp: null });
      case 'aac': return Object.assign(base, { toks: [], spoke: false, sent: false });
      case 'flip': return Object.assign(base, { flipped: E.cards.map(() => false), fix: null });
      case 'plan': return Object.assign(base, { placed: null, notified: null });
    }
    return base;
  },

  matchAac(E, A) {
    const m = A.toks || [];
    if (m.length !== E.target.length) return false;
    for (let i = 0; i < E.target.length; i++) if (m[i] !== E.target[i]) return false;
    return true;
  },

  /* ---------------- checklist (left column, step 2) ---------------- */
  checklist(E, A) {
    if (!E || !A) return [];
    if (E.type === 'thinkcard' || E.type === 'smallstart') return EXT03.checklist(E, A);
    if (E.type === 'time') {
      return [
        { t: `시간 막대를 ${E.taskTarget}${E.unit || '분'}에 맞추기`, done: A.slid },
        { t: E.placeLabel || '알맞은 시간 칸에 놓기', done: A.slot != null && E.slots[A.slot] && E.slots[A.slot].ok },
        { t: `[${E.go}] 누르기`, done: !!A.done },
      ];
    }
    if (E.type === 'priority') {
      if (E.mode === 'scale') {
        const n = E.items.filter(x => A.placed[E.items.indexOf(x)] != null).length;
        return [
          { t: `카드를 저울에 나누기 (${n}/${E.items.length})`, done: n === E.items.length },
          { t: `[${E.go}] 누르기`, done: !!A.done },
        ];
      }
      const n = A.slots.filter(v => v != null).length;
      return [
        { t: `1·2·3번 자리에 카드 놓기 (${n}/${E.cards.length})`, done: n === E.cards.length },
        { t: `[${E.go}] 누르기`, done: !!A.done },
      ];
    }
    if (E.type === 'cond') {
      let tot = 0, on = 0;
      E.cands.forEach((c, ci) => c.items.forEach((it, ii) => { if (it.ok) { tot++; if (A.checked[ci][ii]) on++; } }));
      return [
        { t: `후보마다 맞는 조건 체크하기 (${on}/${tot})`, done: on === tot },
        { t: '알맞은 후보에 결정 도장 찍기', done: A.stamp === E.decide },
        { t: `[${E.go}] 누르기`, done: !!A.done },
      ];
    }
    if (E.type === 'aac') {
      const ok = this.matchAac(E, A);
      return [
        { t: '낱말을 눌러 문장 완성하기', done: ok },
        { t: `[${E.go}] 누르기`, done: !!A.done },
      ];
    }
    if (E.type === 'flip') {
      const k = A.flipped.filter(Boolean).length;
      return [
        { t: `결과 카드 모두 뒤집기 (${k}/${E.cards.length})`, done: k === E.cards.length },
        { t: '더 나은 선택으로 조정하기', done: A.fix != null && E.fixes[A.fix] && E.fixes[A.fix].ok },
        { t: `[${E.go}] 누르기`, done: !!A.done },
      ];
    }
    if (E.type === 'plan') {
      return [
        { t: '바뀐 칸에 맞는 카드로 교체하기', done: A.placed != null },
        { t: (E.bubbleLabel || '상대에게 알리기'), done: A.notified != null },
        { t: `[${E.go}] 누르기`, done: !!A.done },
      ];
    }
    return [];
  },

  /* ---------------- common html ---------------- */
  head(E) {
    return `<div class="bd-head"><span class="bd-ico">${E.icon || '✏️'}</span><div class="bd-ht"><b>${xpEsc(E.title || '직접 해 보기')}</b>${E.sub ? `<small>${xpEsc(E.sub)}</small>` : ''}</div></div>`;
  },
  hint(m) { return m ? `<div class="xp-msg ${SIT.A && SIT.A.msgTone ? 't-' + SIT.A.msgTone : ''}">${xpEsc(m)}</div>` : ''; },
  doneBar(E) { return `<div class="bd-done">🎉 ${xpEsc(E.doneMsg || '완료!')}</div>`; },
  goBtn(E, ready) {
    return `<button class="xp-go ${ready ? '' : 'off'}" onclick="XP.act('go')" ${ready ? '' : 'aria-disabled="true"'}>${xpEsc(E.go || '완료')}</button>`;
  },

  html(E, A) {
    if (!E) return '';
    let body = '';
    if (E.type === 'time') body = this.htmlTime(E, A);
    else if (E.type === 'priority') body = E.mode === 'scale' ? this.htmlScale(E, A) : this.htmlOrder(E, A);
    else if (E.type === 'cond') body = this.htmlCond(E, A);
    else if (E.type === 'aac') body = this.htmlAac(E, A);
    else if (E.type === 'flip') body = this.htmlFlip(E, A);
    else if (E.type === 'plan') body = this.htmlPlan(E, A);
    else if (E.type === 'thinkcard') body = EXT03.htmlThink(E, A);
    else if (E.type === 'smallstart') body = EXT03.htmlSmall(E, A);
    return `<div class="xp xt-${E.type} ${A.done ? 'is-done' : ''} ${A.anim ? 'anim-' + A.anim : ''}" data-xtype="${E.type}">
      ${this.head(E)}${body}${this.hint(A.msg)}${A.done ? this.doneBar(E) : ''}
    </div>`;
  },

  /* ================= TIME ================= */
  htmlTime(E, A) {
    const unit = E.unit || '분';
    const pct = Math.max(0, Math.min(100, A.val / E.max * 100));
    const bpct = Math.max(0, Math.min(100, E.budget / E.max * 100));
    const over = A.val > E.budget;
    const left = E.budget - A.val;
    let verdict = '슬라이더를 움직여 필요한 시간을 맞춰 보세요.';
    let vtone = '';
    if (A.val > 0) {
      if (over) { verdict = `⏰ ${A.val - E.budget}${unit}이 부족해요!`; vtone = 'bad'; }
      else if (left <= 5) { verdict = `🟡 ${left}${unit} 남아요 · 여유가 적어요`; vtone = 'warn'; }
      else { verdict = `🟢 ${left}${unit} 남아요`; vtone = 'good'; }
    }
    const fixed = (E.fixed || []).length
      ? `<div class="xp-fixed">${E.fixed.map(f => `<span class="xp-fchip">✓ ${xpEsc(f)}</span>`).join('')}</div>` : '';
    let html = `<div class="xp-time-top">
      <div class="xp-budget"><span>${xpEsc(E.budgetLabel)}</span><b>${E.budget}${unit}</b></div>
      <div class="xp-need ${over ? 'over' : ''}"><span>${xpEsc(E.taskLabel)}</span><b>${A.val}${unit}</b></div>
    </div>
    ${fixed}
    <div class="xp-bar-wrap">
      <div class="xp-bar ${over ? 'over' : ''}">
        <i id="xpFill" style="width:${pct}%"></i>
        <span class="xp-budget-line" style="left:${bpct}%"><em>${E.budget}${unit}</em></span>
      </div>
      <div class="xp-ruler"><span>0${unit}</span><span>${Math.round(E.max / 2)}${unit}</span><span>${E.max}${unit}</span></div>
    </div>
    <div class="xp-range-row">
      <button class="xp-step" onclick="XP.act('tstep',-1)" aria-label="줄이기">−</button>
      <input id="xpRange" class="xp-range" type="range" min="0" max="${E.max}" step="1" value="${A.val}" aria-label="${xpEsc(E.taskLabel)} 시간" oninput="XP.act('tinput',this.value)" onchange="XP.act('tchange',this.value)">
      <button class="xp-step" onclick="XP.act('tstep',1)" aria-label="늘리기">＋</button>
    </div>
    <div class="xp-verdict ${vtone}" id="xpVerdict">${verdict}</div>`;
    if (A.slid) {
      html += `<div class="xp-place">
        <div class="xp-place-h">${xpEsc(E.placeLabel || '어디에 할까요?')} <span>${E.taskLabel} ${E.taskTarget}${unit} 확인!</span></div>
        <div class="xp-slots ${(E.slots || []).length > 2 ? 'three' : ''}">
          ${E.slots.map((s, i) => {
            const on = A.slot === i, good = on && s.ok, bad = on && !s.ok;
            return `<button class="xp-slot ${on ? (s.ok ? 'ok' : 'no') : ''}" onclick="XP.act('tslot',${i})">
              <b>${xpEsc(s.t)}</b><small>${xpEsc(s.b || '')}</small>${good ? '<em>✓ 여기요!</em>' : (bad ? '<em>✗</em>' : '')}</button>`;
          }).join('')}
        </div>
      </div>`;
    } else {
      html += `<div class="xp-lockline">🔒 시간 막대를 <b>${E.taskTarget}${unit}</b>에 맞추면 시간 칸이 열려요</div>`;
    }
    const ready = A.slid && A.slot != null && E.slots[A.slot] && E.slots[A.slot].ok;
    html += `<div class="xp-foot">${this.goBtn(E, ready)}</div>`;
    return html;
  },

  /* ================= PRIORITY : SCALE ================= */
  htmlScale(E, A) {
    const placedN = A.placed.filter(v => v != null).length;
    const all = placedN === E.items.length;
    const tilt = all ? 0 : (A.placed.filter((v, i) => v != null && E.pans[v].side === 'must').length - A.placed.filter(v => v != null && E.pans[v].side === 'want').length) * 0;
    const pans = E.pans.map((p, pi) => {
      const items = E.items.map((it, i) => A.placed[i] === pi ? `<span class="xp-pan-item">${it.em} ${xpEsc(it.t)}</span>` : '').join('');
      return `<button class="xp-pan pan-${pi} ${A.sel != null ? 'ready' : ''}" onclick="XP.act('pan',${pi})">
        <span class="xp-pan-em">${p.em || '🌟'}</span>
        <b>${xpEsc(p.t)}</b>
        <span class="xp-pan-items">${items || '<em class="xp-pan-empty">여기로 옮겨요</em>'}</span>
      </button>`;
    }).join('');
    const tray = E.items.map((it, i) => {
      if (A.placed[i] != null) return '';
      return `<button class="xp-card ${A.sel === i ? 'sel' : ''}" onclick="XP.act('pick',${i})">
        <span class="xp-card-em">${it.em || '📌'}</span><span class="xp-card-t">${xpEsc(it.t)}</span></button>`;
    }).join('');
    const allPlaced = placedN === E.items.length;
    return `<div class="xp-scale">
      <div class="xp-beam ${allPlaced ? 'level' : ''}"><span></span></div>
      <div class="xp-pans">${pans}</div>
    </div>
    <div class="xp-tray-h">카드를 눌러 고른 뒤, 알맞은 접시를 눌러요 <b>${placedN}/${E.items.length}</b></div>
    <div class="xp-tray">${tray || '<span class="xp-empty">모든 카드를 다 나눴어요!</span>'}</div>
    <div class="xp-foot">${this.goBtn(E, allPlaced)}</div>`;
  },

  /* ================= PRIORITY : ORDER ================= */
  htmlOrder(E, A) {
    const n = E.cards.length;
    const placedN = A.slots.filter(v => v != null).length;
    let cum = E.start ? xpMins(E.start) : 0;
    const slotHtml = A.slots.map((ci, si) => {
      const c = ci != null ? E.cards[ci] : null;
      let tl = '';
      if (E.start) {
        if (c) { tl = `${xpClock(cum)} ~ ${xpClock(cum + c.m)}`; cum += c.m; }
        else tl = xpClock(cum) + ' ~';
      }
      return `<button class="xp-oslot ${c ? 'has' : ''} ${A.sel != null && !c ? 'ready' : ''}" onclick="XP.act('oslot',${si})">
        <span class="xp-ono">${si + 1}</span>
        ${c ? `<span class="xp-ocard"><em>${c.em || '📌'}</em><b>${xpEsc(c.t)}</b><small class="xp-min">${c.m}분</small></span>` : '<span class="xp-oempty">여기에 놓아요</span>'}
        ${tl ? `<span class="xp-otime ${(E.deadline && cum > xpMins(E.deadline)) ? 'late' : ''}">${tl}</span>` : ''}
      </button>`;
    }).join('');
    const tray = E.cards.map((c, i) => {
      if (A.slots.indexOf(i) >= 0) return '';
      return `<button class="xp-card ${A.sel === i ? 'sel' : ''}" onclick="XP.act('pick',${i})">
        <span class="xp-card-em">${c.em || '📌'}</span><span class="xp-card-t">${xpEsc(c.t)}</span><small class="xp-min">${c.m}분</small></button>`;
    }).join('');
    let dlInfo = '';
    if (E.deadline) {
      const end = E.start ? xpMins(E.start) + A.slots.reduce((s, ci) => s + (ci != null ? E.cards[ci].m : 0), 0) : null;
      const late = end != null && placedN === n && end > xpMins(E.deadline);
      dlInfo = placedN === n
        ? `<div class="xp-dl ${late ? 'late' : ''}">${late ? '⏰ ' : '✓ '}${E.start ? '9:00부터 하면 ' + xpClock(end) + '에 끝나요' : ''} · 약속 마감 ${E.deadline}</div>` : '';
    }
    return `<div class="xp-order">
      <div class="xp-oslots">${slotHtml}</div>
    </div>
    ${dlInfo}
    <div class="xp-tray-h">${A.sel != null ? '이제 놓을 자리를 눌러요' : '카드를 눌러 고른 뒤, 자리를 눌러요'} <b>${placedN}/${n}</b></div>
    <div class="xp-tray">${tray || '<span class="xp-empty">모두 놓았어요! 순서를 확인하고 버튼을 눌러요.</span>'}</div>
    <div class="xp-foot">${this.goBtn(E, placedN === n)}</div>`;
  },

  /* ================= COND ================= */
  htmlCond(E, A) {
    let tot = 0, on = 0;
    E.cands.forEach((c, ci) => c.items.forEach((it, ii) => { if (it.ok) { tot++; if (A.checked[ci][ii]) on++; } }));
    const cands = E.cands.map((c, ci) => {
      const stamped = A.stamp === ci;
      const items = c.items.map((it, ii) => {
        const on2 = A.checked[ci][ii];
        return `<button class="xp-citem ${on2 ? 'on' : ''}" onclick="XP.act('cchk',${ci},${ii})">
          <i>${on2 ? '✓' : ''}</i><span>${xpEsc(it.t)}</span></button>`;
      }).join('');
      return `<div class="xp-cand ${stamped ? 'stamped' : ''}">
        <div class="xp-cand-h"><span class="xp-cand-em">${c.em || '📦'}</span><b>${xpEsc(c.name)}</b></div>
        <div class="xp-citems">${items}</div>
        <button class="xp-stampbtn" onclick="XP.act('stamp',${ci})">${stamped ? '✓ 결정됨' : '이 후보로 결정'}</button>
        ${stamped ? `<div class="xp-stamp">${xpEsc(E.stampText || '결정')}</div>` : ''}
      </div>`;
    }).join('');
    const ready = A.stamp === E.decide;
    return `<div class="xp-conds">${(E.conds || []).map(c => `<span class="xp-cond-chip">${xpEsc(c)}</span>`).join('')}</div>
    <div class="xp-cands">${cands}</div>
    <div class="xp-foot">${this.goBtn(E, ready)}</div>`;
  },

  /* ================= AAC ================= */
  htmlAac(E, A) {
    const ok = this.matchAac(E, A);
    const tokens = A.toks.map((t, i) => `<span class="xp-tok">${xpEsc(t)}</span>`).join('');
    if (E.mode === 'tablet') {
      const tiles = E.tiles.map((t, i) => `<button class="xp-tile" onclick="XP.act('aac',${i})">
        <span class="xp-tile-em">${t.em || '🔤'}</span><b>${xpEsc(t.t)}</b></button>`).join('');
      let feedback = '';
      if (A.spoke) {
        feedback = `<div class="xp-aac-say">
          <div class="xp-saywd"><span class="xp-wave"><i></i><i></i><i></i><i></i><i></i></span> 🔊 “${xpEsc(E.say)}”</div>
          <div class="xp-say-reply"><span class="xp-say-who">${xpEsc(E.who || '선생님')}</span>${xpEsc(E.reply || '')}</div>
        </div>`;
      }
      return `<div class="xp-tablet">
        <div class="xp-tablet-top"><span class="xp-tdot"></span><span>AAC 말하기</span><span class="xp-tbat">🔋 82%</span></div>
        <div class="xp-screen">
          <div class="xp-aac-bar"><span class="xp-aac-msg">${tokens || '<em>낱말을 눌러 문장을 만들어요</em>'}</span>
            <button class="xp-tool" onclick="XP.act('aback')" aria-label="한 낱말 지우기">⌫</button>
            <button class="xp-tool" onclick="XP.act('aclear')">지우기</button>
          </div>
          <div class="xp-tiles">${tiles}</div>
          <button class="xp-saybtn ${ok ? '' : 'off'}" onclick="XP.act('asay')">${xpEsc(E.go || '🔊 말하기')}</button>
        </div>
        ${feedback}
      </div>`;
    }
    /* bubble mode */
    let fb = '';
    if (A.sent) {
      fb = `<div class="xp-chat-log">
        <div class="xp-bub me">${xpEsc(E.target.join(' '))}</div>
        <div class="xp-bub them"><b>${xpEsc(E.who2 || E.who || '친구')}</b>${xpEsc(E.reply || '')}</div>
      </div>`;
    }
    return `<div class="xp-chat">
      <div class="xp-chat-top"><span class="xp-chat-av">${xpEsc((E.who || '친구')[0] || '친')}</span><b>${xpEsc(E.who || '친구')}</b></div>
      <div class="xp-chat-body">
        ${fb || '<div class="xp-chat-empty">보낼 문장을 아래 낱말로 만들어요</div>'}
      </div>
      <div class="xp-aac-bar"><span class="xp-aac-msg">${tokens || '<em>낱말을 눌러 문장을 만들어요</em>'}</span>
        <button class="xp-tool" onclick="XP.act('aback')" aria-label="한 낱말 지우기">⌫</button>
        <button class="xp-tool" onclick="XP.act('aclear')">지우기</button>
      </div>
      <div class="xp-chips">${E.chips.map((t, i) => `<button class="xp-chipw" onclick="XP.act('aac',${i})">${xpEsc(t.t)}</button>`).join('')}</div>
      <button class="xp-saybtn ${ok ? '' : 'off'}" onclick="XP.act('asend')">${xpEsc(E.go || '보내기')}</button>
    </div>`;
  },

  /* ================= FLIP ================= */
  htmlFlip(E, A) {
    const allFlipped = A.flipped.every(Boolean);
    const cards = E.cards.map((c, i) => {
      const f = A.flipped[i];
      return `<button class="xp-flip ${f ? 'flipped' : ''} tone-${c.tone || 'good'}" onclick="XP.act('flip',${i})" aria-label="${xpEsc(c.front)} 카드 뒤집기">
        <span class="xp-flip-in">
          <span class="xp-flip-face xp-front"><em>${c.em || '❓'}</em><b>${xpEsc(c.front)}</b><small>눌러서 결과 보기</small></span>
          <span class="xp-flip-face xp-back"><small>${c.tone === 'bad' ? '이렇게 돼요' : '이렇게 돼요'}</small><b>${xpEsc(c.back)}</b></span>
        </span>
      </button>`;
    }).join('');
    let fix = '';
    if (allFlipped) {
      fix = `<div class="xp-fix">
        <div class="xp-fix-h">${xpEsc(E.fixLabel || '더 나은 선택으로 조정해요')}</div>
        <div class="xp-fixes">${E.fixes.map((f, i) => `<button class="xp-fixbtn ${A.fix === i && f.ok ? 'ok' : ''}" onclick="XP.act('fix',${i})">${xpEsc(f.t)}</button>`).join('')}</div>
      </div>`;
    } else {
      fix = `<div class="xp-lockline">🔒 결과 카드 <b>${E.cards.length}장</b>을 모두 뒤집어 보세요</div>`;
    }
    const ready = allFlipped && A.fix != null && E.fixes[A.fix] && E.fixes[A.fix].ok;
    return `<div class="xp-flips">${cards}</div>${fix}<div class="xp-foot">${this.goBtn(E, ready)}</div>`;
  },

  /* ================= PLAN ================= */
  /* [현실감 업] 종이 시간표 양식(step2-timetable.png 1400×950) 위에 계획 행을 HTML 로 얹는다 — manifest.overlay.rows % */
  TT_ROWS: [
    { x: 20.43, y: 22.11, w: 67.57, h: 9.47 },
    { x: 20.43, y: 33.26, w: 67.57, h: 9.47 },
    { x: 20.43, y: 44.32, w: 67.57, h: 9.58 },
    { x: 20.43, y: 55.37, w: 67.57, h: 9.89 },
    { x: 20.43, y: 66.63, w: 67.57, h: 9.68 },
    { x: 20.43, y: 78.21, w: 67.57, h: 10.21 },
  ],
  htmlPlan(E, A) {
    const coord = i => this.TT_ROWS[Math.min(i, this.TT_ROWS.length - 1)];
    const rows = E.rows.map((r, i) => {
      const c = coord(i), st = `left:${c.x}%;top:${c.y}%;width:${c.w}%;height:${c.h}%`;
      if (!r.changed) return `<div class="xp-tt-row" style="${st}"><span class="xp-ptime">${xpEsc(r.time)}</span><span class="xp-ptask">${xpEsc(r.t)}</span></div>`;
      const swapped = A.placed != null ? E.swapCards[A.placed] : null;
      return `<div class="xp-tt-row changed ${swapped ? 'fixed' : ''}" style="${st}">
        <span class="xp-ptime">${xpEsc(r.time)}</span>
        <span class="xp-ptask">
          ${swapped
            ? `<span class="xp-old">${xpEsc(r.t)}</span><span class="xp-new">${swapped.em || '✅'} ${xpEsc(swapped.t)}</span>`
            : `<span class="xp-ptask-old">${xpEsc(r.t)}</span><span class="xp-reason has-note"><img class="xp-note-ic" src="img/3d/prop-sticky-note.webp" alt=""><b>${xpEsc(r.reason || '상황이 바뀌었어요')}</b></span>`}
        </span>
        ${swapped ? '<span class="xp-changed-tag">✓</span>' : '<span class="xp-empty-slot"><img class="xp-clock-ic" src="img/3d/prop-change-clock.webp" alt="">바꿔요</span>'}
      </div>`;
    }).join('');
    const paper = `<div class="xp-tt">
      <img class="xp-tt-img" src="img/step2-timetable.png" alt="하루 시간표 종이 양식" draggable="false">
      <div class="xp-tt-head" style="left:12%;top:11.58%;width:76.07%;height:7.89%"><b>${xpEsc(E.title || '계획표 수정')}</b><span>${xpEsc(E.sub || '')}</span></div>
      ${rows}
    </div>`;
    let swap = '';
    if (A.placed == null) {
      swap = `<div class="xp-swap-h">${xpEsc(E.swapLabel || '바뀐 칸에 무엇을 넣을까요?')}</div>
        <div class="xp-swaps">${E.swapCards.map((c, i) => `<button class="xp-swapcard" onclick="XP.act('swap',${i})"><em>${c.em || '📌'}</em><b>${xpEsc(c.t)}</b></button>`).join('')}</div>`;
    } else {
      const bubbles = A.notified != null
        ? `<div class="xp-bub me sent">${xpEsc(E.bubbles[A.notified].t)}</div><div class="xp-sent-tag">✓ 전송했어요</div>`
        : `<div class="xp-swap-h">${xpEsc(E.bubbleLabel || '상대에게 바뀐 계획을 알려요')}</div>
           <div class="xp-bubbles">${E.bubbles.map((b, i) => `<button class="xp-bubble" onclick="XP.act('notify',${i})">${xpEsc(b.t)}</button>`).join('')}</div>`;
      swap = `<div class="xp-notify"><div class="xp-notify-h">💬 알림 말풍선</div>${bubbles}</div>`;
    }
    const ready = A.placed != null && A.notified != null;
    return `<div class="xp-plan xp-tt-plan">${paper}</div>${swap}<div class="xp-foot">${this.goBtn(E, ready)}</div>`;
  },

  /* ---------------- actions ---------------- */
  act(a, b, c) {
    const E = SIT.E, A = SIT.A;
    if (!E || !A) return;
    if (typeof EXT03 !== 'undefined' && EXT03.act(a, b, c)) return;
    const setMsg = (m, tone) => { A.msg = m || ''; A.msgTone = tone || ''; };
    const bad = (m) => { Snd.err(); setMsg(m, 'bad'); SIT.shakeBoard(); SIT.refresh(); };
    const refresh = () => SIT.refresh();

    if (a === 'tinput') {
      A.val = Math.max(0, Math.min(E.max, +b || 0));
      const fill = document.getElementById('xpFill'); if (fill) fill.style.width = Math.max(0, Math.min(100, A.val / E.max * 100)) + '%';
      const range = document.getElementById('xpRange'); if (range) range.value = A.val;
      const needEl = document.querySelector('.xp-need b'); if (needEl) needEl.textContent = A.val + (E.unit || '분');
      const needBox = document.querySelector('.xp-need'); if (needBox) needBox.classList.toggle('over', A.val > E.budget);
      const bar = document.querySelector('.xp-bar'); if (bar) bar.classList.toggle('over', A.val > E.budget);
      const v = document.getElementById('xpVerdict');
      if (v) {
        if (A.val === 0) { v.textContent = '슬라이더를 움직여 필요한 시간을 맞춰 보세요.'; v.className = 'xp-verdict'; }
        else if (A.val > E.budget) { v.textContent = `⏰ ${A.val - E.budget}${E.unit || '분'}이 부족해요!`; v.className = 'xp-verdict bad'; }
        else if (E.budget - A.val <= 5) { v.textContent = `🟡 ${E.budget - A.val}${E.unit || '분'} 남아요 · 여유가 적어요`; v.className = 'xp-verdict warn'; }
        else { v.textContent = `🟢 ${E.budget - A.val}${E.unit || '분'} 남아요`; v.className = 'xp-verdict good'; }
      }
      return;
    }
    if (a === 'tchange') {
      A.val = Math.max(0, Math.min(E.max, +b || 0));
      const was = A.slid; A.slid = (A.val === E.taskTarget);
      if (was !== A.slid) { Snd.ok(); setMsg(''); SIT.refresh(); }
      return;
    }
    if (a === 'tstep') {
      A.val = Math.max(0, Math.min(E.max, A.val + (b || 0)));
      const was = A.slid; A.slid = (A.val === E.taskTarget);
      if (!was && A.slid) Snd.ok(); else Snd.tap();
      setMsg(''); refresh(); return;
    }
    if (a === 'tslot') {
      const s = E.slots[b];
      if (!A.slid) { bad('먼저 시간 막대를 맞춰 보세요.'); return; }
      if (!s.ok) { bad(s.why || '그 시간에는 다녀오기 어려워요.'); return; }
      A.slot = b; Snd.ok(); setMsg(''); refresh(); return;
    }

    /* priority */
    if (a === 'pick') {
      A.sel = b; Snd.tap(); setMsg(''); refresh(); return;
    }
    if (a === 'pan') {
      if (A.sel == null) { setMsg('먼저 카드를 눌러 골라요.', 'warn'); refresh(); return; }
      const it = E.items[A.sel];
      if (E.pans[b].side !== it.side) { bad(`‘${it.t}’은(는) ${E.pans[b].t} 쪽이 아니에요.`); return; }
      A.placed[A.sel] = b; A.sel = null; Snd.pop(); setMsg(''); refresh(); return;
    }
    if (a === 'oslot') {
      if (A.slots[b] != null) {
        // 집어서 되돌리기
        if (A.sel == null) { const ci = A.slots[b]; A.slots[b] = null; A.sel = ci; Snd.tap(); setMsg(''); refresh(); }
        else { setMsg('이 자리는 이미 카드가 있어요. 자리를 누르면 카드를 되돌릴 수 있어요.', 'warn'); refresh(); }
        return;
      }
      if (A.sel == null) { setMsg('먼저 카드를 눌러 골라요.', 'warn'); refresh(); return; }
      A.slots[b] = A.sel; A.sel = null; Snd.pop(); setMsg(''); refresh(); return;
    }

    /* cond */
    if (a === 'cchk') {
      const it = E.cands[b].items[c];
      if (!it.ok) { bad(`‘${E.cands[b].name}’은(는) ‘${it.t}’ 조건에 맞지 않아요.`); return; }
      A.checked[b][c] = !A.checked[b][c]; Snd.tap(); setMsg(''); refresh(); return;
    }
    if (a === 'stamp') {
      let tot = 0, on = 0;
      E.cands.forEach((cc) => cc.items.forEach((it) => { if (it.ok) tot++; }));
      E.cands.forEach((cc, ci) => cc.items.forEach((it, ii) => { if (it.ok && A.checked[ci][ii]) on++; }));
      if (on < tot) { bad('조건을 먼저 다 체크해요. 후보마다 맞는 조건을 눌러요.'); return; }
      if (b !== E.decide) { bad(`‘${E.cands[b].name}’은(는) 조건을 다 채우지 못했어요. 다시 확인해요.`); return; }
      A.stamp = b; Snd.stamp(); setMsg(''); refresh(); return;
    }

    /* aac */
    if (a === 'aac') {
      const list = E.mode === 'tablet' ? E.tiles : E.chips;
      if (A.toks.length >= 10) { setMsg('낱말이 너무 많아요. 지우고 다시 만들어요.', 'warn'); refresh(); return; }
      A.toks.push(list[b].t); Snd.tap(); setMsg(''); refresh(); return;
    }
    if (a === 'aback') { A.toks.pop(); Snd.tap(); setMsg(''); refresh(); return; }
    if (a === 'aclear') { A.toks = []; Snd.tap(); setMsg(''); refresh(); return; }
    if (a === 'asay' || a === 'asend') {
      if (!this.matchAac(E, A)) {
        const missing = E.target.length - A.toks.length;
        bad(missing > 0 ? '아직 문장이 덜 만들어졌어요. 낱말을 더 눌러요.' : '낱말 순서가 달라요. 지우고 다시 맞춰 봐요.');
        return;
      }
      if (E.mode === 'tablet') {
        A.spoke = true; A.toks = E.target.slice();
        xpSpeak(E.say || E.target.join(' '));
        Snd.send(); setMsg(''); SIT.refresh();
        SIT.finishXp();
      } else {
        A.sent = true; A.toks = E.target.slice();
        Snd.send(); setMsg(''); SIT.refresh();
        SIT.finishXp();
      }
      return;
    }

    /* flip */
    if (a === 'flip') {
      if (!A.flipped[b]) { A.flipped[b] = true; Snd.flip(); setMsg(''); refresh(); }
      return;
    }
    if (a === 'fix') {
      const f = E.fixes[b];
      if (!f.ok) { bad(f.why || '더 나은 선택이 아니에요.'); return; }
      A.fix = b; Snd.ok(); setMsg(''); refresh(); return;
    }

    /* plan */
    if (a === 'swap') {
      const c2 = E.swapCards[b];
      if (!c2.ok) { bad(c2.why || '바뀐 상황에 맞지 않아요.'); return; }
      A.placed = b; Snd.pop(); setMsg(''); refresh(); return;
    }
    if (a === 'notify') {
      const b2 = E.bubbles[b];
      if (!b2.ok) { bad(b2.why || '상대가 이해하기 어려워요.'); return; }
      A.notified = b; Snd.send(); setMsg(''); refresh(); return;
    }

    /* go */
    if (a === 'go') {
      const list = this.checklist(E, A);
      const remain = list.slice(0, -1).filter(x => !x.done);
      if (remain.length) { bad('아직 할 일이 남았어요: ' + remain[0].t); return; }
      A.done = true; setMsg('');
      Snd.ok(); SIT.finishXp();
      return;
    }
  },
};
