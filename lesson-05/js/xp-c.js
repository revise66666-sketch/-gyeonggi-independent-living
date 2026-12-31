/* ============================================================
   XP-C — 스테이지 5~6 체험 (S13~S18)
   S13 출력 슬롯 서류 뽑아 쓰임별로 · S14 무인 수납기 · S15 창구 서류 요청
   S16 E-Gen 검색 + 편의점 · S17 E-Gen 확인 + 전화 · S18 119 다이얼
   ============================================================ */
'use strict';

(function () {

  /* ================= 스테이지 5 · S13 서류 뽑아 쓰임별로 ================= */
  const PAPERS = [
    { id: 'rx',      icon: '💊', name: '처방전',          sub: '유효기간 3일',      to: 'pharm',  okMsg: '처방전은 약국에 내고 약을 받아요.', hint: '처방전은 약을 받으러 갈 때 필요한 서류예요.' },
    { id: 'receipt', icon: '🧾', name: '진료비 영수증',   sub: '2026-12-30-023',   to: 'ins',    okMsg: '영수증은 실비보험 청구에 써요.', hint: '영수증은 진료비를 냈다는 증빙이에요. 돈을 돌려받는 곳에 써요.' },
    { id: 'detail',  icon: '📋', name: '진료비 세부내역서', sub: '항목별 진료비',     to: 'ins',    okMsg: '세부내역서는 실비보험 청구에 써요.', hint: '세부내역서는 영수증과 같은 곳에 써요.' },
    { id: 'cert',    icon: '📑', name: '진단서',          sub: '학교·회사 제출용',   to: 'school', okMsg: '진단서는 학교·회사에 낼 때 써요.', hint: '진단서는 출석·병가를 증명할 때 내요.' },
  ];
  const DEST = [
    { id: 'pharm',  icon: '💊', name: '약국에 내요' },
    { id: 'ins',    icon: '🛡️', name: '실비보험 청구' },
    { id: 'school', icon: '🏫', name: '학교·회사 제출' },
  ];

  XP.reg('S13', {
    icon: '📄', title: '출력 슬롯에서 서류를 뽑아 알맞은 곳에', hint: '서류를 눌러 뽑고, 어디에 쓰는 서류인지 눌러 넣어요',
    note: '🖱️ 서류를 뽑아 알맞은 곳으로 끌어다 놓거나 눌러요', lockHint: '1단계 정답을 고르면 출력 슬롯이 열려요',
    init() { return { held: null, pulled: {}, filed: {} }; },
    check(st) {
      const pn = PAPERS.filter(p => st.pulled[p.id]).length;
      const fn = PAPERS.filter(p => st.filed[p.id]).length;
      return [
        { t: `출력 슬롯에서 서류 뽑기 (${pn}/4)`, done: pn === 4 },
        { t: `서류를 알맞은 곳에 넣기 (${fn}/4)`, done: fn === 4 },
      ];
    },
    file(st, id, zone) {
      const p = PAPERS.find(x => x.id === id); if (!p || st.filed[id]) return;
      if (p.to === zone) {
        st.filed[id] = true; st.held = null;
        if (window.Snd) Snd.ding();
        const n = PAPERS.filter(x => st.filed[x.id]).length;
        if (n === PAPERS.length) XP.finish('서류마다 쓰는 곳을 바르게 나눴어요! 처방전은 약국, 영수증·세부내역서는 실비보험, 진단서는 학교·회사예요.');
        else XP.ok(p.okMsg);
      } else {
        const z = DEST.find(x => x.id === zone);
        XP.err(`${p.name}을(를) ${z ? z.name : '여기'}에 넣지 않아요. ${p.hint}`);
      }
    },
    html(st) {
      const slot = PAPERS.filter(p => !st.pulled[p.id] && !st.filed[p.id]).map(p =>
        `<button class="paper" draggable="true" ondragstart="XP.drag(event,'${p.id}')" ondragend="XP.dragEnd()" data-hit="pull:${p.id}" onclick="XP.hit('pull','${p.id}')">
          <span>${p.icon}</span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></button>`).join('');
      const held = st.held ? PAPERS.find(p => p.id === st.held) : null;
      const zones = DEST.map(z => {
        const got = PAPERS.filter(p => st.filed[p.id] && p.to === z.id).map(p => `<span class="dest-pill">${p.icon} ${esc(p.name)} ✓</span>`).join('');
        return `<div class="dest-z ${st.held ? 'aim' : ''}" role="button" tabindex="0" data-hit="file:${z.id}" onclick="XP.hit('file','${z.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" ondragover="XP.over(event)" ondrop="XP.drop(event,'${z.id}')">
          <b>${z.icon} ${esc(z.name)}</b><div class="dest-in">${got || '<em>여기에 넣어요</em>'}</div></div>`;
      }).join('');
      return `<div class="out-slot">
          <div class="out-h">🖨️ 수납기 출력 슬롯 <small>${slot ? '서류를 눌러 뽑아요' : '슬롯이 비었어요'}</small></div>
          <div class="out-papers">${slot || '<div class="out-empty">출력물을 다 뽑았어요</div>'}</div>
        </div>
        <div class="held ${held ? 'on' : ''}">${held ? `들고 있는 서류: <b>${held.icon} ${esc(held.name)}</b> — 어디에 넣을까요?` : '아직 들고 있는 서류가 없어요. 슬롯에서 서류를 눌러 뽑아요'}</div>
        <div class="dest">${zones}</div>`;
    },
    on(st, ev, a, b) {
      if (ev === 'pull') {
        const p = PAPERS.find(x => x.id === a); if (!p || st.filed[a]) return;
        st.held = a; st.pulled[a] = true;
        if (window.Snd) Snd.key();
        XP.info(`${p.name}을(를) 뽑았어요. 어디에 쓰는 서류인지 눌러요.`);
        return;
      }
      if (ev === 'file') {
        if (!st.held) { XP.info('슬롯에서 서류를 먼저 뽑아요.'); return; }
        this.file(st, st.held, a);
        return;
      }
      if (ev === 'drop') { st.pulled[a] = true; this.file(st, a, b); }
    },
  });

  /* ================= 스테이지 5 · S14 무인 수납기 ================= */
  const OUT_PAPERS = [
    { id: 'receipt', icon: '🧾', name: '진료비 계산서·영수증' },
    { id: 'rx',      icon: '💊', name: '처방전' },
    { id: 'detail',  icon: '📋', name: '진료비 세부내역서' },
  ];

  XP.reg('S14', {
    icon: '🖥️', title: '무인 수납기 — 내역 확인 → 카드 → 출력물', hint: '화면을 누르고, 카드를 꽂고, 출력물을 뽑아 가방에 넣어요',
    note: '🖥️ 무인 수납기 화면과 카드·출력물을 직접 눌러요', lockHint: '1단계 정답을 고르면 수납기가 열려요',
    init() { return { view: 'check', checked: false, inserting: false, paid: false, bag: {} }; },
    check(st) {
      const n = OUT_PAPERS.filter(p => st.bag[p.id]).length;
      return [
        { t: '진료 내역 확인하기', done: !!st.checked },
        { t: '카드 꽂아 결제하기', done: !!st.paid },
        { t: `영수증·처방전·세부내역서 뽑아 가방에 넣기 (${n}/3)`, done: n === 3 },
      ];
    },
    html(st) {
      let scr = '';
      if (st.view === 'check') {
        scr = `<button class="ks-main" data-hit="check" onclick="XP.hit('check')">화면을 손가락으로 눌러 주세요<b>진료 내역 확인</b></button>
          <button class="ks-row" data-hit="xres" onclick="XP.hit('xres')">예약 확인 <span>›</span></button>
          <button class="ks-row" data-hit="xbirth" onclick="XP.hit('xbirth')">생년월일 입력 <span>›</span></button>
          <div class="ks-status">진료가 끝나고 수납하는 곳이에요. [진료 내역 확인]을 눌러요.</div>`;
      } else if (st.view === 'bill') {
        scr = `<div class="ks-bill">
            <div class="ks-bill-h">진료 내역</div>
            <div class="ks-line"><span>진료비 총액</span><b>26,000원</b></div>
            <div class="ks-line"><span>공단부담금</span><b>14,700원</b></div>
            <div class="ks-line tot"><span>오늘 낼 금액</span><b>11,300원</b></div>
          </div>
          <button class="ks-main ready" data-hit="toPay" onclick="XP.hit('toPay')">이 내역이 맞아요<b>카드로 결제하기</b></button>`;
      } else if (st.view === 'pay') {
        scr = `<div class="ks-pay">
            <div class="ks-pay-t">${st.inserting ? '카드 결제 중…' : '카드를 카드 투입구에 넣어 주세요'}</div>
            <div class="ks-slot"><i></i></div>
            <div class="ks-pay-amt">11,300원</div>
          </div>
          ${st.inserting ? '<div class="ks-status">카드를 읽는 중이에요…</div>' : `<button class="ks-card" data-hit="card" onclick="XP.hit('card')">💳 내 카드 <small>눌러서 꽂아요</small></button>`}`;
      } else {
        const left = OUT_PAPERS.filter(p => !st.bag[p.id]);
        const slot = left.map(p => `<button class="paper" data-hit="pull:${p.id}" onclick="XP.hit('pull','${p.id}')"><span>${p.icon}</span><b>${esc(p.name)}</b><small>뽑아서 가방에</small></button>`).join('');
        const bagN = OUT_PAPERS.filter(p => st.bag[p.id]).length;
        scr = `<div class="out-slot ks-out">
            <div class="out-h">🖨️ 출력구 <small>결제 완료 · 11,300원</small></div>
            <div class="out-papers">${slot || '<div class="out-empty">출력물을 다 챙겼어요</div>'}</div>
          </div>
          <div class="ks-bag">🎒 가방 <b>${bagN}/3</b> ${OUT_PAPERS.filter(p => st.bag[p.id]).map(p => `<span class="dest-pill">${p.icon} ${esc(p.name)} ✓</span>`).join('')}</div>`;
      }
      return `<div class="kiosk">
          <div class="ks-top"><small>하늘빛이비인후과의원</small><b>무인 접수 · 수납</b></div>
          <div class="ks-screen">${scr}</div>
        </div>`;
    },
    on(st, ev, a) {
      if (ev === 'check') {
        if (st.checked) return;
        st.checked = true; st.view = 'bill';
        if (window.Snd) Snd.ding();
        XP.ok('진료 내역을 확인했어요! 금액이 맞으면 결제해요.');
        return;
      }
      if (ev === 'xres' || ev === 'xbirth') {
        XP.info('오늘은 진료가 끝나고 수납만 해요. [진료 내역 확인]을 눌러요.');
        return;
      }
      if (ev === 'toPay') {
        st.view = 'pay';
        if (window.Snd) Snd.key();
        XP.info('카드를 카드 투입구에 넣어요.');
        return;
      }
      if (ev === 'card' || ev === 'drop') {
        if (st.view !== 'pay' || st.inserting) return;
        st.inserting = true;
        if (window.Snd) Snd.cardIn();
        XP.ok('카드를 꽂았어요. 결제 중…');
        XP.later(() => {
          if (st.view !== 'pay') return;
          st.inserting = false; st.paid = true; st.view = 'out';
          if (window.Snd) { Snd.ding(); Snd.print(); }
          XP.refresh();
          XP.info('결제 완료! 11,300원 — 출력물을 뽑아 가방에 넣어요.');
        }, 1000);
        return;
      }
      if (ev === 'pull') {
        const p = OUT_PAPERS.find(x => x.id === a); if (!p || st.bag[a]) return;
        st.bag[a] = true;
        if (window.Snd) Snd.pop2();
        const n = OUT_PAPERS.filter(x => st.bag[x.id]).length;
        if (n === OUT_PAPERS.length) XP.finish('수납 끝! 영수증·처방전·세부내역서를 다 뽑아 가방에 넣었어요.');
        else XP.ok(`${p.name}을(를) 뽑아 가방에 넣었어요!`);
      }
    },
  });

  /* ================= 스테이지 5 · S15 수납 창구에서 서류 요청 ================= */
  const REQ = [
    { id: 'receipt', icon: '🧾', name: '진료비 영수증', ok: true },
    { id: 'detail',  icon: '📋', name: '진료비 세부내역서', ok: true },
    { id: 'cert',    icon: '📑', name: '진단서 (학교 제출용)', ok: true },
    { id: 'rx10',    icon: '💊', name: '처방전 10장' },
    { id: 'family',  icon: '👪', name: '가족관계증명서' },
  ];
  const REQ_OK = ['receipt', 'detail', 'cert'];

  XP.reg('S15', {
    icon: '🧾', title: '수납 창구 요청 패드 — 필요한 서류 요청', hint: '필요한 서류만 골라 [요청하기]를 누르고, 받은 서류를 가방에 담아요',
    note: '🧾 창구 요청 패드를 직접 눌러요', lockHint: '1단계 정답을 고르면 요청 패드가 열려요',
    init() { return { sel: {}, requested: false, got: {} }; },
    selOK(st) {
      return REQ_OK.every(k => st.sel[k]) && REQ.every(r => r.ok || !st.sel[r.id]);
    },
    check(st) {
      const gotN = REQ_OK.filter(k => st.got[k]).length;
      const picked = REQ_OK.filter(k => st.sel[k]).length;
      return [
        { t: `필요한 서류 3개 고르기 (${picked}/3)`, done: this.selOK(st) || st.requested },
        { t: '[요청하기] 누르기', done: !!st.requested },
        { t: `받은 서류 가방에 담기 (${gotN}/3)`, done: gotN === 3 },
      ];
    },
    html(st) {
      if (st.requested) {
        const left = REQ_OK.filter(k => !st.got[k]);
        const papers = left.map(k => {
          const d = REQ.find(x => x.id === k);
          return `<button class="paper" data-hit="take:${k}" onclick="XP.hit('take','${k}')"><span>${d.icon}</span><b>${esc(d.name)}</b><small>눌러서 가방에 담기</small></button>`;
        }).join('');
        const gotN = REQ_OK.filter(k => st.got[k]).length;
        return `<div class="al-doc"><img src="img/p-desk.jpg" alt="수납 직원"><div class="al-bub"><b>수납 직원</b><span>네, 요청하신 서류 여기 있습니다. 챙겨 가세요.</span></div></div>
          <div class="out-slot">
            <div class="out-h">🪟 창구 받침대 <small>서류를 눌러 가방에 담아요</small></div>
            <div class="out-papers">${papers || '<div class="out-empty">서류를 다 담았어요</div>'}</div>
          </div>
          <div class="ks-bag">🎒 가방 <b>${gotN}/3</b> ${REQ_OK.filter(k => st.got[k]).map(k => `<span class="dest-pill">${REQ.find(x => x.id === k).icon} ${esc(REQ.find(x => x.id === k).name)} ✓</span>`).join('')}</div>`;
      }
      const docs = REQ.map(d => `<button class="req-doc ${st.sel[d.id] ? 'on' : ''}" data-hit="doc:${d.id}" onclick="XP.hit('doc','${d.id}')"><i>${st.sel[d.id] ? '✓' : ''}</i><span>${d.icon}</span><b>${esc(d.name)}</b></button>`).join('');
      return `<div class="al-doc"><img src="img/p-desk.jpg" alt="수납 직원"><div class="al-bub"><b>수납 직원</b><span>더 필요하신 서류 있으세요? 병원비를 보험으로 돌려받거나(실비보험) 학교에 낼 서류를 말해 주세요.</span></div></div>
        <div class="req-pad">
          <div class="req-h">🖥️ 수납 창구 요청 패드 <small>필요한 서류를 눌러 고르고 [요청하기]</small></div>
          <div class="req-docs">${docs}</div>
          <button class="xbig req-go" data-hit="req" onclick="XP.hit('req')">요청하기</button>
        </div>`;
    },
    on(st, ev, a) {
      if (ev === 'doc') {
        if (st.requested) return;
        st.sel[a] = !st.sel[a];
        if (window.Snd) Snd.key();
        return;
      }
      if (ev === 'req') {
        if (st.requested) return;
        const wrong = REQ.find(r => !r.ok && st.sel[r.id]);
        if (wrong) { XP.err(`'${wrong.name}'은(는) 여기서 요청할 서류가 아니에요. 쓰임을 다시 생각해 봐요.`); return; }
        if (!REQ_OK.every(k => st.sel[k])) { XP.err('병원비를 보험으로 돌려받을 때(실비보험)와 학교 제출에 필요한 서류가 더 있어요.'); return; }
        st.requested = true;
        if (window.Snd) Snd.ding();
        XP.ok('맞아요! 진료비 영수증 · 세부내역서 · 진단서를 요청했어요.');
        return;
      }
      if (ev === 'take') {
        if (!st.requested || st.got[a]) return;
        st.got[a] = true;
        if (window.Snd) Snd.pop2();
        const n = REQ_OK.filter(k => st.got[k]).length;
        if (n === 3) XP.finish('필요한 서류를 정확히 요청하고 가방에 담았어요!');
        else XP.ok(`${REQ.find(x => x.id === a).name}을(를) 가방에 담았어요!`);
      }
    },
  });

  /* ================= 스테이지 6 · S16 E-Gen 검색 + 편의점 ================= */
  const EGEN = {
    er: [
      { id: 'mapo', name: '마포24시응급의료센터', tag: '진료 중', open: true, line: '응급실 운영 · 24시간', addr: '서울 마포구 마포대로 00', tel: '02-000-2222', kind: 'er' },
    ],
    night: [
      { id: 'haneul', name: '하늘빛내과의원', tag: '진료 중', open: true, line: '야간진료 · 오늘 24:00까지', addr: '서울 마포구 월드컵로 00', tel: '02-000-1111', kind: 'night', ok: true },
      { id: 'hapjeong', name: '합정소아과의원', tag: '진료 종료', open: false, line: '진료 종료 · 내일 09:00 시작', addr: '서울 마포구 양화로 00', tel: '02-000-4444', kind: 'night' },
    ],
    pharm: [
      { id: 'yeonnam', name: '연남약국', tag: '진료 중', open: true, line: '공공심야약국 · 오늘 24:00까지', addr: '서울 마포구 동교로 00', tel: '02-000-3333', kind: 'pharm' },
    ],
  };
  const CVS = [
    { id: 'fever',  icon: '🌡️', name: '해열제',   price: '3,000원', ok: true,  okMsg: '해열제 — 안전상비의약품! 장바구니에 담았어요.' },
    { id: 'cold',   icon: '🤧', name: '감기약',   price: '4,000원', ok: true,  okMsg: '감기약 — 안전상비의약품! 장바구니에 담았어요.' },
    { id: 'digest', icon: '🫃', name: '소화제',   price: '2,500원', ok: true,  okMsg: '소화제 — 안전상비의약품! 장바구니에 담았어요.' },
    { id: 'patch',  icon: '🩹', name: '파스',     price: '2,000원', ok: true,  okMsg: '파스 — 안전상비의약품! 장바구니에 담았어요.' },
    { id: 'bp',     icon: '📦', name: '혈압약 (처방 필요)', price: '처방전', ok: false },
    { id: 'cig',    icon: '🚬', name: '담배',     price: '4,500원', ok: false },
    { id: 'energy', icon: '🥤', name: '에너지드링크', price: '2,000원', ok: false },
    { id: 'choco',  icon: '🍫', name: '초콜릿',   price: '1,500원', ok: false },
  ];
  const CVS_OK = ['fever', 'cold', 'digest', 'patch'];

  XP.reg('S16', {
    icon: '🌙', title: 'E-Gen에서 야간 병원 찾기 → 편의점 안전상비의약품', hint: '탭을 눌러 지금 진료하는 병원을 찾고, 전화로 확인한 뒤 편의점에 들러요',
    note: '📱 E-Gen 화면과 편의점 진열대를 직접 눌러요', lockHint: '1단계 정답을 고르면 E-Gen이 열려요',
    init() { return { scene: 1, tab: null, hosp: null, calling: false, called: false, cart: {} }; },
    check(st) {
      const n = CVS_OK.filter(k => st.cart[k]).length;
      return [
        { t: '[야간진료 병원] 탭에서 지금 진료하는 병원 찾기', done: !!st.hosp || st.scene > 1 },
        { t: '전화로 진료 중인지 확인하기', done: !!st.called || st.scene > 1 },
        { t: `편의점에서 안전상비의약품 4개 담기 (${n}/4)`, done: n === 4 },
      ];
    },
    html(st) {
      if (st.scene === 2) {
        const inCart = CVS_OK.filter(k => st.cart[k]);
        const items = CVS.map(c => {
          const on = !!st.cart[c.id];
          return `<button class="cvs-item ${on ? 'on' : ''}" data-hit="item:${c.id}" onclick="XP.hit('item','${c.id}')" ${on ? 'disabled' : ''}>
            <span class="cvs-ic">${c.icon}</span><b>${esc(c.name)}</b><small>${esc(c.price)}</small>${on ? '<i>✓ 담음</i>' : ''}</button>`;
        }).join('');
        return `<div class="cvs">
            <div class="cvs-h"><b>🏪 편의점 진열대</b><small>해열제를 사러 왔어요 — 안전상비의약품만 골라 담아요</small></div>
            <div class="cvs-shelf">${items}</div>
            <div class="cvs-cart">🛒 장바구니 <b>${inCart.length}/4</b> ${inCart.map(k => `<span class="dest-pill">${CVS.find(x => x.id === k).icon} ${esc(CVS.find(x => x.id === k).name)}</span>`).join('')}</div>
          </div>`;
      }
      const list = st.tab ? EGEN[st.tab].map(h => {
        const sel = st.hosp === h.id;
        return `<button class="eh-card ${h.open ? '' : 'closed'} ${sel ? 'sel' : ''}" data-hit="hosp:${h.id}" onclick="XP.hit('hosp','${h.id}')">
            <div class="eh-top"><b>${esc(h.name)}</b><span class="eh-tag ${h.open ? 'on' : 'off'}">${h.open ? '● ' + esc(h.tag) : esc(h.tag)}</span></div>
            <div class="eh-line">${esc(h.line)}</div>
            <small>${esc(h.addr)} · ☎ ${esc(h.tel)}</small>
          </button>`;
      }).join('') : '<div class="egen-empty">위에서 <b>[야간진료 병원]</b> 탭을 눌러 지금 진료하는 병원을 찾아요.</div>';
      let detail = '';
      if (st.hosp) {
        const h = EGEN.night.find(x => x.id === st.hosp);
        detail = `<div class="eh-detail">
            <div class="eh-d-top"><b>${esc(h.name)}</b><span class="eh-tag on">● 진료 중</span></div>
            <small>${esc(h.line)} · ${esc(h.addr)} · ☎ ${esc(h.tel)}</small>
            ${st.called
              ? `<div class="eh-say">📞 "네, 하늘빛내과의원입니다. 지금 진료 중이고 밤 12시까지 접수해요."</div>
                 <button class="xbig eh-next" data-hit="toCvs" onclick="XP.hit('toCvs')">🏪 편의점 들러 해열제 사기 →</button>`
              : (st.calling ? `<div class="eh-callscr">📞 연결 중… ☎ ${esc(h.tel)}</div>`
                : `<button class="xbig eh-call" data-hit="call" onclick="XP.hit('call')">📞 전화로 확인하기 · ${esc(h.tel)}</button>`)}
          </div>`;
      }
      return `<div class="egen">
          <div class="egen-top"><small>응급의료포털 · 국번없이 119</small><b>E-Gen 야간·공휴일 진료 찾기</b></div>
          <div class="egen-warn">🚨 숨쉬기 힘들거나 의식이 없으면 먼저 119에 전화하세요</div>
          <div class="egen-filters"><span>📍 서울 마포구</span><span>🕒 지금 진료 중</span></div>
          <div class="egen-tabs">
            <button class="${st.tab === 'er' ? 'on' : ''}" data-hit="tab:er" onclick="XP.hit('tab','er')">응급실</button>
            <button class="${st.tab === 'night' ? 'on' : ''}" data-hit="tab:night" onclick="XP.hit('tab','night')">야간진료 병원</button>
            <button class="${st.tab === 'pharm' ? 'on' : ''}" data-hit="tab:pharm" onclick="XP.hit('tab','pharm')">약국</button>
          </div>
          <div class="egen-list">${list}</div>
          ${detail}
        </div>`;
    },
    on(st, ev, a) {
      if (ev === 'tab') {
        if (st.scene !== 1) return;
        st.tab = a; st.hosp = null; st.called = false; st.calling = false;
        if (window.Snd) Snd.key();
        if (a === 'night') XP.info('야간진료 병원 목록이에요. [진료 중]인 병원을 찾아 눌러요.');
        else if (a === 'er') XP.info('응급실 목록이에요. 지금은 응급실까지 갈 정도는 아니에요.');
        else XP.info('약국 목록이에요. 지금은 진료를 받을 병원을 찾아요.');
        return;
      }
      if (ev === 'hosp') {
        const h = (EGEN[st.tab] || []).find(x => x.id === a); if (!h) return;
        if (!h.open) { XP.err(`${h.name}은(는) 진료가 끝났어요. [진료 중]인 병원을 골라요.`); return; }
        if (h.kind === 'er') { XP.err('응급실은 숨쉬기 힘들거나 의식이 없을 때 가요. 지금은 [야간진료 병원]을 찾아봐요.'); return; }
        if (h.kind === 'pharm') { XP.err('약국은 약을 받을 때 가요. 지금은 진료를 받을 병원을 찾아요.'); return; }
        st.hosp = a; st.called = false;
        if (window.Snd) Snd.ding();
        XP.ok(`${h.name} — 지금 진료 중이에요! 전화로 한 번 더 확인해요.`);
        return;
      }
      if (ev === 'call') {
        if (!st.hosp || st.calling || st.called) return;
        st.calling = true;
        if (window.Snd) Snd.ring();
        XP.ok('전화를 거는 중…');
        XP.later(() => {
          if (st.scene !== 1 || st.calling !== true) return;
          st.calling = false; st.called = true;
          XP.refresh();
          XP.info('연결됐어요! "네, 지금 진료 중이고 밤 12시까지 접수해요."');
        }, 1200);
        return;
      }
      if (ev === 'toCvs') {
        if (!st.called) return;
        st.scene = 2;
        if (window.Snd) Snd.whoosh();
        XP.info('편의점 진열대에서 안전상비의약품만 골라 장바구니에 담아요.');
        return;
      }
      if (ev === 'item') {
        const c = CVS.find(x => x.id === a); if (!c || st.cart[a]) return;
        if (c.ok) {
          st.cart[a] = true;
          if (window.Snd) Snd.pop2();
          const n = CVS_OK.filter(k => st.cart[k]).length;
          if (n === CVS_OK.length) XP.finish('안전상비의약품 4개를 장바구니에 담았어요! 사용법과 용량을 꼭 지켜요.');
          else XP.ok(c.okMsg);
        } else {
          XP.err(`${c.name}은(는) 편의점 안전상비의약품이 아니에요. 해열제·감기약·소화제·파스만 살 수 있어요.`);
        }
      }
    },
  });

  /* ================= 스테이지 6 · S17 E-Gen에서 확인할 것 + 전화 ================= */
  const EG_INFO = [
    { id: 'time',  icon: '⏰', label: '진료 시간',   val: '오늘 24:00까지 (진료 중)', ok: true },
    { id: 'place', icon: '📍', label: '위치',        val: '서울 마포구 월드컵로 00', ok: true },
    { id: 'tel',   icon: '☎️', label: '전화번호',    val: '02-000-1111', ok: true },
    { id: 'er',    icon: '🚑', label: '응급실 운영', val: '안 함', ok: true },
    { id: 'park',  icon: '🅿️', label: '주차 요금',   val: '30분 무료' },
    { id: 'menu',  icon: '🍽️', label: '병원 식당',   val: '오늘 메뉴 김치찌개' },
  ];

  XP.reg('S17', {
    icon: '🌙', title: 'E-Gen에서 확인할 것 — 출발 전 확인과 전화', hint: '출발 전에 꼭 확인해야 할 정보 4개를 눌러 확인해요',
    note: '📱 E-Gen 정보 카드를 직접 눌러 확인해요', lockHint: '1단계 정답을 고르면 E-Gen이 열려요',
    init() { return { checked: {}, calling: false, called: false }; },
    check(st) {
      const n = EG_INFO.filter(x => st.checked[x.id]).length;
      return [
        { t: `진료 시간·위치·전화번호·응급실 여부 확인 (${n}/4)`, done: n === 4 },
        { t: '전화로 한 번 더 확인하기', done: !!st.called },
      ];
    },
    html(st) {
      const n = EG_INFO.filter(x => st.checked[x.id]).length;
      const rows = EG_INFO.map(it => {
        const on = !!st.checked[it.id];
        return `<button class="ei-row ${on ? 'on' : ''}" data-hit="info:${it.id}" onclick="XP.hit('info','${it.id}')">
          <span class="ei-ic">${it.icon}</span><span class="ei-tx"><small>${esc(it.label)}</small><b>${esc(it.val)}</b></span><i>${on ? '✓' : ''}</i></button>`;
      }).join('');
      const foot = st.called
        ? `<div class="eh-say">📞 "네, 지금 진료 중이에요. 밤 12시까지 접수받아요."</div>`
        : (st.calling ? '<div class="eh-callscr">📞 연결 중… ☎ 02-000-1111</div>'
          : `<button class="xbig eh-call ${n === 4 ? 'ready' : ''}" data-hit="call" onclick="XP.hit('call')">📞 전화로 한 번 더 확인하기</button>`);
      return `<div class="egen ei-card">
          <div class="egen-top"><small>응급의료포털 · E-Gen · 야간진료 병원</small><b>하늘빛내과의원</b></div>
          <div class="ei-sub"><span class="eh-tag on">● 진료 중</span> <small>야간진료 · 오늘 24:00까지</small></div>
          <div class="ei-list">${rows}</div>
          ${foot}
        </div>`;
    },
    on(st, ev, a) {
      if (ev === 'info') {
        const it = EG_INFO.find(x => x.id === a); if (!it) return;
        if (!it.ok) { XP.err('출발 전에 꼭 확인할 내용이 아니에요. 진료 시간·위치·전화번호·응급실 여부를 확인해요.'); return; }
        if (st.checked[a]) return;
        st.checked[a] = true;
        if (window.Snd) Snd.ding();
        const n = EG_INFO.filter(x => st.checked[x.id]).length;
        if (n === 4) XP.ok('4가지를 다 확인했어요! 이제 전화로 한 번 더 확인해요.');
        else XP.ok(`${it.label}을(를) 확인했어요!`);
        return;
      }
      if (ev === 'call') {
        const n = EG_INFO.filter(x => st.checked[x.id]).length;
        if (n < 4) { XP.info('확인할 것 4가지를 먼저 눌러요.'); return; }
        if (st.calling || st.called) return;
        st.calling = true;
        if (window.Snd) Snd.ring();
        XP.ok('전화를 거는 중…');
        XP.later(() => {
          if (st.calling !== true) return;
          st.calling = false; st.called = true;
          if (window.Snd) Snd.ding();
          XP.finish('E-Gen에서 확인하고 전화로 한 번 더 확인했어요! 이제 출발해요.');
        }, 1100);
      }
    },
  });

  /* ================= 스테이지 6 · S18 119 전화 다이얼 ================= */
  const SYMP = [
    { id: 'unconscious', t: '의식이 없어요', ok: true, okMsg: '맞아요! 의식이 없어요 — 바로 119예요.' },
    { id: 'breath',      t: '숨쉬기 힘들어요', ok: true, okMsg: '맞아요! 숨쉬기 힘들어요 — 바로 119예요.' },
    { id: 'chest',       t: '가슴이 심하게 아파요', ok: false },
    { id: 'throat',      t: '3일 전부터 목이 따가워요', ok: false },
    { id: 'rash',        t: '가벼운 두드러기가 났어요', ok: false },
    { id: 'wrist',       t: '넘어져서 손목이 조금 부었어요', ok: false },
  ];
  const ADDR = [
    { id: 'mapo', t: '서울 마포구 월드컵로 00' },
    { id: 'songpa', t: '서울 송파구 올림픽로 00' },
    { id: 'demo', t: '○○시 ○○동' },
  ];

  XP.reg('S18', {
    icon: '🚨', title: '119 전화 다이얼 → 상황과 주소 말하기', hint: '1-1-9를 누르고 통화 → 상황과 주소를 말해요',
    note: '📞 119 전화기를 직접 눌러요', lockHint: '1단계 정답을 고르면 전화기가 열려요',
    init() { return { phase: 'dial', dial: '', report: {}, addr: null }; },
    check(st) {
      const rn = ['unconscious', 'breath'].filter(k => st.report[k]).length;
      const conn = st.phase === 'report' || st.phase === 'addr' || !!st.addr;
      return [
        { t: '1-1-9 누르고 통화하기', done: conn },
        { t: `상황 말하기 — 의식 없음·숨쉬기 힘듦 (${rn}/2)`, done: rn === 2 },
        { t: '주소 알려주기', done: !!st.addr },
      ];
    },
    html(st) {
      if (st.phase === 'dial') {
        return `<div class="xp-phone call-ph emg">
          <div class="cl-note emg">🚨 응급 상황이에요 — <b>119</b>를 눌러요</div>
          <div class="cl-num emg">${st.dial || '<span class="ph">번호를 눌러요</span>'}</div>
          ${XPU.padHtml('pad')}
          <div class="cl-actions">
            <button class="cl-bk" data-hit="back" onclick="XP.hit('back')" aria-label="지우기">⌫</button>
            <button class="cl-call emg" data-hit="call" onclick="XP.hit('call')">📞 통화</button>
          </div>
        </div>`;
      }
      if (st.phase === 'connecting') {
        return `<div class="xp-phone call-ph dark emg">
          <div class="cl-conn"><div class="cl-ring emg">🚨</div><b>119 연결 중…</b><small>긴급 신고 전화</small></div>
        </div>`;
      }
      const rep = ['unconscious', 'breath'].filter(k => st.report[k]).map(k => `<div class="cl-bub me">${esc(SYMP.find(s => s.id === k).t)}</div>`).join('');
      if (st.phase === 'report') {
        return `<div class="xp-phone call-ph emg-talk">
          <div class="cl-top emg"><img src="img/p-mteacher.jpg" alt="119 상담원"><div><b>119 상담원</b><small>긴급 신고 · 통화 중</small></div></div>
          <div class="eh-scene">📌 지금 상황: <b>친구가 갑자기 쓰러져서 의식이 없고, 숨을 힘들게 쉬어요.</b></div>
          <div class="cl-log">
            <div class="cl-bub clerk">119입니다. 어떤 상황인가요?</div>
            ${rep}
          </div>
          <div class="cl-opts emg">
            ${SYMP.map(s => `<button class="cl-opt ${st.report[s.id] ? 'on' : ''}" data-hit="sym:${s.id}" onclick="XP.hit('sym','${s.id}')" ${st.report[s.id] ? 'disabled' : ''}>${st.report[s.id] ? '✓ ' : ''}${esc(s.t)}</button>`).join('')}
          </div>
        </div>`;
      }
      return `<div class="xp-phone call-ph emg-talk">
        <div class="cl-top emg"><img src="img/p-mteacher.jpg" alt="119 상담원"><div><b>119 상담원</b><small>긴급 신고 · 통화 중</small></div></div>
        <div class="eh-scene">📌 내가 있는 곳: <b>서울 마포구 월드컵로 00</b> (친구 집 근처)</div>
        <div class="cl-log">
          <div class="cl-bub clerk">119입니다. 어떤 상황인가요?</div>
          ${rep}
          <div class="cl-bub clerk">주소가 어디예요?</div>
        </div>
        <div class="cl-opts">
          ${ADDR.map(a => `<button class="cl-opt" data-hit="addr:${a.id}" onclick="XP.hit('addr','${a.id}')">${esc(a.t)}</button>`).join('')}
        </div>
      </div>`;
    },
    on(st, ev, a) {
      if (ev === 'pad') {
        if (st.phase !== 'dial') return;
        if (st.dial.length >= 4) { XP.info('번호는 세 자리예요. ⌫로 지울 수 있어요.'); return; }
        st.dial += a;
        if (window.Snd) Snd.dtmf(a);
        return;
      }
      if (ev === 'back') { if (st.dial) { st.dial = st.dial.slice(0, -1); if (window.Snd) Snd.key(); } return; }
      if (ev === 'call') {
        if (st.dial !== '119') { XP.err('119를 눌러야 해요. 급할 때는 1-1-9를 눌러요.'); return; }
        st.phase = 'connecting';
        if (window.Snd) Snd.ring();
        XP.ok('119에 연결하는 중…');
        XP.later(() => {
          if (st.phase !== 'connecting') return;
          st.phase = 'report';
          XP.refresh();
          XP.info('연결됐어요! 119 상담원의 질문에 대답해요.');
        }, 1300);
        return;
      }
      if (ev === 'sym') {
        if (st.phase !== 'report') return;
        const s = SYMP.find(x => x.id === a); if (!s || st.report[a]) return;
        if (s.ok) {
          st.report[a] = true;
          if (window.Snd) Snd.ding();
          if (st.report.unconscious && st.report.breath) {
            st.phase = 'addr';
            XP.ok('상황을 잘 말했어요! 이제 주소를 알려 줘요.');
          } else XP.ok(s.okMsg);
        } else {
          XP.err('지금 친구에게 해당하는 상황만 말해요. 쓰러져서 의식이 없고, 숨을 힘들게 쉬고 있어요.');
        }
        return;
      }
      if (ev === 'addr') {
        if (st.phase !== 'addr') return;
        if (a === 'mapo') {
          st.addr = a;
          if (window.Snd) Snd.ding();
          XP.finish('119에 정확히 신고했어요! 의식 없음·호흡곤란은 바로 119예요.');
        } else {
          XP.err('지금 있는 곳의 주소를 알려 줘야 해요. 위에 적힌 내 위치를 확인해요.');
        }
      }
    },
  });

})();
