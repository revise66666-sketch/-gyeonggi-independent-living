/* ============================================================
   실전 1 (F01) · [처방] 5차시 처방전 들고 약국 가기
   컷: a 약국 앞 → b 약국 안(처방전 접수 안내문) → c 가방(처방전 찾기)
       → d 카운터(처방전 건네기·유효기간 3일·신분증 예외·돌발: 복약지도 놓침·약봉투 확인)
       → e 계산(카드 결제) → f 약 받기 → g 마무리
   ============================================================ */
'use strict';

const F01 = {
  id: 'F01', badge: '실전 1', short: '처방전 들고 약국 가기',
  title: '처방전 들고 약국 가기',
  loc: '우리 동네 연습약국 · 입구', time: '오후 4:10',
  world: 'img/outside.jpg',
  cuts: { a: 'img/outside.jpg', b: 'img/entrance.jpg', c: 'img/bag-search.jpg', d: 'img/counter.jpg', e: 'img/payment.jpg', f: 'img/counter.jpg', g: 'img/entrance.jpg' },
  cutBoard: 'd', cutWin: 'g',
  cutNames: {
    a: '① 입장 · 약국 앞', b: '② 약국 안 · 처방전 접수 안내', c: '③ 가방 · 처방전 찾기',
    d: '④ 카운터 · 처방전 건네기', e: '⑤ 계산 · 카드 결제', f: '⑥ 카운터 · 약 받기', g: '⑦ 마무리 · 약 챙겨 나오기',
  },
  entryText: '5차시에서 병원에 가서 받은 처방전을 챙겨 약국에 왔어요. 자동문 앞에서 안을 들여다보니 “처방전 접수” 창구가 보여요.',
  exploreText: '약국 안에 들어왔어요. 벽에 붙은 ‘처방전 접수 안내문’을 눌러 실물로 크게 확인해요.',
  boardText: '약봉투에서 이름·횟수·한 번에·기간·복용 시간을 모두 눌러 확인해요.',
  intro: {
    situation: '5차시에서 병원 진료를 마치고 받은 처방전을 들고 약국에 왔어요. 처방전을 약사님께 건네고, 약을 받아 계산한 뒤 약봉투·복약지도서·영수증까지 챙겨 나와야 해요. 그런데 조제를 기다리는 사이 약사님이 해 주시던 복약 설명을 다 못 들었어요!',
    missions: [
      '약국 안 ‘처방전 접수 안내문’을 눌러 유효기간·신분증 예외 확인하기',
      '가방에서 ‘민준’이라고 적힌 처방전 찾기',
      '처방전을 약사님 앞 접수대에 건네기',
      '처방전 유효기간 3일 · 신분증 없이 처방전만으로 조제 OK 확인',
      '⚡ 돌발! 복약지도를 놓쳤을 때 다시 설명 부탁하기',
      '약봉투에서 이름·횟수·한 번에·기간·시간 확인하기',
      '카드 결제 뒤 영수증·복약지도서까지 챙겨 나오기',
    ],
  },
  items: {
    'rx-notice': { icon: '📋', name: '처방전 접수 안내문' },
    'rx': { icon: '🧾', name: '처방전 (민준)' },
    'env-minjun': { icon: '💌', name: '약봉투 · 민준 님' },
    'guide': { icon: '📄', name: '복약지도서' },
    'receipt': { icon: '🟨', name: '약국 영수증' },
  },
  actors: [{ id: 'pharm', name: '약사님', pic: 'pharm' }, { id: 'me', name: '민준', pic: 'boy' }],
  ambient: { pharm: '약사님: “처방전 접수는 이쪽 창구예요. 편하게 물어보세요.”', me: '민준: (가방을 살펴봐요)' },

  /* 가방(컷 c) 속 물건 핫스팟 */
  bagSpots: [
    { id: 'rx', x: 29, y: 49, label: '처방전', icon: '🧾' },
    { id: 'namecard', x: 55, y: 30, label: '이름 카드', icon: '🪪' },
    { id: 'receipt0', x: 75, y: 31, label: '영수증', icon: '🧾' },
    { id: 'wallet', x: 55, y: 66, label: '지갑', icon: '👛' },
    { id: 'tissue', x: 77, y: 68, label: '휴지', icon: '🧻' },
  ],

  turns: {
    t1: {
      whoId: 'me', who: '민준', expr: '🎒',
      text: '가방을 열었어요. 약사님께 드릴 것을 찾아요. <b>처방전</b>은 어디에 있을까요?',
      tip: '무대 위 가방 속 물건을 눌러 봐도 돼요. 잘못된 것은 알려 줄게요.',
      opts: [
        G('‘민준’이라고 적힌 처방전을 꺼낸다', '처방전을 찾았어요! 5차시에서 받은 내 처방전이에요.', 't2', '🧾'),
        B('영수증을 꺼낸다',
          { whoId: 'me', who: '민준', expr: '😅', text: '이건 지난번 영수증이에요. 약사님께 드릴 건 처방전이에요.' },
          ['처방전을 다시 찾는다', '좋아요, 이게 처방전이에요.', '지갑을 꺼낸다', '지갑은 계산할 때 필요해요. 지금은 처방전이에요.', '이름 카드를 꺼낸다', '처방전 약 조제는 신분증 필요 없이 처방전만으로 돼요. 처방전을 찾아요.']),
        B('이름 카드를 꺼낸다',
          { whoId: 'me', who: '민준', expr: '😅', text: '이름 카드는 내 이름을 알려 줄 때 쓰는 거예요. 약사님께 드릴 건 처방전이에요.' },
          ['처방전을 다시 찾는다', '좋아요, 이게 처방전이에요.', '지갑을 꺼낸다', '지갑은 계산할 때 필요해요. 지금은 처방전이에요.', '휴지를 꺼낸다', '휴지는 관계없어요. 처방전을 찾아요.']),
        B('아무것도 안 꺼내고 그냥 간다',
          { whoId: 'me', who: '민준', expr: '😟', text: '처방전이 없으면 약사님이 조제해 드릴 수 없어요.' },
          ['처방전을 찾는다', '좋아요, 이게 처방전이에요.', '지갑만 챙긴다', '지갑은 계산할 때 필요해요. 처방전을 찾아요.', '다음에 다시 온다', '오늘 처방전이 있으니 지금 받아요.']),
      ],
    },
    t2: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“‘민준’ 님 처방전이네요. 처방전으로 약 받을 때는 <b>신분증 없이 처방전만</b>으로 돼요. 이 처방전은 12월 28일에 받은 건데요?”',
      tip: '처방전 유효기간은 3일이에요. 12월 28일 발급 → 오늘 쓸 수 있을까요?',
      opts: [
        G('“유효기간이 3일이니까 오늘까지 쓸 수 있는 거죠?”', '정확해요! 처방전은 교부일부터 3일이에요. 12월 28일에 받았으니 12월 31일까지 쓸 수 있답니다.', 't3'),
        B('“3일 지났지만 그냥 조제해 주세요.”',
          { whoId: 'pharm', expr: '😕', text: '유효기간이 지난 처방전은 바로 조제할 수 없어요. 유효기간을 다시 확인해 볼까요?' },
          ['“처방전 유효기간이 3일이라고 들었어요. 오늘 쓸 수 있나요?”', '네, 교부일부터 3일이에요. 12월 28일이면 31일까지라 오늘은 괜찮아요.', '“신분증 없으면 안 되나요?”', '처방전 약 조제는 신분증 없이 처방전만으로 돼요. 신분증은 병원 진료 때 필요해요.', '“그냥 빨리 주세요.”', '급한 마음은 알지만, 유효기간부터 확인해요.']),
        B('“신분증을 집에 두고 왔어요. 내일 다시 올게요.”',
          { whoId: 'pharm', expr: '🙂', text: '처방전 약 조제는 신분증 없이 처방전만 있으면 돼요. 내일까지 기다리지 않아도 돼요.' },
          ['“아, 처방전으로 받는 약은 신분증이 없어도 되는 거죠?”', '맞아요! 처방전만 있으면 돼요.', '그럼 내일 올게요.', '오늘 바로 받을 수 있는데 내일까지 기다릴 필요 없어요.', '신분증 사진으로 보여 드릴게요.', '처방전 조제는 신분증 확인 예외예요. 사진도 필요 없어요.']),
      ],
    },
    t3: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“그럼 조제를 시작할게요. 10분쯤 걸려요. 의자에 앉아서 이름을 부를 때까지 기다려 주세요.”',
      tip: '조제를 기다리는 동안 무엇을 할까요?',
      opts: [
        G('“네, 이름을 부를 때까지 의자에 앉아 기다릴게요.”', '좋아요. 준비되면 이름을 불러 드릴게요.', 't4'),
        B('“그냥 여기 서서 기다릴게요.”',
          { whoId: 'pharm', expr: '🙂', text: '서 계셔도 되지만, 의자가 더 편해요. 이름을 부를 때 놓치지 않게 잘 들려 주세요.' },
          ['“네, 의자에 앉아서 기다릴게요.”', '좋아요. 준비되면 이름을 불러 드릴게요.', '“그냥 서 있을게요.”', '기다리기 편한 곳에 앉아 있어요.', '“언제쯤 나와요?”', '10분쯤 걸려요. 앉아서 기다려요.']),
        B('“저는 먼저 가 볼게요. 금방 다시 올게요.”',
          { whoId: 'pharm', expr: '😕', text: '조제된 약은 그때 이름을 불러 드려야 해요. 잠깐만 기다려 주세요.' },
          ['“네, 잠깐 앉아서 기다릴게요.”', '좋아요. 준비되면 이름을 불러 드릴게요.', '“10분 뒤에 올게요.”', '그 사이에 약이 준비되니 여기서 기다려요.', '“그럼 서서 기다릴게요.”', '편한 자리에 앉아서 기다려요.']),
      ],
    },
    t4: {
      whoId: 'pharm', who: '약사님', expr: '😨',
      text: '“민준 님, 약 나왔어요. 이 약은 아침·저녁 식후 30분에 한 포씩… <b>(전화벨) 아, 잠깐만요!</b>” <br><small>약사님이 급한 전화를 받으러 가 버렸어요. 설명을 다 못 들었어요.</small>',
      tip: '⚡ 돌발! 복약 설명을 다 못 들었어요. 어떻게 할까요?',
      opts: [
        G('“약사님, 방금 설명을 다 못 들었어요. 다시 한 번 설명해 주세요.”', '아, 죄송해요! 천천히 다시 설명해 드릴게요. 아침·저녁 식후 30분에 1포씩, 하루 두 번, 3일분이에요.', 't5'),
        B('바쁘신 것 같으니까 그냥 가요.',
          { whoId: 'pharm', expr: '😟', text: '잠깐만요! 복용법을 모르고 가시면 약을 잘못 먹을 수 있어요.' },
          ['“죄송해요, 다시 한 번 설명해 주세요.”', '물론이죠! 아침·저녁 식후 30분에 1포씩, 하루 두 번, 3일분이에요.', '“집에서 찾아볼게요.”', '약봉투 말고도 설명이 더 있어요. 약사님께 들어요.', '“그냥 먹어 볼게요.”', '복용법을 모르고 먹으면 위험해요. 다시 물어봐요.']),
        B('집에 가서 인터넷으로 찾아볼게요.',
          { whoId: 'pharm', expr: '😟', text: '인터넷에는 다른 내용도 많아요. 내 약은 약사님께 확인하는 게 정확해요.' },
          ['“약사님, 다시 한 번 설명해 주세요.”', '물론이죠! 아침·저녁 식후 30분에 1포씩, 하루 두 번, 3일분이에요.', '“인터넷으로 찾을게요.”', '내 약 설명은 약사님께 들어요.', '“약봉투만 보고 갈게요.”', '약봉투와 함께 약사님 설명을 들어요.']),
      ],
    },
    t5: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“약봉투에도 다 적혀 있어요. 약봉투를 펴서 함께 확인해 볼까요?”',
      tip: '약봉투에서 무엇을 확인할까요?',
      opts: [
        G('“네, 약봉투를 함께 확인할게요.”', '좋아요! 약봉투에서 이름·하루 횟수·한 번에·전체 기간·복용 시간을 눌러 확인해요.', '@board'),
        B('“아니요, 됐어요. 그냥 가져갈게요.”',
          { whoId: 'pharm', expr: '😟', text: '약봉투를 모르고 가시면 나중에 헷갈려요. 함께 짚어 봐요.' },
          ['“네, 함께 확인할게요.”', '좋아요! 약봉투에서 이름·하루 횟수·한 번에·전체 기간·복용 시간을 눌러 확인해요.', '“빨리 가야 해요.”', '1분이면 돼요. 함께 확인해요.', '“집에서 볼게요.”', '지금 함께 보는 게 기억에 잘 남아요.']),
        B('“약이 다 똑같아 보여요.”',
          { whoId: 'pharm', expr: '🙂', text: '그래서 이름과 복용법을 확인하는 거예요. 함께 봐요.' },
          ['“네, 함께 확인할게요.”', '좋아요! 약봉투에서 이름·하루 횟수·한 번에·전체 기간·복용 시간을 눌러 확인해요.', '“그냥 하나만 먹을게요.”', '정해진 대로 먹어야 해요. 약봉투를 확인해요.', '“나중에 볼게요.”', '지금 함께 확인해요.']),
      ],
    },
    t6: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“약봉투 확인 잘했어요. 이제 계산할게요. 카드로 <b>3,000원</b>이에요.”',
      tip: '결제 전에 단말기 화면의 금액을 확인해요.',
      opts: [
        G('단말기 화면의 3,000원을 확인하고 카드를 꽂아 결제한다', '결제가 됐어요. 이제 약봉투와 복약지도서, 영수증, 카드를 챙겨 가세요.', 't7'),
        B('금액은 안 보고 카드부터 꽂는다',
          { whoId: 'pharm', expr: '😕', text: '잠깐! 결제 전에 단말기 금액이 3,000원이 맞는지 확인해요.' },
          ['금액을 확인하고 카드를 꽂는다', '네, 3,000원 맞아요. 결제가 됐어요.', '“얼마예요?”', '3,000원이에요. 단말기 화면에 나와 있어요.', '“카드가 없어요.”', '카드를 꺼내 단말기에 꽂아요.']),
        B('“현금이 없으니까 그냥 갈게요.”',
          { whoId: 'pharm', expr: '😟', text: '카드로 결제할 수 있어요. 카드를 단말기에 꽂아 주세요.' },
          ['카드로 3,000원을 확인하고 결제한다', '네, 결제가 됐어요.', '“다음에 낼게요.”', '약을 받기 전에 계산이 필요해요. 카드로 결제해요.', '“카드를 집에 두고 왔어요.”', '가방에 카드가 있어요. 꺼내서 결제해요.']),
      ],
    },
    t7: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“다 챙기셨나요? <b>약봉투, 복약지도서, 영수증, 카드</b>까지요.”',
      tip: '약국에서 가져갈 것을 모두 챙겼는지 확인해요.',
      opts: [
        G('“네, 약봉투·복약지도서·영수증·카드 모두 챙겼어요. 감사합니다!”', '조심히 드세요! 궁금한 게 있으면 언제든 다시 와 주세요.', '@end'),
        B('“네, 약만 챙기고 갈게요.”',
          { whoId: 'pharm', expr: '😟', text: '잠깐! 복약지도서와 영수증도 챙겨야 해요. 영수증은 약값을 냈다는 증거예요.' },
          ['“아, 복약지도서와 영수증도 챙길게요.”', '네, 이제 다 챙겼어요. 조심히 드세요!', '“영수증은 필요 없어요.”', '영수증은 나중에 필요할 수 있어요. 챙겨요.', '“복약지도서는 안 받을게요.”', '복약지도서에 주의할 것이 적혀 있어요. 챙겨요.']),
        B('“계산은 했으니까 나머지는 됐어요.”',
          { whoId: 'pharm', expr: '😕', text: '약봉투와 복약지도서를 꼭 챙겨 가세요.' },
          ['“네, 모두 챙길게요.”', '네, 이제 다 챙겼어요. 조심히 드세요!', '“귀찮아요.”', '집에 가서 헷갈리지 않게 꼭 챙겨요.', '“나중에 다시 받을게요.”', '지금 챙겨야 해요.']),
      ],
    },
  },

  entryOpt: '🚪 약국 안으로 들어가요 →',
  exploreOpt: '🎒 가방을 열어 처방전을 찾아요 →',

  boardAt(s) {
    if (!s.handoffDone) {
      return {
        type: 'handoff', title: '처방전 건네기 보드',
        q: '약사님 앞 접수대에 ‘민준’ 처방전을 건네요.',
        hint: '처방전을 접수대 칸으로 끌어다 놓거나, 처방전을 누른 뒤 칸을 눌러요.',
        bg: 'img/counter.jpg', card: { img: 'img/rx-prescription.png', label: '민준 처방전' },
        doneMsg: '처방전을 약사님께 건넸어요!',
      };
    }
    if (s.labelDone) return null;
    return {
      type: 'label', title: '약봉투 정보 찾기 보드',
      q: '약봉투에서 이름·하루 횟수·한 번에·전체 기간·복용 시간을 모두 눌러 확인해요.',
      hint: '반짝이는 곳을 눌러 약봉투를 읽어요.',
      img: 'img/env-minjun.png',
      spots: [
        { id: 'name', label: '이름', short: '이름', rect: [2.5, 10.5, 15, 8.5], msg: '이름: 민준 님 — 내 이름이 맞아요!' },
        { id: 'perday', label: '하루 횟수', short: '1일 2회', rect: [24.5, 4, 15.5, 12], msg: '하루에 2번(1일 2회) 먹어요!' },
        { id: 'amount', label: '한 번에', short: '한 번에 1포', rect: [40.5, 4, 16, 12], msg: '한 번에 1포를 먹어요!' },
        { id: 'days', label: '전체 기간', short: '3일분', rect: [57, 4, 16, 12], msg: '전체 기간은 3일분이에요!' },
        { id: 'time', label: '복용 시간', short: '아침·저녁 식후', rect: [24, 16.5, 50, 5], msg: '복용 시간: 아침·저녁 식후예요!' },
      ],
      go: '약봉투 확인 완료!', doneMsg: '약봉투의 다섯 가지 정보를 확인했어요!',
    };
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '약사님': '🙂', '민준': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.handoffDone = false; s.labelDone = false;
    s.rxFound = false; s.bst = null; s.phase = 'start';
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['rx-notice'].filter(id => !has(id)).length; },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [{ id: 'rx-notice', x: 60, y: 24, label: '처방전 접수 안내문', icon: '📋', done: has('rx-notice'), urgent: !has('rx-notice') }];
    if (s.cut === 'c' && s.turnId === 't1' && !s.rxFound) return this.bagSpots.map(h => ({ id: h.id, x: h.x, y: h.y, label: h.label, icon: h.icon, done: false, urgent: h.id === 'rx' }));
    return [];
  },
  onHot(id) {
    const s = SIM.s;
    if (s.cut !== 'c' || String(id).indexOf('rx-') === 0) return false; // 안내문·처방전은 기본 흐름
    const map = { namecard: '이름 카드예요. 처방전 약 조제는 신분증 없이 처방전만으로 돼요.', receipt0: '이건 지난번 영수증이에요. 약사님께 드릴 건 처방전이에요.', wallet: '지갑은 계산할 때 필요해요. 지금은 처방전이에요.', tissue: '휴지는 관계없어요. 처방전을 찾아요.' };
    if (map[id]) { Snd.err(); SIM.flash('❌ ' + map[id], 'bad'); return true; }
    if (id === 'rx') { s.rxFound = true; return false; }
    return false;
  },
  goals(s) {
    const past = id => ['t3', 't4', 't5', 't6', 't7'].indexOf(s.turnId) >= 0 || s.handoffDone || s.labelDone || s.phase === 'final' || s.phase === 'finished';
    return [
      { t: '① 약국 입장 · 처방전 접수 안내문 확인', done: s.turnMode !== 'entry' && this.cluesLeft(s) === 0 },
      { t: '② 가방에서 처방전 찾기', done: !!s.rxFound },
      { t: '③ 처방전 건네기', done: !!s.handoffDone },
      { t: '④ 유효기간 3일 · 신분증 없이 처방전만 확인', done: past('t3') },
      { t: '⑤ ⚡ 복약지도 놓침 → 다시 질문', done: !!s.surpriseDone && (['t5', 't6', 't7'].indexOf(s.turnId) >= 0 || s.labelDone || s.phase === 'final' || s.phase === 'finished') },
      { t: '⑥ 약봉투 5가지 정보 확인', done: !!s.labelDone },
      { t: '⑦ 카드 결제 · 영수증 · 복약지도서 챙기기', done: s.phase === 'final' || s.phase === 'finished' },
      { t: '⑧ 결과 확인', done: s.phase === 'finished' },
    ];
  },

  faces(s) {
    return this.actors.map(a => ({
      id: a.id, name: a.name, pic: a.pic,
      expr: s.exprs[a.name] || '🙂',
      tone: /😤|😒|😞|😟|😨|😰|😖|😕/.test(s.exprs[a.name] || '') ? 'bad' : (/😊|🤝|😄/.test(s.exprs[a.name] || '') ? 'good' : ''),
      active: !!(s.talk && s.talk.whoId === a.id),
    }));
  },
  dlg(s) { return SIM.defaultDlg(this, s); },
  dock(s) {
    if (s.turnMode === 'board' || s.turnMode === 'done') {
      const bd = this.boardAt(s);
      if (!bd) return { title: '🎉 실전 활동 완료', body: `<div class="dock-wait"><div class="dw-ic">🎉</div><b>실전 활동을 마쳤어요</b><p>아래 결과 확인 버튼을 눌러 보세요.</p></div>`, note: '' };
      return { title: (bd.type === 'handoff' ? '💌 ' : '🧾 ') + (bd.title || '약국 보드'), body: BOARD.html(), note: '누르거나 끌어다 놓아요' };
    }
    return {
      title: '💌 처방전 · 약봉투 보드',
      body: `<div class="dock-wait"><div class="dw-ic">💌</div><b>처방전 건네기 → 약봉투 확인</b><p>약사님과 이야기를 마치면<br>여기서 처방전을 건네고 약봉투를 확인해요.</p></div>`,
      note: '',
    };
  },
  onFace(id) { Snd.tap(); SIM.flash(this.ambient[id] || '약사님이 기다리고 있어요.', ''); },
  onPick(i) {
    const s = SIM.s;
    if (s.phase === 'final' && s.turnMode === 'done') { this.finish(); return true; }
    return false;
  },
  onBeforeTurn(next) {
    const s = SIM.s;
    if (next === 't2' && !s.handoffDone) {
      SIM.setCut('d');
      SIM.enterBoard();
      return true;
    }
    if (next === 't4' && !s.surpriseDone) {
      s.surpriseDone = true;
      Snd.alarm();
      SIM.flash('⚡ 돌발! 약사님이 급한 전화를 받으러 가서 복약 설명을 다 못 들었어요.', 'bad');
    }
    if (next === 't6') { SIM.setCut('e'); }
    if (next === 't7') {
      SIM.setCut('f');
      SIM.giveItem('receipt');
      SIM.after(() => SIM.giveItem('guide'), 250);
    }
    return false;
  },
  onClue(id) {
    const s = SIM.s;
    if (id === 'rx') s.rxFound = true;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.bst = null;
    if (!s.handoffDone) {
      s.handoffDone = true;
      SIM.turn('t2');
      return;
    }
    if (!s.labelDone) {
      s.labelDone = true;
      SIM.giveItem('env-minjun');
      SIM.after(() => { if (SIM.s === s) { SIM.setCut('e'); SIM.turn('t6'); } }, 60);
      return;
    }
  },
  onAllTurns() {
    const s = SIM.s;
    s.phase = 'final'; s.turnMode = 'done';
    SIM.setCut(this.cutWin);
    s.tint = 'happy';
    SIM.setExpr('약사님', '😊');
    s.talk = {
      pic: 'pharm', whoId: 'pharm', who: '약사님', expr: '😊',
      text: '처방전 유효기간 3일 확인, 신분증 없이 처방전 제출, 복약지도 다시 듣기, 약봉투 확인, 카드 결제와 영수증·복약지도서 챙기기까지 — 오늘 약국 이용을 끝까지 해냈어요!',
      tip: '유효기간 3일 · 신분증 예외 · 약봉투 5가지 확인 · 영수증·복약지도서 챙기기',
      opts: [{ t: '🎉 약국 이용 결과 확인하기' }],
    };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '💊 약국 이용 만점 달인' : n === 1 ? '💊 고쳐서 해낸 약국 탐험가' : '💊 끝까지 해낸 약국 도전자';
    const sum = [
      '처방전 접수 안내문으로 유효기간 3일·신분증 예외를 확인했어요',
      '가방에서 ‘민준’ 처방전을 찾아 약사님께 건넸어요',
      '처방전은 교부일부터 3일, 처방전 약 조제는 신분증 없이 처방전만으로 돼요',
      '⚡ 복약 설명을 놓쳤을 때 “다시 설명해 주세요”라고 다시 물었어요',
      '약봉투에서 이름·1일 2회·한 번에 1포·3일분·아침·저녁 식후를 확인했어요',
      '카드로 3,000원 결제하고 영수증·복약지도서까지 챙겼어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '약국 이용 완료!', sum: sum });
  },
};

window.L06_SIM_CTRL = window.L06_SIM_CTRL || {};
window.L06_SIM_CTRL.F01 = F01;
