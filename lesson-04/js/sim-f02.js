/* ============================================================
   실전 2 (F02) · 동아리 모둠 요리 장보기 (15,000원 · 마트)
   입구 → 문 열고 들어가기 → 채소 매대(전단지·100g당 비교) → 냉장고(소비기한·예산 조정) → 셀프 계산대 → 출구
   ============================================================ */
'use strict';
window.L04_SIM_CTRL = window.L04_SIM_CTRL || {};

L04_SIM_CTRL.F02 = {
  id: 'F02', badge: '실전 2', short: '모둠 요리 장보기', title: '동아리 모둠 요리 장보기',
  loc: '우리동네 마트', time: '오전 10:30', world: 'img/w-f02.jpg', budget: 15000,
  intro: {
    situation: '동아리 모둠에서 카레라이스를 만들기로 했어요. 모둠 예산 15,000원으로 감자·양파·카레가루·우유·계란·두부를 사야 해요. 마트 입구에서 전단지를 받았어요.',
    missions: ['전단지와 가격표를 보고 감자를 100g당 가격으로 비교하기', '소비기한이 지난 우유는 빼고 고르기', '친구가 삼겹살을 넣자고 할 때 예산을 지키며 조정하기', '셀프 계산대에서 바코드 스캔·카드 결제하고 나오기'],
  },
  scenes: {
    base: { label: '마트 입구' },
    shelf: { img: 'img/sc-f02-shelf.jpg', label: '채소 매대' },
    fridge: { img: 'img/sc-f02-fridge.jpg', label: '냉장 우유·계란 매대' },
    counter: { img: 'img/sc-f02-counter.jpg', label: '셀프 계산대' },
    exit: { img: 'img/sc-f02-exit.jpg', label: '마트 밖' },
    compare: { img: 'img/sc-f02-compare.jpg', label: '감자 100g당 가격 비교' },
    tofu: { img: 'img/sc-f02-tofu.jpg', label: '친구와 상의해 두부로 바꾸기' },
  },

  init(s) {
    s.clock = '10:30';
    s.bag = [{ icon: '📄', name: '마트 전단지', sub: '감자 1kg 1,900원 · 오늘만' }];
    s.flyerRead = false; s.doorOpen = false;
    s.priceSeen = false; s.potato = 0; s.onionCurry = 0;
    s.milkSeen = false; s.milk = 0; s.egg = 0;
    s.friendTalked = false; s.meatTempted = false; s.tofu = 0;
    s.paid = false;
    s.thrift = 70; s.manner = 70; s.mistakes = 0; s.ending = false;
  },

  hud(s) {
    const spent = s.potato + s.onionCurry + s.milk + s.egg + s.tofu + (s.meatTempted ? 6900 : 0);
    return {
      time: s.clock, thrift: s.thrift, manner: s.manner, bag: s.bag,
      budget: { limit: 15000, spent },
      tint: s.ending ? 'happy' : ((spent > 15000) ? 'warn' : 'ok'),
      goals: [
        { t: '마트 전단지 확인하기', done: s.flyerRead },
        { t: '문 열고 마트 들어가기', done: s.doorOpen },
        { t: '감자 100g당 가격 비교해 고르기', done: !!s.potato },
        { t: '양파·카레가루 담기', done: !!s.onionCurry },
        { t: '우유 소비기한 확인하고 고르기', done: !!s.milk },
        { t: '계란 담기', done: !!s.egg },
        { t: '친구와 예산 상의하고 조정하기', done: s.friendTalked },
        { t: '셀프 계산대에서 결제·영수증 확인', done: s.paid },
      ],
    };
  },

  hots(s) {
    const sc = SIM.s.scene || 'base';
    if (sc === 'base') return [
      { id: 'flyer', x: 38, y: 70, label: '📄 마트 전단지 보기', done: s.flyerRead },
      { id: 'door', x: 38, y: 50, label: '🚪 문 열고 들어가기', done: s.doorOpen, urgent: s.flyerRead && !s.doorOpen },
    ];
    if (sc === 'shelf') {
      const hs = [{ id: 'priceTag', x: 62, y: 42, label: '감자 가격표 보기', done: s.priceSeen }];
      if (s.priceSeen && !s.potato) hs.push({ id: 'pickPotato', x: 46, y: 55, label: '감자 고르기', urgent: true });
      if (s.potato && !s.onionCurry) hs.push({ id: 'pickOnion', x: 70, y: 60, label: '양파·카레가루 담기', urgent: true });
      if (s.potato && s.onionCurry) hs.push({ id: 'goFridge', x: 20, y: 52, label: '냉장 매대로 이동', urgent: true });
      return hs;
    }
    if (sc === 'fridge') {
      const hs = [{ id: 'milkTag', x: 68, y: 36, label: '우유 소비기한 보기', done: s.milkSeen }];
      if (s.milkSeen && !s.milk) hs.push({ id: 'pickMilk', x: 50, y: 52, label: '우유 고르기', urgent: true });
      if (s.milk && !s.egg) hs.push({ id: 'pickEgg', x: 72, y: 62, label: '계란 담기', urgent: true });
      if (s.egg && !s.friendTalked) hs.push({ id: 'friend', x: 28, y: 45, label: '모둠 친구와 상의', urgent: true });
      if (s.friendTalked) hs.push({ id: 'goCounter', x: 24, y: 68, label: '셀프 계산대로 이동', urgent: true });
      return hs;
    }
    if (sc === 'counter') return [{ id: 'pay', x: 45, y: 55, label: '셀프 계산대에서 계산하기', done: s.paid, urgent: !s.paid }];
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'flyer') { s.flyerRead = true; Snd.ok(); this.upd(); SIM.showItem({ icon: '📄', name: '마트 전단지' }, '오늘만 감자 1kg 1,900원! 전단지와 매대 가격표를 비교해요'); return; }
    if (id === 'door') {
      if (!s.flyerRead) { SIM.dlg({ who: '📄 마트 전단지', face: '📄', text: '들어가기 전에 <b>전단지</b>부터 확인해요. 오늘 뭐가 싼가요?', buttons: [
        { t: '전단지 보기', pri: true, fn: () => { s.flyerRead = true; this.upd(); SIM.showItem({ icon: '📄', name: '마트 전단지' }); } },
        { t: '그냥 들어가기', fn: () => { s.doorOpen = true; s.thrift -= 3; SIM.scene('shelf'); this.upd(); } },
      ] }); return; }
      s.doorOpen = true; Snd.pop(); SIM.scene('shelf'); this.upd();
      SIM.flash('마트 안으로 들어왔어요. 채소 매대로 가요!', 'good');
      return;
    }
    if (id === 'priceTag') { s.priceSeen = true; Snd.ok(); this.upd(); SIM.zoom('감자 가격표', '1kg은 100g이 10개! 1,900 ÷ 10 = 190원 (계산기로 확인해요)'); return; }
    if (id === 'pickPotato') {
      SIM.dlg({ who: '🥔 감자 매대', face: '🥔', text: '감자 1kg이 필요해요. <b>100g당 가격이 가장 싼 것</b>을 고르세요. (1,900 ÷ 10을 계산기로!)', buttons: [
        { t: '감자 B · 1kg 1,900원 (100g당 190원)', pri: true, fn: () => { s.potato = 1900; Snd.pop(); this.upd(); SIM.flash('감자 B를 골랐어요! 100g당 190원으로 가장 싸요.', 'good'); SIM.cut('compare', 2200); } },
        { t: '감자 A · 1kg 2,500원 (100g당 250원)', fn: () => { Snd.err(); SIM.flash('감자 A는 100g당 250원이에요. B(190원)가 더 싸요!', 'warn'); } },
        { t: '감자 C · 1kg 2,100원 (100g당 210원)', fn: () => { Snd.err(); SIM.flash('감자 C는 100g당 210원이에요. B(190원)가 더 싸요!', 'warn'); } },
      ] });
      return;
    }
    if (id === 'pickOnion') {
      SIM.dlg({ who: '🧅 채소 매대', face: '🧅', text: '양파 3개 <b>1,290원</b>, 카레가루 <b>1,980원</b>을 담을까요?', buttons: [
        { t: '양파 3개(1,290원) + 카레가루(1,980원) 담기', pri: true, fn: () => { s.onionCurry = 3270; Snd.pop(); this.upd(); SIM.flash('양파와 카레가루를 담았어요. 합계 5,170원!', 'good'); } },
      ] });
      return;
    }
    if (id === 'goFridge') { SIM.scene('fridge'); this.upd(); SIM.flash('냉장 매대예요. 우유 소비기한을 꼭 확인해요!', 'good'); return; }
    if (id === 'milkTag') { s.milkSeen = true; Snd.ok(); this.upd(); SIM.zoom('우유 소비기한', '오늘은 12월 30일! 소비기한이 지난 우유는 빼요.'); return; }
    if (id === 'pickMilk') {
      SIM.dlg({ who: '🥛 냉장 매대', face: '🥛', text: '오늘은 <b>12월 30일</b>. 소비기한이 지나지 않은 우유 중 <b>가장 싼 것</b>을 고르세요.', buttons: [
        { t: '우유 B · 2,490원 (소비기한 12.31)', pri: true, fn: () => { s.milk = 2490; Snd.pop(); this.upd(); SIM.flash('우유 B를 골랐어요. 기한이 남았고 가장 싸요!', 'good'); } },
        { t: '우유 A · 2,300원 (소비기한 12.28)', fn: () => { Snd.err(); SIM.flash('우유 A는 소비기한(12.28)이 지났어요! 먹을 수 없어요.', 'warn'); } },
        { t: '우유 C · 2,790원 (소비기한 1.04)', fn: () => { Snd.err(); SIM.flash('우유 C는 기한은 남았지만 2,790원으로 더 비싸요. B(2,490원)를 골라요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'pickEgg') {
      SIM.dlg({ who: '🥚 냉장 매대', face: '🥚', text: '계란 30구 <b>4,980원</b>이에요. 카레에 계란을 넣으면 맛있어요. 담을까요?', buttons: [
        { t: '계란 30구(4,980원) 담기', pri: true, fn: () => { s.egg = 4980; Snd.pop(); this.upd(); SIM.flash('계란을 담았어요. 합계 12,640원! 예산이 2,360원 남았어요.', 'good'); } },
      ] });
      return;
    }
    if (id === 'friend') {
      SIM.focus('fridge');
      TALK.start({
        who: '모둠 친구 지우', img: 'img/p-girl.jpg', role: '삼겹살을 넣자고 해요',
        steps: [
          { say: '얘들아, 카레에 <b>삼겹살 6,900원</b>도 넣자! 맛있겠다!',
            choices: [
              { t: '지금 12,640원 썼어. 삼겹살 넣으면 15,000원을 넘어. 대신 두부 1,290원으로 하자!', after: '아, 예산 15,000원이지? 그럼 두부면 카레에 잘 어울리고 예산도 맞네!' },
              { t: '좋아, 삼겹살 넣자!', bad: true, fb: '12,640 + 6,900 = 19,540원! 예산 15,000원을 4,540원 넘어요.' },
              { t: '그럼 카레가루를 빼자.', bad: true, fb: '카레가루는 꼭 필요한 재료예요. 덜 필요한 것을 줄이거나 더 싼 대체품으로 바꿔요.' },
            ] },
          { say: '두부 1,290원이면 12,640 + 1,290 = 13,930원! 예산 안에 딱 맞아.',
            choices: [
              { t: '응, 두부 담고 셀프 계산대로 가자.', after: '좋아, 계산하러 가자!' },
            ] },
        ],
        closing: '두부 1,290원으로 바꿔 예산 15,000원 안에 맞췄어요!',
        onDone: () => { s.friendTalked = true; s.tofu = 1290; s.manner += 6; s.thrift += 5; Snd.ok(); this.upd(); SIM.flash('친구와 상의해 두부로 바꿨어요. 합계 13,930원!', 'good'); SIM.cut('tofu', 2400); },
      });
      return;
    }
    if (id === 'goCounter') { SIM.scene('counter'); this.upd(); SIM.flash('셀프 계산대예요. 바코드를 하나씩 스캔해요.', 'good'); return; }
    if (id === 'pay') {
      if (!s.friendTalked) { SIM.flash('냉장 매대에서 친구와 아직 상의하지 않았어요!', 'warn'); Snd.err(); return; }
      PAY.open({
        title: '마트 셀프 계산대', pay: 'card',
        items: [
          { icon: '🥔', name: '감자 1kg', price: 1900 }, { icon: '🧅', name: '양파 3개', price: 1290 },
          { icon: '🍛', name: '카레가루', price: 1980 }, { icon: '🥛', name: '우유 B', price: 2490 },
          { icon: '🥚', name: '계란 30구', price: 4980 }, { icon: '⬜', name: '두부', price: 1290 },
        ],
        receipt: { store: '우리동네 마트' },
        onDone: () => { s.paid = true; s.thrift += 8; this.upd(); SIM.scene('exit'); this.finish(); },
      });
      return;
    }
  },

  finish() {
    const s = SIM.s;
    if (s.ending) return;
    s.ending = true;
    SIM.updHud(); SIM.updHot();
    const stars = s.mistakes > 0 ? 2 : 3;
    const title = stars === 3 ? '전단지·단위가격 달인' : '예산을 지킨 모둠 장보기';
    s.thrift = Math.max(30, Math.min(100, s.thrift + 4));
    setTimeout(() => {
      SIM.result({
        stars, title, heading: '모둠 요리 장보기 성공!',
        badges: ['📄 전단지 비교', '⚖️ 100g당 가격', '🗓️ 소비기한 확인', '💰 15,000원 예산'],
        sum: ['감자 1,900원 + 양파 1,290원 + 카레가루 1,980원 + 우유 2,490원 + 계란 4,980원 + 두부 1,290원 = 13,930원', '소비기한이 지난 우유를 빼고 우유 B(2,490원)를 골랐어요', '삼겹살 대신 두부로 바꿔 예산 15,000원 안에서 셀프 계산대 결제를 마쳤어요'],
      });
    }, 700);
  },

  onStart() {
    const s = SIM.s;
    SIM.dlg({ who: '📄 마트 전단지', face: '📄', text: '모둠 카레 요리 재료를 <b>15,000원</b> 안에서 사야 해요. 먼저 오늘의 <b>전단지</b>를 확인해요.', buttons: [
      { t: '📄 전단지 보기', pri: true, fn: () => { s.flyerRead = true; this.upd(); SIM.showItem({ icon: '📄', name: '마트 전단지' }, '오늘만 감자 1kg 1,900원!'); } },
    ] });
  },
};
