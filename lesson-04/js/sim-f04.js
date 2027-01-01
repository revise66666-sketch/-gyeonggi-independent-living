/* ============================================================
   실전 4 (F04) · 1+1 · 행사 코너의 함정 (8,000원 · 마트)
   입구 → 문 열고 들어가기 → 행사 코너(1+1·2+1 판별) → 음료 냉장고 → 계산대(영수증 오결제 확인) → 출구
   ============================================================ */
'use strict';
window.L04_SIM_CTRL = window.L04_SIM_CTRL || {};

L04_SIM_CTRL.F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '마트 행사 함정', title: '별빛마트 1+1 · 행사 코너의 함정',
  loc: '별빛마트 행사 코너', time: '오후 4:30', world: 'img/gen/l04-f04.jpg', budget: 8000,
  intro: {
    situation: '친구 둘과 나눠 먹을 간식을 8,000원 안에서 사기로 했어요. 별빛마트 앞에는 1+1, 2+1 행사 현수막이 붙어 있어요. 진열대 가격표와 계산대 값이 다르다는 말도 있어요. 행사 상품이 정말 싼지 계산해 보고, 영수증도 꼼꼼히 확인해요.',
    missions: ['행사 POP를 보고 1봉지·1개만 필요할 때 진짜 싼 것 고르기', '필요 없는 2+1 행사품 유혹 참기', '음료 1+1이 진짜 이득인지 계산해 고르기', '영수증에서 1+1이 적용되지 않은 오결제를 찾아 말하기'],
  },
  scenes: {
    base: { label: '마트 입구 · 행사 현수막' },
    shelf: { img: 'img/sc-f04-shelf.jpg', label: '행사 코너 (1+1·2+1)' },
    fridge: { img: 'img/sc-f04-fridge.jpg', label: '음료 냉장고' },
    counter: { img: 'img/sc-f04-counter.jpg', label: '계산대' },
    exit: { img: 'img/sc-f04-exit.jpg', label: '마트 밖' },
    calc: { img: 'img/sc-f04-calc.jpg', label: '1+1 단품 가격 계산' },
    refuse: { img: 'img/sc-f04-refuse.jpg', label: '필요 없는 2+1 참기' },
  },

  init(s) {
    s.clock = '5:05';
    s.bag = [{ icon: '🏷️', name: '행사 POP', sub: '1+1·2+1 행사 상품과 가격' }];
    s.popRead = false; s.doorOpen = false;
    s.chips = 0; s.pie = 0; s.refused = false; s.tempted = false;
    s.drinkTagSeen = false; s.cola = 0;
    s.paid = false; s.issueFixed = false;
    s.thrift = 70; s.manner = 70; s.mistakes = 0; s.ending = false;
  },

  hud(s) {
    const spent = s.chips + s.pie + s.cola + (s.tempted ? 3900 : 0);
    return {
      time: s.clock, thrift: s.thrift, manner: s.manner, bag: s.bag,
      budget: { limit: 8000, spent },
      tint: s.ending ? 'happy' : ((spent > 8000) ? 'warn' : 'ok'),
      goals: [
        { t: '행사 POP 확인하기', done: s.popRead },
        { t: '문 열고 들어가 행사 코너 찾기', done: s.doorOpen },
        { t: '감자칩 단품 vs 1+1 비교해 고르기', done: !!s.chips },
        { t: '초코파이 단품 vs 2+1 비교해 고르기', done: !!s.pie },
        { t: '필요 없는 2+1 행사품 참기', done: s.refused },
        { t: '콜라 1+1이 진짜 이득인지 계산하기', done: !!s.cola },
        { t: '영수증에서 1+1 미적용 오결제 찾기', done: s.issueFixed },
        { t: '정정된 영수증 확인하고 나오기', done: s.paid },
      ],
    };
  },

  hots(s) {
    const sc = SIM.s.scene || 'base';
    if (sc === 'base') return [
      { id: 'pop', x: 60, y: 42, label: '🏷️ 행사 POP 보기', done: s.popRead },
      { id: 'door', x: 50, y: 55, label: '🚪 문 열고 들어가기', done: s.doorOpen, urgent: s.popRead && !s.doorOpen },
    ];
    if (sc === 'shelf') {
      const hs = [
        { id: 'pickChips', x: 62, y: 34, label: '감자칩 1+1 비교', done: !!s.chips },
        { id: 'pickPie', x: 40, y: 52, label: '초코파이 2+1 비교', done: !!s.pie },
      ];
      if (!s.refused && !s.tempted) hs.push({ id: 'tempt', x: 78, y: 66, label: '치킨스낵 2+1 (3,900원)', urgent: false });
      if (s.chips && s.pie && (s.refused || s.tempted)) hs.push({ id: 'goFridge', x: 22, y: 45, label: '음료 냉장고로 이동', urgent: true });
      return hs;
    }
    if (sc === 'fridge') {
      const hs = [{ id: 'drinkTag', x: 62, y: 36, label: '음료 가격표 보기', done: s.drinkTagSeen }];
      if (s.drinkTagSeen && !s.cola) hs.push({ id: 'pickCola', x: 50, y: 50, label: '콜라 고르기', urgent: true });
      if (s.cola) hs.push({ id: 'goCounter', x: 26, y: 62, label: '계산대로 이동', urgent: true });
      return hs;
    }
    if (sc === 'counter') return [{ id: 'pay', x: 48, y: 55, label: '계산대에서 계산하기', done: s.paid, urgent: !s.paid }];
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'pop') { s.popRead = true; Snd.ok(); this.upd(); SIM.showItem({ icon: '🏷️', name: '행사 POP' }, '1+1·2+1은 필요한 수량일 때만 이득! 1개당 가격을 계산해 봐요'); return; }
    if (id === 'door') {
      if (!s.popRead) { SIM.dlg({ who: '🏷️ 행사 POP', face: '🏷️', text: '행사 코너에 들어가기 전에 <b>POP</b>를 확인해요. 어떤 행사가 있나요?', buttons: [
        { t: '행사 POP 보기', pri: true, fn: () => { s.popRead = true; this.upd(); SIM.showItem({ icon: '🏷️', name: '행사 POP' }); } },
        { t: '그냥 들어가기', fn: () => { s.doorOpen = true; s.thrift -= 3; SIM.scene('shelf'); this.upd(); } },
      ] }); return; }
      s.doorOpen = true; Snd.pop(); SIM.scene('shelf'); this.upd();
      SIM.flash('행사 코너로 들어왔어요. 1+1과 2+1, 정말 쌀까요?', 'good');
      return;
    }
    if (id === 'pickChips') {
      SIM.dlg({ who: '🍟 감자칩 행사대', face: '🍟', text: '감자칩이 <b>1봉지</b> 필요해요. 단품 <b>1,500원</b>, 1+1 <b>2,900원</b>(2봉지). 계산기로 비교해 고르세요.', buttons: [
        { t: '단품 1봉지 · 1,500원', pri: true, fn: () => { s.chips = 1500; Snd.pop(); this.upd(); SIM.flash('1봉지만 필요하니 단품 1,500원이 1,400원 더 싸요!', 'good'); SIM.cut('calc', 2200); } },
        { t: '1+1 행사 · 2,900원 (2봉지)', fn: () => { Snd.err(); SIM.flash('1+1은 2,900 ÷ 2 = 1,450원이지만, 1봉지만 필요해요. 1,500원 단품이 더 싸요!', 'warn'); } },
      ] });
      return;
    }
    if (id === 'pickPie') {
      SIM.dlg({ who: '🍫 초코파이 행사대', face: '🍫', text: '초코파이가 <b>1개</b> 필요해요. 단품 <b>1,600원</b>, 2+1 <b>4,200원</b>(3개). 무엇을 고를까요?', buttons: [
        { t: '단품 1개 · 1,600원', pri: true, fn: () => { s.pie = 1600; Snd.pop(); this.upd(); SIM.flash('1개만 필요하니 단품 1,600원이 좋아요! 2+1은 1개당 1,400원이지만 2개가 남아요.', 'good'); } },
        { t: '2+1 행사 · 4,200원 (3개)', fn: () => { Snd.err(); SIM.flash('3개 중 2개는 필요 없어요! 1개만 필요하면 단품 1,600원이 낫지요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'tempt') {
      SIM.dlg({ who: '🍗 치킨스낵 2+1', face: '🍗', text: '치킨스낵 2+1이 <b>3,900원</b>이에요. 메모에는 없는데 싸 보여요. 담을까요?', buttons: [
        { t: '참아요. 필요한 것만 사요', pri: true, fn: () => { s.refused = true; s.thrift += 6; Snd.ok(); this.upd(); SIM.flash('필요 없는 2+1을 참았어요! 예산 8,000원을 지켜요.', 'good'); SIM.cut('refuse', 2200); } },
        { t: '싸니까 담아요', fn: () => { s.tempted = true; s.mistakes += 1; Snd.err(); this.upd(); SIM.flash('담으면 합계가 8,500원! 예산 8,000원을 넘어요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'goFridge') {
      if (s.tempted) { SIM.dlg({ who: '🧺 바구니', face: '🧺', text: '치킨스낵을 담아서 <b>8,500원</b>! 예산 8,000원을 500원 넘었어요. 어떻게 할까요?', buttons: [
        { t: '치킨스낵을 다시 진열대에 놓는다', pri: true, fn: () => { s.tempted = false; Snd.ok(); this.upd(); SIM.scene('fridge'); SIM.flash('예산 초과를 알아차리고 치킨스낵을 다시 놓았어요!', 'good'); } },
        { t: '그냥 산다', fn: () => { SIM.scene('fridge'); Snd.err(); this.upd(); SIM.flash('예산을 넘겼어요. 다음부터는 필요한 것만 사요.', 'warn'); } },
      ] }); return; }
      SIM.scene('fridge'); this.upd(); SIM.flash('음료 냉장고예요. 콜라 1+1, 정말 쌀까요?', 'good');
      return;
    }
    if (id === 'drinkTag') { s.drinkTagSeen = true; Snd.ok(); this.upd(); SIM.zoom('음료 가격표', '콜라 단품 900원, 1+1 1,500원(2개) → 1개당 750원!'); return; }
    if (id === 'pickCola') {
      SIM.dlg({ who: '🥤 음료 냉장고', face: '🥤', text: '콜라가 <b>2개</b> 필요해요. 단품 900원, 1+1 <b>1,500원</b>(2개). 계산기로 비교해 고르세요.', buttons: [
        { t: '1+1 행사 · 1,500원 (2개)', pri: true, fn: () => { s.cola = 1500; Snd.pop(); this.upd(); SIM.flash('1,500 ÷ 2 = 1개당 750원! 단품 900원보다 300원 아껴요.', 'good'); } },
        { t: '단품 2개 · 900원 × 2 = 1,800원', fn: () => { Snd.err(); SIM.flash('단품 2개는 1,800원! 1+1 1,500원이 300원 더 싸요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'goCounter') { SIM.scene('counter'); this.upd(); SIM.flash('계산대예요. 계산하고 영수증을 꼭 확인해요!', 'good'); return; }
    if (id === 'pay') {
      if (!s.cola) { SIM.flash('콜라를 아직 고르지 않았어요!', 'warn'); Snd.err(); return; }
      PAY.open({
        title: '마트 계산대', pay: 'card',
        items: [{ icon: '🍟', name: '감자칩', price: 1500 }, { icon: '🍫', name: '초코파이', price: 1600 }, { icon: '🥤', name: '콜라', price: 900, qty: 2 }],
        receipt: {
          store: '별빛마트',
          issue: { total: 4900, hint: '콜라가 1+1 1,500원인데 900원씩 두 번 찍혔어요!' },
          lines: [{ n: '감자칩', p: 1500 }, { n: '초코파이', p: 1600 }, { n: '콜라', p: 900, bad: true }, { n: '콜라', p: 900, bad: true }],
          fixedLines: [{ n: '감자칩', p: 1500 }, { n: '초코파이', p: 1600 }, { n: '콜라 1+1', p: 1500 }],
          fixedTotal: 4600,
        },
        onIssue: () => { s.issueFixed = true; s.thrift += 5; SIM.updHud(); SIM.updHot(); },
        onDone: () => { s.paid = true; s.thrift += 8; s.manner += 5; this.upd(); SIM.scene('exit'); this.finish(); },
      });
      return;
    }
  },

  finish() {
    const s = SIM.s;
    if (s.ending) return;
    s.ending = true;
    SIM.updHud(); SIM.updHot();
    const stars = (s.mistakes > 0 || !s.issueFixed) ? 2 : 3;
    const title = stars === 3 ? '행사 함정을 꿰뚫는 달인' : '꼼꼼하게 확인한 장보기';
    s.thrift = Math.max(30, Math.min(100, s.thrift + 4));
    setTimeout(() => {
      SIM.result({
        stars, title, heading: '행사 코너 장보기 성공!',
        badges: ['🏷️ 1+1·2+1 판별', '🧮 1개당 가격 계산', '🧾 영수증 오결제 정정'],
        sum: ['감자칩 단품 1,500원 + 초코파이 단품 1,600원 + 콜라 1+1 1,500원 = 4,600원', '필요 없는 2+1 치킨스낵은 참았어요', '영수증에서 1+1이 적용되지 않은 콜라 900원×2를 찾아 직원에게 말하고 4,600원으로 정정받았어요'],
      });
    }, 700);
  },

  onStart() {
    const s = SIM.s;
    SIM.dlg({ who: '🏷️ 행사 POP', face: '🏷️', text: '별빛마트 행사 코너에 왔어요. 진열대 가격표(1,500원)와 계산대 값(1,800원)이 다르다는 소문이 있어요. 친구와 나눠 먹을 간식 예산은 <b>8,000원</b>. 행사 상품이 진짜 싼지 계산해 봐요!', buttons: [
      { t: '🏷️ 행사 POP 보기', pri: true, fn: () => { s.popRead = true; this.upd(); SIM.showItem({ icon: '🏷️', name: '행사 POP' }, '1+1·2+1은 필요한 수량일 때만 이득!'); } },
    ] });
  },
};
