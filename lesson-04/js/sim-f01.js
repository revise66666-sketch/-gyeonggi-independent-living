/* ============================================================
   실전 1 (F01) · 편의점 5,000원 간식 미션
   입구 → 문 열고 들어가기 → 진열대(품절 대체 문의·유혹 참기) → 냉장고 → 계산대 → 출구
   ============================================================ */
'use strict';
window.L04_SIM_CTRL = window.L04_SIM_CTRL || {};

L04_SIM_CTRL.F01 = {
  id: 'F01', badge: '실전 1', short: '5,000원 간식 미션', title: '편의점 5,000원 간식 미션',
  loc: '행복편의점', time: '오후 4:20', world: 'img/w-f01.jpg', budget: 5000,
  intro: {
    situation: '방과 후 동아리 모임에서 친구 3명과 나눠 먹을 간식을 5,000원 안에서 사야 해요. 메모에는 감자칩 1봉지와 음료 3개가 적혀 있어요. 편의점 입구에 도착했어요.',
    missions: ['문을 열고 들어가 장보기 메모 확인하기', '5,000원 안에서 메모대로 담기 (젤리 유혹 참기)', '품절된 감자칩 대신 직원에게 물어 대체품 고르기', '계산·영수증 확인하고 나오기'],
  },
  scenes: {
    base: { label: '편의점 입구' },
    shelf: { img: 'img/sc-f01-shelf.jpg', label: '과자 진열대' },
    fridge: { img: 'img/sc-f01-fridge.jpg', label: '음료 냉장고' },
    counter: { img: 'img/sc-f01-counter.jpg', label: '계산대' },
    exit: { img: 'img/sc-f01-exit.jpg', label: '편의점 밖' },
    staff: { img: 'img/sc-f01-staff.jpg', label: '직원에게 품절·대체품 문의' },
    basket: { img: 'img/sc-f01-basket.jpg', label: '콘스낵과 음료 3개 담기' },
  },

  init(s) {
    s.clock = '4:20';
    s.bag = [{ icon: '📝', name: '장보기 메모', sub: '감자칩 1봉지, 음료 3개 (5,000원 안)' }];
    s.memoRead = false; s.doorOpen = false;
    s.shelfChecked = false; s.askedStaff = false; s.canSnack = false; s.snack = 0;
    s.tempted = false; s.temptRefused = false; s.temptRecovered = false;
    s.drink = 0; s.paid = false;
    s.thrift = 70; s.manner = 70; s.mistakes = 0;
    s.ending = false;
  },

  hud(s) {
    const spent = (s.snack || 0) + (s.drink || 0) + (s.tempted ? 2200 : 0);
    return {
      time: s.clock, thrift: s.thrift, manner: s.manner, bag: s.bag,
      budget: { limit: 5000, spent },
      tint: s.ending ? 'happy' : ((spent > 5000) ? 'warn' : 'ok'),
      goals: [
        { t: '장보기 메모 확인하기', done: s.memoRead },
        { t: '문 열고 편의점 안으로 들어가기', done: s.doorOpen },
        { t: '진열대에서 품절 확인하기', done: s.shelfChecked },
        { t: '직원에게 품절·대체품 물어보기', done: s.askedStaff },
        { t: '대체품 콘스낵 담기', done: !!s.snack },
        { t: '젤리·과자 유혹 참기', done: s.temptRefused || s.temptRecovered },
        { t: '음료 3개 고르기 (1,500원)', done: !!s.drink },
        { t: '계산하고 영수증 확인하기', done: s.paid },
      ],
    };
  },

  hots(s) {
    const sc = SIM.s.scene || 'base';
    if (sc === 'base') return [
      { id: 'memo', x: 46, y: 72, label: '📝 장보기 메모 보기', done: s.memoRead },
      { id: 'door', x: 52, y: 48, label: '🚪 문 열고 들어가기', done: s.doorOpen, urgent: s.memoRead && !s.doorOpen },
    ];
    if (sc === 'shelf') {
      const hs = [
        { id: 'snackShelf', x: 63, y: 30, label: '감자칩 진열대 살펴보기', done: s.shelfChecked },
      ];
      if (s.shelfChecked && !s.askedStaff) hs.push({ id: 'staff', x: 39, y: 40, label: '직원에게 품절 문의하기', urgent: true });
      if (s.canSnack && !s.snack) hs.push({ id: 'cornSnack', x: 55, y: 60, label: '콘스낵 1,600원 담기', urgent: true });
      if (!s.temptRefused && !s.temptRecovered) hs.push({ id: 'tempt', x: 83, y: 68, label: '젤리 1+1 (2,200원)', urgent: false });
      hs.push({ id: 'goFridge', x: 12, y: 40, label: '음료 냉장고로 이동' });
      return hs;
    }
    if (sc === 'fridge') {
      const hs = [{ id: 'pickDrink', x: 55, y: 45, label: '음료 3개 고르기', done: !!s.drink }];
      if (s.drink) hs.push({ id: 'goCounter', x: 30, y: 60, label: '계산대로 이동', urgent: true });
      return hs;
    }
    if (sc === 'counter') {
      return [{ id: 'pay', x: 50, y: 55, label: '계산대에서 계산하기', done: s.paid, urgent: !s.paid }];
    }
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'memo') { s.memoRead = true; Snd.ok(); this.upd(); SIM.showItem({ icon: '📝', name: '장보기 메모' }, '5,000원 안에서 감자칩 1봉지와 음료 3개를 사요'); return; }
    if (id === 'door') {
      if (!s.memoRead) {
        SIM.dlg({ who: '📝 장보기 메모', face: '📝', text: '문을 열기 전에 <b>장보기 메모</b>부터 확인해요. 무엇을 사야 하나요?', buttons: [
          { t: '메모 확인하기', pri: true, fn: () => { s.memoRead = true; this.upd(); SIM.showItem({ icon: '📝', name: '장보기 메모' }); } },
          { t: '그냥 들어가기', fn: () => { s.doorOpen = true; s.thrift -= 5; Snd.pop(); SIM.scene('shelf'); this.upd(); } },
        ] });
        return;
      }
      s.doorOpen = true; Snd.pop(); SIM.scene('shelf'); this.upd();
      SIM.flash('문을 열고 편의점 안으로 들어왔어요. 과자 진열대를 찾아요!', 'good');
      return;
    }
    if (id === 'snackShelf') {
      s.shelfChecked = true; Snd.ok(); this.upd();
      if (!s.bag.find(b => b.name === '감자칩 가격표')) s.bag.push({ icon: '🏷️', name: '감자칩 가격표', sub: '감자칩·콘칩 품절, 콘스낵 1,600원', pop: true });
      SIM.zoom('감자칩 가격표', '감자칩과 콘칩은 품절이에요! 콘스낵이 1,600원에 있어요.');
      return;
    }
    if (id === 'staff') {
      SIM.focus('shelf');
      TALK.start({
        who: '편의점 직원', img: 'img/p-mteacher.jpg', role: '품절된 물건을 물어봐요',
        steps: [
          { say: '어서 오세요! 찾으시는 과자가 있으세요?',
            choices: [
              { t: '감자칩을 찾는데 다 비어 있어요. 품절인가요? 비슷한 다른 과자 있어요?', after: '아, 감자칩은 오늘 품절이에요. 대신 같은 가격대의 콘스낵이 있어요.' },
              { t: '아무거나 주세요.', bad: true, fb: '어떤 과자가 필요한지 말해야 직원이 찾아 줄 수 있어요.' },
              { t: '그냥 구경하는 중이에요.', bad: true, fb: '찾는 물건이 없다는 것부터 물어봐요.' },
            ] },
          { say: '콘스낵은 1,600원이에요. 감자칩과 가격이 비슷해요. 이걸로 드릴까요?',
            choices: [
              { t: '네, 콘스낵으로 할게요. 1,600원이면 예산에 맞아요.', after: '좋아요! 콘스낵은 진열대 왼쪽 아래에 있어요. 직접 담아 가세요.' },
              { t: '아니요, 아무것도 필요 없어요.', bad: true, fb: '감자칩 대신 콘스낵이 같은 가격대예요. 예산 5,000원 안에 들어와요.' },
            ] },
          { say: '음료는 냉장고에 있고, 3개 사면 1,500원인 탄산음료가 제일 싸요.',
            choices: [
              { t: '감사합니다! 알려 주셔서 고마워요.', after: '천천히 고르세요.' },
            ] },
        ],
        closing: '콘스낵은 진열대에 있어요. 예산 5,000원 안에서 잘 고르셨어요!',
        onDone: () => {
          s.askedStaff = true; s.canSnack = true; s.manner += 8; s.thrift += 3;
          Snd.ok(); this.upd();
          SIM.flash('품절인지, 비슷한 대체품이 있는지 물어봤어요! 콘스낵을 담아요.', 'good');
          SIM.cut('staff', 2400);
        },
      });
      return;
    }
    if (id === 'cornSnack') {
      if (s.tempted) { SIM.flash('먼저 젤리를 다시 진열대에 놓아야 해요!', 'warn'); Snd.err(); return; }
      s.snack = 1600; Snd.pop(); this.upd();
      SIM.flash('콘스낵 1,600원을 바구니에 담았어요. 이제 음료 3개를 골라요!', 'good');
      return;
    }
    if (id === 'tempt') {
      if (s.tempted) {
        SIM.dlg({ who: '🧺 바구니', face: '🧺', text: '젤리를 담았더니 합계가 <b>5,300원</b>! 예산 5,000원을 300원 넘었어요. 어떻게 할까요?', buttons: [
          { t: '예산을 넘었으니 젤리를 다시 진열대에 놓는다', pri: true, fn: () => { s.tempted = false; s.temptRecovered = true; s.thrift += 2; Snd.ok(); this.upd(); SIM.flash('예산 초과를 알아차리고 젤리를 다시 놓았어요!', 'good'); } },
          { t: '그냥 산다', fn: () => { s.thrift -= 8; Snd.err(); this.upd(); SIM.flash('예산을 넘었어요! 다음부터는 메모에 있는 것만 사요.', 'warn'); } },
        ] });
        return;
      }
      SIM.dlg({ who: '🍬 젤리 1+1 행사', face: '🍬', text: '젤리 1+1이 <b>2,200원</b>이에요. 메모에는 없지만 싸 보여요. 담을까요?', buttons: [
        { t: '참아요. 메모에 없으니 사지 않아요', pri: true, fn: () => { s.temptRefused = true; s.thrift += 6; Snd.ok(); this.upd(); SIM.flash('충동구매를 참았어요! 메모에 있는 것만 사요.', 'good'); } },
        { t: '싸니까 하나 담아요', fn: () => { s.tempted = true; s.mistakes += 1; Snd.err(); this.upd(); }
        },
      ] });
      return;
    }
    if (id === 'goFridge') {
      SIM.scene('fridge'); this.upd();
      SIM.flash('음료 냉장고 앞이에요. 예산에 맞게 음료 3개를 골라요.', 'good');
      return;
    }
    if (id === 'pickDrink') {
      if (!s.snack) { SIM.dlg({ who: '🧺 바구니', face: '🧺', text: '과자부터 담아야 해요. 진열대에서 콘스낵을 담아요.', buttons: [{ t: '진열대로 돌아가기', pri: true, fn: () => { SIM.scene('shelf'); this.upd(); } }] }); return; }
      SIM.dlg({ who: '🥤 음료 냉장고', face: '🥤', text: '음료가 <b>3개</b> 필요해요. 어떤 음료를 고를까요?', buttons: [
        { t: '탄산음료 1개 500원 × 3개 = 1,500원', pri: true, fn: () => { s.drink = 1500; Snd.pop(); this.upd(); SIM.flash('음료 3개를 1,500원에 골랐어요! 합계 3,100원, 예산 5,000원 안이에요.', 'good'); SIM.cut('basket', 2200); } },
        { t: '과즙음료 1+1 1,800원 + 낱개 900원 = 2,700원', fn: () => { Snd.err(); SIM.flash('3개 사면 2,700원! 예산을 넘어요. 3개 1,500원인 탄산음료를 골라요.', 'warn'); } },
        { t: '에너지드링크 1개 2,000원 × 3개 = 6,000원', fn: () => { Snd.err(); SIM.flash('6,000원은 예산 5,000원을 넘어요!', 'warn'); } },
      ] });
      return;
    }
    if (id === 'goCounter') { SIM.scene('counter'); this.upd(); SIM.flash('계산대예요. 계산대로 이동했어요.', 'good'); return; }
    if (id === 'pay') {
      if (!s.snack || !s.drink) {
        SIM.dlg({ who: '🧺 바구니', face: '🧺', text: '아직 담지 않은 물건이 있어요. 진열대와 냉장고를 확인해요.', buttons: [
          { t: '진열대로 가기', fn: () => { SIM.scene('shelf'); this.upd(); } },
          { t: '음료 냉장고로 가기', fn: () => { SIM.scene('fridge'); this.upd(); } },
        ] });
        return;
      }
      if (s.tempted) { SIM.dlg({ who: '🧺 바구니', face: '🧺', text: '예산을 넘었어요! 진열대에서 젤리를 다시 놓고 와야 해요.', buttons: [{ t: '진열대로 가기', pri: true, fn: () => { SIM.scene('shelf'); this.upd(); } }] }); return; }
      PAY.open({
        title: '편의점 계산대', pay: 'cash', cashGiven: 5000,
        items: [{ icon: '🌽', name: '콘스낵', price: 1600 }, { icon: '🥤', name: '탄산음료', price: 500, qty: 3 }],
        receipt: { store: '행복편의점', lines: [{ n: '콘스낵', p: 1600 }, { n: '탄산음료', p: 500, q: 3 }] },
        onDone: () => { s.paid = true; this.upd(); SIM.scene('exit'); this.finish(); },
      });
      return;
    }
  },

  finish() {
    const s = SIM.s;
    if (s.ending) return;
    s.ending = true;
    SIM.updHud(); SIM.updHot();
    const stars = (s.tempted || s.mistakes > 0) ? (s.temptRecovered ? 2 : 1) : 3;
    const title = stars === 3 ? '예산 지킴이 간식 대장' : (stars === 2 ? '고쳐서 해낸 장보기 달인' : '도전한 장보기 새싹');
    s.thrift = Math.max(30, Math.min(100, s.thrift + (s.paid ? 8 : 0)));
    s.manner = Math.max(30, Math.min(100, s.manner));
    setTimeout(() => {
      SIM.result({
        stars, title, heading: '간식 장보기 성공!',
        badges: ['🛒 5,000원 예산 지킴', '💬 품절 대체품 문의', '🧾 영수증 확인'],
        sum: ['콘스낵 1,600원 + 탄산음료 3개 1,500원 = 3,100원 (예산 5,000원 안)', '품절인지 묻고 콘스낵 1,600원으로 바꿨어요', '5,000원을 내고 거스름돈 1,900원을 확인했어요'],
      });
    }, 700);
  },

  onStart() {
    const s = SIM.s;
    SIM.dlg({ who: '📝 장보기 메모', face: '📝', text: '동아리 친구 3명과 나눠 먹을 간식을 <b>5,000원</b> 안에서 사야 해요. 먼저 <b>장보기 메모</b>를 확인해요.', buttons: [
      { t: '📝 장보기 메모 보기', pri: true, fn: () => { s.memoRead = true; this.upd(); SIM.showItem({ icon: '📝', name: '장보기 메모' }, '5,000원 안에서 감자칩 1봉지와 음료 3개를 사요'); } },
    ] });
  },
};
