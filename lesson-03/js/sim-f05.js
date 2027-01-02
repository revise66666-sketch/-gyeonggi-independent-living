/* ============================================================
   실전 5 (F05) · 주말 용돈과 약속 우선순위
   시작(토요일 아침 거실 소파) → 용돈기입장·친구 문자 확인 → 우선순위 순서표
   → (오선택 시 월요일 아침 결과 체험 → 수습) → 결과 카드 뒤집기 → 친구와 대화 → 등교
   ============================================================ */
'use strict';

window.L03_SIM_CTRL = window.L03_SIM_CTRL || {};
const F05 = window.L03_SIM_CTRL.F05 = {
  id: 'F05', badge: '⭐ 실전 적용 5', isGeneralization: true, short: '약속 변경·용돈 우선순위', title: '약속이 3시로 바뀐 토요일, 용돈과 우선순위',
  loc: '거실 소파 · 토요일 아침', time: '오전 11:00', world: 'img/w-f05.jpg',
  intro: {
    situation: '이번 주 용돈 2만 원이 있어요. 토요일 2시에 친구와 카페 약속이 있었는데, 친구 최유진이 3시로 미뤄 달라는 문자를 보냈어요. 갖고 싶었던 새 굿즈는 오늘까지만 한정 판매고, 다음 주 등교할 때 꼭 필요한 교통비도 있어요. 무엇을 먼저 남길지 정해야 해요.',
    missions: ['용돈기입장에서 남은 돈과 꼭 필요한 돈 확인하기', '친구 약속 문자 확인하기', '무엇을 먼저 남길지 우선순위 순서표에 놓기', '결과 카드로 다음 주를 예측하고, 결과 확인하기'],
  },
  scenes: {
    start: { img: 'img/w-f05.jpg', label: '거실 소파 · 토요일 아침 11:00' },
    ledger: { img: 'img/f05-ledger.jpg', label: '책상 위 용돈기입장' },
    msg: { img: 'img/f05-msg.jpg', label: '친구 최유진이 보낸 문자' },
    decide: { img: 'img/f05-decide.jpg', label: '세 가지 카드를 나란히 놓고 생각해요' },
    oops: { img: 'img/f05-oops.jpg', label: '월요일 아침 · 버스비가 없어요!' },
    cafe: { img: 'img/f05-cafe.jpg', label: '토요일 오후 3시 · 카페 약속' },
    bus: { img: 'img/f05-bus.jpg', label: '월요일 아침 · 교통비로 버스를 타요' },
  },
  CLUES: {
    ledger: { icon: '📒', name: '용돈기입장', img: 'img/doc-f05-ledger.jpg', sub: '이번 주 용돈 20,000원. 다음 주 교통비는 꼭 따로 남겨 두기, 토요일 친구 약속, 갖고 싶은 굿즈는 남으면 쓰기.' },
    msg: { icon: '💬', name: '친구 최유진 문자', img: 'img/doc-f05-msg.jpg', sub: '토요일 3시로 약속 변경! 미안하다고 했어요. 새로 나온 굿즈도 같이 보자고 해요. “다음 주 버스비는 남겨 뒀지?”' },
  },
  CARDS: [
    { t: '다음 주 교통비', em: '🚌', note: '꼭' },
    { t: '토요일 친구 약속', em: '☕', note: '약속' },
    { t: '새 굿즈', em: '🎁', note: '하고 싶은' },
  ],
  ACCEPT: ['다음 주 교통비', '토요일 친구 약속', '새 굿즈'],
  FLIPS: [
    { front: '교통비 먼저 남기기', em: '🚌', tone: 'good', back: '월요일 아침, 버스를 타고 여유 있게 등교했어요.' },
    { front: '굿즈 먼저 사기', em: '🎁', tone: 'bad', back: '월요일 아침, 버스비가 없어 부모님께 전화를 드려야 했어요.' },
  ],

  init(s) {
    s.phase = 'explore'; s.scene = 'start';
    s.seen = { ledger: false, msg: false };
    s.slots = [null, null, null]; s.sel = null;
    s.flipped = [false, false]; s.confirmed = false;
    s.msg = ''; s.sd = 72; s.plan = 70; s.bag = []; s.mistakes = 0;
  },

  hud(s) {
    const time = s.phase === 'end' ? '월요일 오전 7:50' : (s.phase === 'talk' ? '토요일 오후 3:00' : '토요일 오전 11:00');
    return {
      time, sd: s.sd, plan: s.plan, bag: s.bag.map(b => Object.assign({}, b)),
      tint: s.phase === 'end' ? 'happy' : (s.phase === 'oopsout' ? 'warn' : 'ok'),
      goals: [
        { t: '용돈기입장 확인하기', done: s.seen.ledger },
        { t: '친구 약속 문자 확인하기', done: s.seen.msg },
        { t: '우선순위 순서표에 1·2·3번 놓기', done: s.confirmed },
        { t: '결과 카드 2장 뒤집어 예측하기', done: s.flipped[0] && s.flipped[1] },
        { t: '친구와 약속 이야기 나누기', done: s.phase === 'end' },
        { t: '월요일 아침 등교 확인하기', done: s.phase === 'end' },
      ],
    };
  },

  hots(s) {
    if (s.phase === 'explore') {
      return [
        { id: 'ledger', x: 54, y: 87, label: '용돈기입장', done: s.seen.ledger },
        { id: 'msg', x: 75, y: 86, label: '친구 문자', done: s.seen.msg },
      ];
    }
    return [];
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'ledger') {
      const first = !s.seen.ledger; s.seen.ledger = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.ledger)); s.plan += 6; Snd.ok(); }
      SIM.scene('ledger', true); SIM.upd();
      SIM.item(this.CLUES.ledger, first ? '단서 획득 · 꼭 필요한 돈은 교통비!' : '', () => { SIM.scene('start', true); this.checkExplore(); });
    } else if (id === 'msg') {
      const first = !s.seen.msg; s.seen.msg = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.msg)); s.plan += 6; Snd.ok(); }
      SIM.scene('msg', true); SIM.upd();
      SIM.item(this.CLUES.msg, first ? '단서 획득 · 토요일 3시 카페 약속!' : '', () => { SIM.scene('start', true); this.checkExplore(); });
    }
  },
  checkExplore() {
    const s = SIM.s;
    if (s.phase === 'explore' && s.seen.ledger && s.seen.msg) {
      s.phase = 'order';
      SIM.scene('decide', true); SIM.upd();
      SIM.dlg({
        face: '💡', who: '토요일 아침', text: '용돈기입장과 친구 문자를 확인했어요. 이제 오른쪽 <b>우선순위 순서표</b>에 무엇을 먼저 남길지 1·2·3번으로 놓아요.',
        buttons: [{ t: '순서 정하기', pri: true, fn: () => SIM.closeDlg() }],
      });
    }
  },

  friendTalk() {
    return {
      who: '최유진', face: simFace('girl'), role: '친구 · 토요일 3시 카페',
      steps: [
        { say: '토요일 카페 가면 <b>굿즈</b>도 살 거지?',
          choices: [
            { t: '응, 하지만 다음 주 교통비를 먼저 남기고, 남는 돈이 있으면 살게.', after: '오, 똑똑하다! 그럼 나도 같이 구경만 할게 ㅋㅋ' },
            { t: '당연히 사지! 교통비는 나중에 생각할게.', bad: '다음 주 월요일 아침에 버스비가 없으면 어떡해? 교통비를 먼저 남겨.' },
            { t: '몰라, 가서 생각할게.', bad: '미리 정해 두면 마음이 편해. 먼저 남길 돈부터 정하자.' },
          ] },
        { say: '다음 주 버스비는 남겨 뒀지?',
          choices: [
            { t: '응, 용돈을 받으면 제일 먼저 교통비를 떼어 둘게.', after: '완벽해! 그럼 토요일 3시에 보자!' },
            { t: '아직 안 정했어.', bad: '제일 먼저 남길 돈을 정해야 해.' },
          ] },
      ],
      closing: '그럼 토요일 3시에 카페에서 만나!',
      endNote: '꼭 필요한 돈을 먼저 남기면, 약속도 즐길 수 있어요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => {
        const s = SIM.s; s.phase = 'talk';
        SIM.scene('cafe', true); SIM.upd();
        SIM.dlg({
          pic: 'girl', who: '최유진', text: '토요일 3시, 카페에서 즐겁게 수다를 떨었어요. 굿즈는 구경만 했어요.',
          buttons: [{ t: '월요일 아침이 됐어요', pri: true, fn: () => { SIM.closeDlg(); s.phase = 'end'; SIM.scene('bus', true); SIM.upd(); this.endDialog(); } }],
        });
      },
    };
  },
  endDialog() {
    SIM.dlg({
      pic: 'boy', who: '지훈', text: '월요일 아침. 교통비로 버스를 타고 <b>여유 있게 등교</b>했어요!',
      buttons: [{ t: '결과 보기 →', pri: true, fn: () => { SIM.closeDlg(); this.finish(); } }],
    });
  },

  /* ---------------- board ---------------- */
  board(s) {
    if (s.phase === 'explore') {
      return `<div class="sb-head"><b>💭 용돈 생각 노트</b><small>토요일 아침 · 책상</small></div>
        <div class="sb-check">
          <div class="${s.seen.ledger ? 'done' : ''}"><i>${s.seen.ledger ? '✓' : '○'}</i> 용돈기입장 확인</div>
          <div class="${s.seen.msg ? 'done' : ''}"><i>${s.seen.msg ? '✓' : '○'}</i> 친구 약속 문자 확인</div>
        </div>
        <div class="sb-hintline">왼쪽 장면에서 반짝이는 곳을 눌러 확인해요.</div>`;
    }
    if (s.phase === 'order') return this.boardOrder(s);
    if (s.phase === 'flip') return this.boardFlip(s);
    if (s.phase === 'talk') {
      return `<div class="sb-head"><b>☕ 토요일 3시 · 카페</b><small>친구와 약속 이야기를 해요</small></div>
        <div class="sb-note">교통비를 먼저 남기고, 남는 만큼만 쓰기로 했어요.</div>`;
    }
    if (s.phase === 'end') {
      return `<div class="sb-head"><b>🚌 월요일 아침 · 등교</b><small>주말 용돈 우선순위</small></div>
        <div class="sb-note">필요한 돈을 먼저 남기니 약속도, 등교도 걱정이 없어요.</div>
        <button class="xp-go" onclick="F05.finish()">결과 보기</button>`;
    }
    return '';
  },
  boardOrder(s) {
    const placedN = s.slots.filter(v => v != null).length;
    const slots = s.slots.map((ci, si) => {
      const c = ci != null ? this.CARDS[ci] : null;
      return `<button class="xp-oslot ${c ? 'has' : ''} ${s.sel != null && !c ? 'ready' : ''}" onclick="F05.act('oslot',${si})">
        <span class="xp-ono">${si + 1}</span>
        ${c ? `<span class="xp-ocard"><em>${c.em}</em><b>${simEsc(c.t)}</b><small class="xp-note">${simEsc(c.note)}</small></span>` : '<span class="xp-oempty">여기에 놓아요</span>'}
      </button>`;
    }).join('');
    const tray = this.CARDS.map((c, i) => {
      if (s.slots.indexOf(i) >= 0) return '';
      return `<button class="xp-card ${s.sel === i ? 'sel' : ''}" onclick="F05.act('pick',${i})"><span class="xp-card-em">${c.em}</span><span class="xp-card-t">${simEsc(c.t)}</span><small class="xp-note">${simEsc(c.note)}</small></button>`;
    }).join('');
    return `<div class="sb-head"><b>📋 우선순위 순서표</b><small>무엇을 먼저 남길까요? 카드를 눌러 자리에 놓아요</small></div>
      <div class="xp-order"><div class="xp-oslots">${slots}</div></div>
      <div class="xp-tray-h">${s.sel != null ? '이제 놓을 자리를 눌러요' : '카드를 눌러 고른 뒤, 자리를 눌러요'} <b>${placedN}/3</b></div>
      <div class="xp-tray">${tray || '<span class="xp-empty">모두 놓았어요! 순서를 확인해요.</span>'}</div>
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}
      <button class="xp-go ${placedN === 3 ? '' : 'off'}" onclick="F05.act('confirmOrder')">순서 확정</button>`;
  },
  boardFlip(s) {
    const all = s.flipped.every(Boolean);
    const cards = this.FLIPS.map((c, i) => `<button class="xp-flip ${s.flipped[i] ? 'flipped' : ''} tone-${c.tone}" onclick="F05.act('flip',${i})" aria-label="${simEsc(c.front)} 카드 뒤집기">
      <span class="xp-flip-in">
        <span class="xp-flip-face xp-front"><em>${c.em}</em><b>${simEsc(c.front)}</b><small>눌러서 결과 보기</small></span>
        <span class="xp-flip-face xp-back"><small>이렇게 돼요</small><b>${simEsc(c.back)}</b></span>
      </span></button>`).join('');
    return `<div class="sb-head"><b>🔄 결과 카드 뒤집기</b><small>두 방법의 다음 주를 비교해요</small></div>
      <div class="xp-flips">${cards}</div>
      ${all ? '<div class="xp-lockline open">결과를 확인했어요. 이대로 정해요!</div>' : '<div class="xp-lockline">🔒 결과 카드 2장을 모두 뒤집어 보세요</div>'}
      <button class="xp-go ${all ? '' : 'off'}" onclick="F05.act('confirmFlip')">이대로 정하기</button>`;
  },

  act(a, b) {
    const s = SIM.s;
    if (a === 'pick') { s.sel = (s.sel === +b) ? null : +b; s.msg = ''; Snd.tap(); SIM.board(); return; }
    if (a === 'oslot') {
      const i = +b;
      if (s.slots[i] != null) {
        if (s.sel == null) { const ci = s.slots[i]; s.slots[i] = null; s.sel = ci; s.msg = ''; Snd.tap(); SIM.board(); }
        else { s.msg = '이 자리에는 이미 카드가 있어요.'; Snd.err(); SIM.board(); }
        return;
      }
      if (s.sel == null) { s.msg = '먼저 카드를 눌러 골라요.'; Snd.err(); SIM.board(); return; }
      s.slots[i] = s.sel; s.sel = null; s.msg = ''; Snd.pop(); SIM.board(); return;
    }
    if (a === 'confirmOrder') {
      if (s.slots.some(v => v == null)) { s.msg = '세 장을 다 놓아야 해요.'; Snd.err(); SIM.board(); return; }
      const order = s.slots.map(ci => this.CARDS[ci].t);
      const ok = order.every((t, i) => t === this.ACCEPT[i]);
      if (!ok) {
        s.mistakes += 1; s.sd -= 8; s.plan -= 6;
        s.phase = 'oopsout';
        SIM.scene('oops', true); SIM.upd();
        SIM.dlg({
          face: '💡', who: '월요일 아침 · 이렇게 되면…', cls: 'warn',
          text: '교통비를 남기지 않고 굿즈나 약속을 먼저 쓰면? <b>월요일 아침 버스 카드에 돈이 없어요.</b> 부모님께 전화를 드려야 해요.',
          buttons: [{ t: '순서를 다시 정하기', pri: true, fn: () => { SIM.closeDlg(); s.phase = 'order'; s.slots = [null, null, null]; s.sel = null; s.branch = ''; SIM.scene('decide', true); s.msg = '교통비를 1번에 놓아요.'; SIM.upd(); } }],
        });
        return;
      }
      s.confirmed = true; s.phase = 'flip'; s.plan += 10; s.sd += 6; s.msg = '';
      SIM.scene('decide', true); SIM.upd();
      return;
    }
    if (a === 'flip') {
      if (!s.flipped[+b]) { s.flipped[+b] = true; Snd.flip(); SIM.board(); }
      return;
    }
    if (a === 'confirmFlip') {
      if (!s.flipped.every(Boolean)) { Snd.err(); return; }
      SIM.upd();
      SIM.talk(this.friendTalk());
      return;
    }
  },

  finish() {
    const s = SIM.s;
    const stars = s.mistakes === 0 ? 3 : (s.mistakes <= 2 ? 2 : 1);
    s.sd = Math.max(30, Math.min(100, s.sd + (stars === 3 ? 10 : 4)));
    s.plan = Math.max(30, Math.min(100, s.plan + (stars === 3 ? 10 : 4)));
    SIM.upd();
    const sum = [
      '용돈기입장에서 꼭 필요한 돈이 교통비라는 걸 확인했어요.',
      '교통비 → 약속 → 굿즈 순서로 우선순위를 정했어요.',
      '결과 카드로 굿즈를 먼저 살 때의 월요일 아침을 미리 봤어요.',
      '남는 만큼만 쓰고, 토요일 약속과 월요일 등교를 모두 해냈어요.',
    ];
    if (s.mistakes > 0) sum.push('교통비를 먼저 남기지 않은 순서를 겪어 보고, 다시 정했어요.');
    SIM.result({ stars, title: stars === 3 ? '우선순위 설계자' : '다시 정하는 우선순위', heading: '꼭 필요한 돈을 먼저 남겼어요!', sum });
  },
};
