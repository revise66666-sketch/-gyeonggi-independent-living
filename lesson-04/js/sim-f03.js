/* ============================================================
   실전 3 (F03) · 학교 준비물·학용품 알뜰 구매 (10,000원 · 문구점)
   입구 → 문 열고 들어가기 → 문구 진열대(중복 방지) → 세트 코너(단품 vs 세트) → 계산대(현금·거스름돈) → 출구
   ============================================================ */
'use strict';
window.L04_SIM_CTRL = window.L04_SIM_CTRL || {};

L04_SIM_CTRL.F03 = {
  id: 'F03', badge: '실전 3', short: '학용품 알뜰 구매', title: '학교 준비물·학용품 알뜰 구매',
  loc: '알뜰문구', time: '오후 2:05', world: 'img/w-f03.jpg', budget: 10000,
  intro: {
    situation: '내일까지 학교 준비물을 사 와야 해요. 예산은 10,000원이에요. 그런데 집에 이미 있는 학용품도 있어요. 알뜰문구 입구에 도착했어요.',
    missions: ['집에 있는 물건 체크리스트로 중복 사지 않기', '색연필 12색과 필통을 알맞게 고르기', '세트 6,900원과 낱개 4,300원을 비교하기', '현금으로 계산하고 거스름돈 5,700원 확인하기'],
  },
  scenes: {
    base: { label: '알뜰문구 입구' },
    shelf: { img: 'img/sc-f03-shelf.jpg', label: '문구 진열대' },
    set: { img: 'img/sc-f03-set.jpg', label: '세트·선물 코너' },
    counter: { img: 'img/sc-f03-counter.jpg', label: '계산대' },
    exit: { img: 'img/sc-f03-exit.jpg', label: '문구점 밖' },
    compare: { img: 'img/sc-f03-compare.jpg', label: '세트와 낱개 가격 비교' },
    pick: { img: 'img/sc-f03-pick.jpg', label: '색연필 12색·필통 담기' },
  },

  init(s) {
    s.clock = '2:05';
    s.bag = [{ icon: '📋', name: '집 물건 체크리스트', sub: '지우개·공책·파일·포스트잇 있음 / 색연필·필통 없음' }];
    s.checked = false; s.doorOpen = false;
    s.tagSeen = false; s.pencil = 0; s.pencilCase = 0; s.dupTried = false;
    s.setSeen = false; s.setDecided = false; s.setPicked = false;
    s.paid = false;
    s.thrift = 70; s.manner = 70; s.mistakes = 0; s.ending = false;
  },

  hud(s) {
    const spent = s.pencil + s.pencilCase + (s.setPicked ? 6900 : 0) + (s.dupTried ? 800 : 0);
    return {
      time: s.clock, thrift: s.thrift, manner: s.manner, bag: s.bag,
      budget: { limit: 10000, spent },
      tint: s.ending ? 'happy' : 'ok',
      goals: [
        { t: '집 물건 체크리스트 확인하기', done: s.checked },
        { t: '문 열고 문구점 들어가기', done: s.doorOpen },
        { t: '색연필 12색 고르기', done: !!s.pencil },
        { t: '필통만 고르기 (지우개는 집에 있음)', done: !!s.pencilCase },
        { t: '세트 vs 낱개 비교해 결정하기', done: s.setDecided },
        { t: '현금 결제하고 거스름돈 5,700원 확인', done: s.paid },
      ],
    };
  },

  hots(s) {
    const sc = SIM.s.scene || 'base';
    if (sc === 'base') return [
      { id: 'list', x: 42, y: 68, label: '📋 집 물건 체크리스트 보기', done: s.checked },
      { id: 'door', x: 40, y: 48, label: '🚪 문 열고 들어가기', done: s.doorOpen, urgent: s.checked && !s.doorOpen },
    ];
    if (sc === 'shelf') {
      const hs = [{ id: 'tag', x: 62, y: 40, label: '색연필·필통 가격표 보기', done: s.tagSeen }];
      if (s.tagSeen && !s.pencil) hs.push({ id: 'pickPencil', x: 45, y: 52, label: '색연필 고르기', urgent: true });
      if (s.pencil && !s.pencilCase) hs.push({ id: 'pickCase', x: 68, y: 60, label: '필통 고르기', urgent: true });
      if (s.pencil && s.pencilCase) hs.push({ id: 'goSet', x: 30, y: 70, label: '세트 코너 가 보기', urgent: true });
      return hs;
    }
    if (sc === 'set') {
      const hs = [{ id: 'setDoc', x: 60, y: 40, label: '세트 구성표 보기', done: s.setSeen }];
      if (s.setSeen && !s.setDecided) hs.push({ id: 'compare', x: 48, y: 55, label: '세트 vs 낱개 비교하기', urgent: true });
      if (s.setDecided) hs.push({ id: 'goCounter', x: 26, y: 68, label: '계산대로 이동', urgent: true });
      return hs;
    }
    if (sc === 'counter') return [{ id: 'pay', x: 52, y: 55, label: '계산대에서 계산하기', done: s.paid, urgent: !s.paid }];
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'list') { s.checked = true; Snd.ok(); this.upd(); SIM.showItem({ icon: '📋', name: '집 물건 체크리스트' }, '집에 있는 것은 다시 사지 않아요! 필요한 것은 색연필과 필통뿐'); return; }
    if (id === 'door') {
      if (!s.checked) { SIM.dlg({ who: '📋 체크리스트', face: '📋', text: '들어가기 전에 집에 <b>있는 물건</b>부터 확인해요. 무엇을 다시 살 필요가 없나요?', buttons: [
        { t: '체크리스트 보기', pri: true, fn: () => { s.checked = true; this.upd(); SIM.showItem({ icon: '📋', name: '집 물건 체크리스트' }); } },
        { t: '그냥 들어가기', fn: () => { s.doorOpen = true; s.thrift -= 4; SIM.scene('shelf'); this.upd(); } },
      ] }); return; }
      s.doorOpen = true; Snd.pop(); SIM.scene('shelf'); this.upd();
      SIM.flash('알뜰문구 안으로 들어왔어요. 문구 진열대를 찾아요!', 'good');
      return;
    }
    if (id === 'tag') { s.tagSeen = true; Snd.ok(); this.upd(); SIM.zoom('색연필 가격표', '색연필은 12색이면 충분해요. 지우개는 집에 있어요!'); return; }
    if (id === 'pickPencil') {
      SIM.dlg({ who: '✏️ 문구 진열대', face: '✏️', text: '학교 준비물은 <b>색연필 12색</b>이에요. 무엇을 고를까요?', buttons: [
        { t: '색연필 12색 · 2,500원', pri: true, fn: () => { s.pencil = 2500; Snd.pop(); this.upd(); SIM.flash('색연필 12색을 골랐어요. 24색은 필요 없어요!', 'good'); } },
        { t: '색연필 24색 · 3,500원', fn: () => { Snd.err(); SIM.flash('준비물은 12색이에요. 24색은 1,000원 더 비싸요!', 'warn'); } },
        { t: '색연필은 안 산다', fn: () => { Snd.err(); SIM.flash('체크리스트에 색연필은 없어요! 꼭 사야 해요.', 'warn'); } },
      ] });
      return;
    }
    if (id === 'pickCase') {
      SIM.dlg({ who: '🎒 문구 진열대', face: '🎒', text: '필통 <b>1,800원</b>과 사각지우개 <b>800원</b>이 보여요. 체크리스트를 떠올려 봐요.', buttons: [
        { t: '필통만 1,800원 담기', pri: true, fn: () => { s.pencilCase = 1800; Snd.pop(); this.upd(); SIM.flash('필통만 담았어요. 낱개 합계 4,300원!', 'good'); SIM.cut('pick', 2200); } },
        { t: '사각지우개도 함께 담기', fn: () => { s.dupTried = true; s.mistakes += 1; Snd.err(); this.upd(); SIM.flash('지우개는 집에 있어요! 중복으로 사면 돈 낭비예요.', 'warn'); setTimeout(() => { if (SIM.s) { SIM.s.dupTried = false; this.upd(); } }, 1200); } },
      ] });
      return;
    }
    if (id === 'goSet') { SIM.scene('set'); this.upd(); SIM.flash('세트 코너예요. 세트가 정말 더 쌀까요?', 'good'); return; }
    if (id === 'setDoc') { s.setSeen = true; Snd.ok(); this.upd(); SIM.zoom('세트 구성표', '세트 6,900원에는 공책·지우개도 들어 있어요. 둘 다 집에 있는데요?'); return; }
    if (id === 'compare') {
      SIM.dlg({ who: '🎁 세트 코너', face: '🎁', text: '문구 세트 <b>6,900원</b>(필통+색연필+공책+지우개)과 낱개 <b>4,300원</b>(필통+색연필). 어느 쪽을 살까요?', buttons: [
        { t: '낱개로 산다 · 4,300원 (공책·지우개는 집에 있음)', pri: true, fn: () => { s.setDecided = true; s.thrift += 6; Snd.ok(); this.upd(); SIM.flash('낱개가 2,600원 더 싸고, 집에 있는 것도 안 사요!', 'good'); SIM.cut('compare', 2200); } },
        { t: '세트로 산다 · 6,900원', fn: () => { Snd.err(); SIM.flash('세트에는 집에 있는 공책·지우개가 들어 있어 2,600원 더 비싸요!', 'warn'); } },
      ] });
      return;
    }
    if (id === 'goCounter') { SIM.scene('counter'); this.upd(); SIM.flash('계산대예요. 현금 10,000원으로 계산해요.', 'good'); return; }
    if (id === 'pay') {
      if (!s.setDecided) { SIM.flash('세트 코너에서 비교를 먼저 해요!', 'warn'); Snd.err(); return; }
      PAY.open({
        title: '알뜰문구 계산대', pay: 'cash', cashGiven: 10000,
        items: [{ icon: '✏️', name: '색연필 12색', price: 2500 }, { icon: '🎒', name: '필통', price: 1800 }],
        receipt: { store: '알뜰문구' },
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
    const title = stars === 3 ? '알뜰 준비물 달인' : '중복을 줄인 준비물 장보기';
    s.thrift = Math.max(30, Math.min(100, s.thrift + 4));
    setTimeout(() => {
      SIM.result({
        stars, title, heading: '학용품 장보기 성공!',
        badges: ['📋 집에 있는 것 체크', '⚖️ 세트 vs 낱개', '💵 거스름돈 5,700원'],
        sum: ['색연필 12색 2,500원 + 필통 1,800원 = 4,300원 (세트 6,900원보다 2,600원 절약)', '체크리스트로 집에 있는 지우개·공책을 다시 사지 않았어요', '현금 10,000원을 내고 거스름돈 5,700원을 확인했어요'],
      });
    }, 700);
  },

  onStart() {
    const s = SIM.s;
    SIM.dlg({ who: '📋 집 물건 체크리스트', face: '📋', text: '학교 준비물을 <b>10,000원</b>으로 사야 해요. 먼저 <b>집에 있는 물건</b>부터 확인해 중복으로 사지 않아요.', buttons: [
      { t: '📋 체크리스트 보기', pri: true, fn: () => { s.checked = true; this.upd(); SIM.showItem({ icon: '📋', name: '집 물건 체크리스트' }, '집에 있는 것은 다시 사지 않아요!'); } },
    ] });
  },
};
