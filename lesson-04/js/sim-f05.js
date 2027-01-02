/* ============================================================
   실전 5 (F05) · 비 오는 날 편의점 생필품 알뜰 구매 (12,000원)
   입구(배달앱 vs 직접 픽업) → 문 열고 들어가기 → 생활용품(우산·티슈) → 냉장고(죽·이온음료·생수)
   → 계산대(모바일 쿠폰·봉투) → 출구
   ============================================================ */
'use strict';
window.L04_SIM_CTRL = window.L04_SIM_CTRL || {};

L04_SIM_CTRL.F05 = {
  id: 'F05', badge: '⭐ 실전 적용 5', isGeneralization: true, short: '역 앞 야간 생필품', title: '비 오는 밤, 역 앞 편의점 생필품 구매',
  loc: '역 앞 행복편의점', time: '오후 8:40', world: 'img/w-f05.jpg', budget: 12000,
  intro: {
    situation: '몸이 좀 안 좋고 비도 내리는 밤 8시 40분이에요. 역 앞 편의점에서 죽·이온음료·생수·미용티슈와 우산을 12,000원 안에서 사야 해요. 배달앱으로 주문할지, 직접 들어가서 살지 먼저 비교해요. 모바일 쿠폰이 이미 사용됨으로 떠 있어요.',
    missions: ['배달앱(최소주문·배달비)과 직접 픽업 비교하기', '비 오는 날 우산·티슈를 알뜰하게 고르기', '죽·이온음료·생수를 예산 안에서 고르기', '모바일 쿠폰 적용·봉투 없이 결제하고 영수증 확인하기'],
  },
  scenes: {
    base: { label: '비 오는 편의점 입구' },
    shelf: { img: 'img/sc-f05-shelf.jpg', label: '생활용품 · 우산 코너' },
    fridge: { img: 'img/sc-f05-fridge.jpg', label: '죽·음료 냉장고' },
    counter: { img: 'img/sc-f05-counter.jpg', label: '계산대' },
    exit: { img: 'img/sc-f05-exit.jpg', label: '비 오는 편의점 밖' },
    umbrella: { img: 'img/sc-f05-umbrella.jpg', label: '비닐우산 고르기' },
    basket: { img: 'img/sc-f05-basket.jpg', label: '예산 맞춰 장바구니 채우기' },
  },

  init(s) {
    s.clock = '8:40';
    s.bag = [{ icon: '📱', name: '배달앱 화면', sub: '최소주문 15,000원 · 배달비 3,000원' }];
    s.pickupDecided = false; s.appRead = false; s.doorOpen = false;
    s.tagSeen = false; s.umbrella = 0; s.tissue = 0;
    s.porridge = 0; s.ion = 0; s.water = 0;
    s.paid = false; s.couponUsed = false; s.bagFree = false;
    s.thrift = 70; s.manner = 70; s.mistakes = 0; s.ending = false;
  },

  hud(s) {
    const spent = s.umbrella + s.tissue + s.porridge + s.ion + s.water;
    return {
      time: s.clock, thrift: s.thrift, manner: s.manner, bag: s.bag,
      budget: { limit: 12000, spent },
      tint: s.ending ? 'happy' : ((spent > 12000) ? 'warn' : 'ok'),
      goals: [
        { t: '배달앱 vs 직접 픽업 비교하기', done: s.pickupDecided },
        { t: '문 열고 편의점 들어가기', done: s.doorOpen },
        { t: '우산·미용티슈 알뜰하게 고르기', done: !!s.umbrella && !!s.tissue },
        { t: '야채죽 2개 고르기', done: !!s.porridge },
        { t: '이온음료 1+1 · 생수 고르기', done: !!s.ion && !!s.water },
        { t: '모바일 쿠폰 적용하기', done: s.couponUsed },
        { t: '봉투 없이 챙기고 영수증 확인', done: s.paid },
      ],
    };
  },

  hots(s) {
    const sc = SIM.s.scene || 'base';
    if (sc === 'base') return [
      { id: 'app', x: 42, y: 68, label: '📱 배달앱 화면 보기', done: s.appRead },
      { id: 'door', x: 48, y: 46, label: '🚪 문 열고 들어가기', done: s.doorOpen, urgent: s.pickupDecided && !s.doorOpen },
    ];
    if (sc === 'shelf') {
      const hs = [{ id: 'tag', x: 62, y: 42, label: '생활용품 가격표 보기', done: s.tagSeen }];
      if (s.tagSeen && !s.umbrella) hs.push({ id: 'pickUmbrella', x: 46, y: 52, label: '우산 고르기', urgent: true });
      if (s.umbrella && !s.tissue) hs.push({ id: 'pickTissue', x: 72, y: 60, label: '티슈 고르기', urgent: true });
      if (s.umbrella && s.tissue) hs.push({ id: 'goFridge', x: 22, y: 58, label: '냉장고로 이동', urgent: true });
      return hs;
    }
    if (sc === 'fridge') {
      const hs = [];
      if (!s.porridge) hs.push({ id: 'pickPorridge', x: 42, y: 48, label: '죽 고르기', urgent: true });
      if (s.porridge && !s.ion) hs.push({ id: 'pickIon', x: 64, y: 48, label: '이온음료 고르기', urgent: true });
      if (s.ion && !s.water) hs.push({ id: 'pickWater', x: 78, y: 60, label: '생수 담기', urgent: true });
      if (s.water) hs.push({ id: 'goCounter', x: 24, y: 66, label: '계산대로 이동', urgent: true });
      return hs;
    }
    if (sc === 'counter') return [{ id: 'pay', x: 48, y: 55, label: '계산대에서 계산하기', done: s.paid, urgent: !s.paid }];
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'app') { s.appRead = true; Snd.ok(); this.upd(); SIM.showItem({ icon: '📱', name: '배달앱 화면' }, '배달은 최소주문 15,000원 + 배달비 3,000원! 직접 사면 배달비 0원'); return; }
    if (id === 'door') {
      if (!s.pickupDecided) {
        SIM.dlg({ who: '📱 배달앱', face: '📱', text: '비 오는 날이에요. <b>배달로 주문</b>하면 최소주문 15,000원 + 배달비 3,000원, 40~50분 걸려요. <b>직접 들어가서 사면</b> 배달비 0원이에요. 예산 12,000원, 어떻게 할까요?', buttons: [
          { t: '직접 들어가서 산다 (배달비 0원 · 바로 구매)', pri: true, fn: () => { s.pickupDecided = true; s.thrift += 5; s.doorOpen = true; Snd.pop(); SIM.scene('shelf'); this.upd(); SIM.flash('배달비 3,000원을 아꼈어요! 직접 들어가서 사요.', 'good'); } },
          { t: '배달로 주문한다', fn: () => { s.mistakes += 1; Snd.err(); SIM.flash('배달은 최소주문 15,000원 + 배달비 3,000원! 예산 12,000원을 넘고 40분 넘게 걸려요. 직접 들어가요.', 'warn'); } },
        ] });
        return;
      }
      s.doorOpen = true; Snd.pop(); SIM.scene('shelf'); this.upd();
      SIM.flash('문을 열고 들어왔어요. 우산과 생활용품 코너로 가요!', 'good');
      return;
    }
    if (id === 'tag') { s.tagSeen = true; Snd.ok(); this.upd(); SIM.zoom('생활용품 가격표', '오늘 하루만 비가 와요. 비닐우산 4,000원이면 충분해요!'); return; }
    if (id === 'pickUmbrella') {
      SIM.dlg({ who: '☂️ 우산 코너', face: '☂️', text: '비는 <b>오늘 하루</b>만 온대요. 우산 3종 중 무엇을 고를까요?', buttons: [
        { t: '비닐우산 · 4,000원', pri: true, fn: () => { s.umbrella = 4000; Snd.pop(); this.upd(); SIM.flash('비닐우산 4,000원! 오늘 하루 비를 막기엔 충분해요.', 'good'); SIM.cut('umbrella', 2200); } },
        { t: '자동 장우산 · 7,000원', fn: () => { Snd.err(); SIM.flash('3,000원 더 비싸요. 오늘 하루만 쓰니 비닐우산 4,000원이면 충분해요.', 'warn'); } },
        { t: '튼튼한 장우산 · 9,000원', fn: () => { Snd.err(); SIM.flash('9,000원이면 예산 대부분을 써요! 비닐우산 4,000원이 좋아요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'pickTissue') {
      SIM.dlg({ who: '🧻 생활용품 코너', face: '🧻', text: '티슈가 필요해요. 미용티슈 <b>1,000원</b>, 화장지 <b>3,000원</b>. 무엇을 담을까요?', buttons: [
        { t: '미용티슈 · 1,000원', pri: true, fn: () => { s.tissue = 1000; Snd.pop(); this.upd(); SIM.flash('미용티슈 1,000원을 담았어요. 지금 필요한 만큼만 사요!', 'good'); } },
        { t: '화장지 · 3,000원', fn: () => { Snd.err(); SIM.flash('2,000원 더 비싸요. 오늘은 미용티슈 1,000원이면 충분해요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'goFridge') { SIM.scene('fridge'); this.upd(); SIM.flash('냉장고예요. 죽과 이온음료, 생수를 예산 안에서 골라요.', 'good'); return; }
    if (id === 'pickPorridge') {
      SIM.dlg({ who: '🍚 죽 코너', face: '🍚', text: '죽이 <b>2개</b> 필요해요. 야채죽 2개 <b>4,000원</b> vs 전복죽 2개 <b>7,000원</b>. 예산 12,000원을 생각해 골라요.', buttons: [
        { t: '야채죽 2개 · 4,000원', pri: true, fn: () => { s.porridge = 4000; Snd.pop(); this.upd(); SIM.flash('야채죽 2개 4,000원! 예산에 여유가 생겨요.', 'good'); } },
        { t: '전복죽 2개 · 7,000원', fn: () => { Snd.err(); SIM.flash('전복죽 2개면 7,000원! 우산·티슈까지 사면 예산 12,000원을 넘어요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'pickIon') {
      SIM.dlg({ who: '🥤 음료 냉장고', face: '🥤', text: '이온음료가 <b>2개</b> 필요해요. 1+1 <b>2,000원</b>(2개) vs 단품 1,500원 × 2개.', buttons: [
        { t: '이온음료 1+1 · 2,000원 (2개)', pri: true, fn: () => { s.ion = 2000; Snd.pop(); this.upd(); SIM.flash('1+1이 1개당 1,000원! 단품 2개(3,000원)보다 1,000원 싸요.', 'good'); } },
        { t: '단품 2개 · 3,000원', fn: () => { Snd.err(); SIM.flash('1+1 2,000원이 1,000원 더 싸요!', 'warn'); } },
      ] });
      return;
    }
    if (id === 'pickWater') {
      SIM.dlg({ who: '💧 음료 냉장고', face: '💧', text: '생수 <b>1L 900원</b>을 담을까요? 이온음료와 함께 마시기 좋아요.', buttons: [
        { t: '생수 1L · 900원 담기', pri: true, fn: () => { s.water = 900; Snd.pop(); this.upd(); SIM.flash('생수를 담았어요. 합계 11,900원! 쿠폰을 쓰면 10,900원이에요.', 'good'); SIM.cut('basket', 2200); } },
      ] });
      return;
    }
    if (id === 'goCounter') { SIM.scene('counter'); this.upd(); SIM.flash('계산대예요. 모바일 쿠폰을 꼭 보여 주고, 봉투는 안 받아요.', 'good'); return; }
    if (id === 'pay') {
      if (!s.water) { SIM.flash('아직 담지 않은 물건이 있어요!', 'warn'); Snd.err(); return; }
      PAY.open({
        title: '편의점 계산대', pay: 'card', bag: true,
        coupon: { label: '10,000원 이상 구매 시 1,000원 할인', min: 10000, off: 1000 },
        items: [
          { icon: '☂️', name: '비닐우산', price: 4000 }, { icon: '🧻', name: '미용티슈', price: 1000 },
          { icon: '🍚', name: '야채죽', price: 2000, qty: 2 }, { icon: '🥤', name: '이온음료 1+1', price: 2000 },
          { icon: '💧', name: '생수 1L', price: 900 },
        ],
        receipt: { store: '행복편의점' },
        onDone: (r) => { s.paid = true; s.couponUsed = !!(r && r.coupon); s.bagFree = true; s.thrift += 8; this.upd(); SIM.scene('exit'); this.finish(); },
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
    const title = stars === 3 ? '비 오는 날 알뜰 장보기 달인' : '예산을 지킨 생필품 장보기';
    s.thrift = Math.max(30, Math.min(100, s.thrift + 4));
    setTimeout(() => {
      SIM.result({
        stars, title, heading: '비 오는 날 생필품 장보기 성공!',
        badges: ['🛵 배달비 0원 직접 픽업', '🧾 모바일 쿠폰 1,000원', '🛍️ 봉투값 0원'],
        sum: ['비닐우산 4,000원 + 미용티슈 1,000원 + 야채죽 2개 4,000원 + 이온음료 1+1 2,000원 + 생수 900원 = 11,900원', '모바일 쿠폰 1,000원 할인으로 10,900원! (예산 12,000원 안)', '배달비 3,000원과 봉투값 100원을 아끼고, 할인된 영수증을 확인했어요'],
      });
    }, 700);
  },

  onStart() {
    const s = SIM.s;
    SIM.dlg({ who: '📱 배달앱 화면', face: '📱', text: '몸이 안 좋고 비가 오는 밤이에요. 죽·이온음료·생수·미용티슈·우산을 <b>12,000원</b> 안에서 사야 해요. <b>배달</b>과 <b>직접 구매</b>를 비교해요. 모바일 쿠폰은 ‘이미 사용됨’으로 떠요.', buttons: [
      { t: '📱 배달앱 화면 보기', pri: true, fn: () => { s.appRead = true; this.upd(); SIM.showItem({ icon: '📱', name: '배달앱 화면' }, '배달은 최소주문 15,000원 + 배달비 3,000원!'); } },
    ] });
  },
};
