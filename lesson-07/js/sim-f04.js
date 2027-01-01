/* ============================================================
   실전 4 (F04) · [분식집] 태블릿/키오스크 주문이 막혔을 때 직원에게 도움 요청
   단서 확대 → 직원과 4턴 대화 → 돌발(결제 실패 · 카드 방향 오류) → 결제 조율 대화 →
   도움 요청 & 감사 보드 → 감사 인사·주문 완료 확인 → 결과
   ============================================================ */
'use strict';

const F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '분식집 키오스크',
  title: '분식집 키오스크가 멈췄어요 — 직원에게 도움 요청', loc: '분식집 · 점심 12:50', time: '점심 12:50', world: 'img/gen/l07-f04.jpg',
  startScene: 'base',
  mePt: 'img/pt-boy.jpg',
  helper: { name: '주방 이모 김옥분', role: '분식집', pt: 'img/p-gen-l07.jpg' },
  scenes: {
    base: { img: 'img/w-f04.jpg', name: '분식집 키오스크' },
    busy: { img: 'img/sc-f04-busy.jpg', name: '음식을 나르느라 바쁜 직원' },
    help: { img: 'img/sc-f04-help.jpg', name: '직원이 화면을 같이 봐요' },
    tense: { img: 'img/sc-f04-check.jpg', name: '결제 화면에 빨간 불!' },
    warm: { img: 'img/sc-f04-succ.jpg', name: '주문 완료 · 영수증 받기' },
    clue: { img: 'img/sc-f04-clue.jpg', name: '키오스크 화면 확대' },
  },
  intro: {
    situation: '민준이는 분식집에서 키오스크로 점심을 주문해요. 그런데 화면이 20초 멈춘 뒤 처음으로 돌아가 버려 ‘결제’ 버튼을 아무리 눌러도 넘어가지 않아요. 주방 이모는 음식을 나르느라 바빠 보여요.',
    missions: ['오늘의 점심 메뉴 카드와 키오스크 화면을 확대해서 확인하기', '주방 이모 김옥분에게 “기계로 주문하는 것 좀 도와주시겠어요?”라고 정확히 부탁하기', '돌발: 결제 실패(카드 방향 오류)를 확인 → 도움 요청 & 감사 보드 → 주문 완료·감사 인사까지 마치기'],
  },
  hint: '무대의 메뉴 카드·키오스크 화면을 눌러 단서를 확인하고, 주방 이모 김옥분을 눌러 이야기를 나눠 보세요.',
  needClues: ['menu', 'screen', 'cardsign'], needTalks: ['main', 'ask2'],
  clues: [
    { id: 'menu', icon: '📝', name: '오늘의 점심 메뉴 카드', hot: { x: 52, y: 82, label: '오늘의 점심 메뉴 카드' },
      view: { kind: 'memo', tone: 'yellow', pin: '📌', title: '오늘 점심 메뉴 카드', lines: ['치즈 김치볶음밥', '+ 사이다 (얼음은 적게!)', '예산: 9,000원', '주문한 뒤 영수증 꼭 챙기기'], foot: '내 주머니 속 메뉴 카드' } },
    { id: 'screen', icon: '🖥️', name: '키오스크 화면', hot: { x: 50, y: 46, label: '키오스크 화면' }, when: s => !!s.fired.ev1, urgent: true,
      view: { kind: 'photo', src: 'img/sc-f04-clue.jpg', callout: '결제 버튼 · 카드 넣는 곳 ↓', cap: '키오스크 화면 — 큰 그림 메뉴 버튼(덮밥·국수·음료)이 있고, 화면 아래쪽에 결제 버튼과 카드 넣는 곳이 있어요.' } },
    { id: 'cardsign', icon: '💳', name: '카드 결제 안내', hot: { x: 73, y: 48, label: '카드 결제 안내' }, when: s => !!s.fired.ev1, urgent: true,
      view: { kind: 'sign', tone: 'amber', icon: '💳', main: '카드는 칩이 위로!', sub: '카드를 반대로 넣으면 결제가 안 돼요', foot: '키오스크 옆 결제 안내' } },
  ],
  people: [
    { name: '주방 이모 김옥분', pt: 'img/p-gen-l07.jpg', talk: 'main', when: s => !s.doneTalks.main, hot: { x: 22, y: 42, label: '주방 이모 김옥분과 대화' } },
    { name: '주방 이모 김옥분', pt: 'img/p-gen-l07.jpg', talk: 'ask2', when: s => !!s.doneTalks.main && !!s.doneClues.cardsign && !s.doneTalks.ask2, hot: { x: 22, y: 42, label: '결제를 다시 부탁해요' } },
  ],
  talks: {
    main: {
      who: '주방 이모 김옥분', role: '분식집', pt: 'img/p-gen-l07.jpg', talkScene: 'busy',
      face: '😥', startLabel: '음식 나르는 중', startLine: '“네, 잠시만요!”',
      turns: [
        { say: '“네, 잠시만요!” (음식 쟁반을 들고 바쁘게 움직이고 있어요.)',
          prompt: '바쁜 직원분께 어떻게 말을 걸까요?',
          choices: [
            { t: '“실례합니다, 잠시 괜찮으신가요? 기계로 주문하는 것 좀 도와주시겠어요?”', ok: true, reply: '“아, 키오스크요? 이 음식만 나르고 바로 갈게요. 잠시만 기다려 주세요.”', replyFace: '😊', replyLabel: '기다려 줘서 고마움' },
            { t: '“저기요! 이거 왜 이래요?”', react: { face: '😖', label: '당황', line: '“아이고, 놀랐어요. 잠시만 기다려 주세요.”' } },
            { t: '그냥 키오스크를 두드려 본다.', react: { face: '😕', label: '의아함', line: '“어? 계속 두드리면 고장 날 수 있어요.”' } },
          ],
          repairGood: '“죄송해요, 바쁘신데 갑자기 불렀어요. 기다렸다가 다시 말씀드릴게요.”',
          repairBad: '“좀 빨리 와 주세요.”' },
        { say: '“기다려 줘서 고마워요. 어디가 막혔어요?”',
          prompt: '어디가 안 되는지 정확히 말해요.',
          choices: [
            { t: '“고르는 건 됐는데, 결제 버튼을 눌러도 화면이 넘어가지 않아요.”', ok: true, reply: '“아, 그렇구나. 무엇을 주문하시려고 했어요?”', replyFace: '😊', replyLabel: '바로 도와주려 함', scene: 'help' },
            { t: '“도와주세요.”', react: { face: '🤔', label: '갸우뚱', line: '“어디가 어떻게 안 되는지 말해 주시면 바로 도와드릴 수 있어요.”' } },
            { t: '“고장났어요.”', react: { face: '😕', label: '아쉬움', line: '“고장인지 조작이 어려운 건지 먼저 확인해 볼게요.”' } },
          ],
          repairGood: '“죄송해요. 다시 말씀드릴게요. 결제 버튼을 눌러도 화면이 넘어가지 않아요.”',
          repairBad: '“안 되는 게 있으니까 왔죠.”' },
        { say: '“무엇을 주문하시려고 했어요?”',
          prompt: '주문할 메뉴를 정확히 말해요.',
          choices: [
            { t: '“치즈 김치볶음밥하고 사이다요. 사이다는 얼음을 적게 해 주세요.”', ok: true, reply: '“네, 치즈 김치볶음밥에 사이다(얼음 적게)! 화면에서 찾아 드릴게요.”', replyFace: '😊', replyLabel: '주문 확인' },
            { t: '“아무거나요.”', react: { face: '🤔', label: '갸우뚱', line: '“무엇을 드실지 정해 주셔야 주문할 수 있어요.”' } },
            { t: '“맛있는 거요.”', react: { face: '😕', label: '아쉬움', line: '“메뉴 카드를 보고 정확히 말해 주세요.”' } },
          ],
          repairGood: '“죄송해요. 치즈 김치볶음밥하고 사이다요. 사이다는 얼음을 적게 해 주세요.”',
          repairBad: '“아무거나 주세요.”' },
        { say: '“여기 화면 아래쪽에 ‘결제’ 버튼이 있어요. 눌러 보세요.”',
          prompt: '직원분 안내대로 해 보고 말해요.',
          choices: [
            { t: '“눌러 봤어요! 이제 카드를 넣으면 되나요?”', ok: true, reply: '“네, 카드 넣는 곳에 카드를 넣어 보세요. 잘 안 되면 다시 불러 주세요.”', replyFace: '🥳', replyLabel: '환하게 웃음' },
            { t: '“안 눌려요.” (누르지 않고 말해요.)', react: { face: '🙂', label: '도와주려 함', line: '“화면 아래쪽 버튼을 한 번 눌러 보세요.”' } },
            { t: '“귀찮아요.”', react: { face: '😟', label: '서운함', line: '“한 번만 눌러 보시면 돼요.”' } },
          ],
          repairGood: '“죄송해요. 다시 눌러 보니 이제 카드를 넣으라고 나와요!”',
          repairBad: '“그냥 주문해 주세요.”' },
      ],
      doneFlash: '잠시 후 — 카드를 넣었는데 결제 화면에 빨간 불이 켜졌어요!',
      doneLine: '“눌렀어요! 이제 카드를 넣으면 되나요?”',
    },
    ask2: {
      who: '주방 이모 김옥분', role: '분식집', pt: 'img/p-gen-l07.jpg', talkScene: 'help',
      face: '🙂', startLabel: '결제 화면을 함께 봐요', startLine: '“어디 보자… 카드를 어떻게 넣으셨어요?”',
      turns: [
        { say: '“카드를 반대로 넣으셨네요. 칩이 위로 가게 다시 넣어 볼래요?”',
          prompt: '직원분 말씀대로 해 볼게요.',
          choices: [
            { t: '“아, 칩이 위로 가게 다시 넣어 볼게요.”', ok: true, reply: '“네, 이렇게 넣으면 돼요. 이제 결제가 되나요?”', replyFace: '😊', replyLabel: '친절한 안내' },
            { t: '“어떻게 넣는 거예요?”', react: { face: '🙂', label: '도와주려 함', line: '“카드의 금색 칩이 위쪽으로 가게 넣으시면 돼요.”' } },
            { t: '“그냥 빼 주세요.”', react: { face: '😕', label: '아쉬움', line: '“방향만 바꿔 넣으면 바로 결제가 돼요.”' } },
          ],
          repairGood: '“죄송해요. 칩이 위로 가게 다시 넣어 볼게요.”',
          repairBad: '“카드가 고장난 거 아니에요?”' },
        { say: '“이제 결제가 되나요?”',
          prompt: '결제 결과를 확인해요.',
          choices: [
            { t: '“네! 결제가 됐어요. 주문번호가 나왔어요.”', ok: true, reply: '“좋아요! 주문번호는 어디에 둘 거예요?”', replyFace: '😊', replyLabel: '주문 완료' },
            { t: '“아직 빨간 불이에요.”', react: { face: '😮', label: '확인 필요', line: '“그럼 카드를 조금만 더 밀어 넣어 볼래요?”' } },
            { t: '“잘 모르겠어요.”', react: { face: '🙂', label: '도와주려 함', line: '“화면에 ‘결제 완료’가 떴는지 봐 주세요.”' } },
          ],
          repairGood: '“죄송해요. 다시 보니 ‘결제 완료’가 떴어요! 주문번호도 나왔어요.”',
          repairBad: '“기계가 또 이상해요.”' },
        { say: '“영수증과 주문번호는 챙겼어요?”',
          prompt: '주문 마무리를 확인해요.',
          choices: [
            { t: '“네, 영수증을 가방에 넣고, 주문번호를 들고 음식 나오는 곳에서 기다릴게요.”', ok: true, reply: '“좋아요! 이제 도움 요청 & 감사 보드도 열어 볼까요?”', replyFace: '🥳', replyLabel: '흐뭇함' },
            { t: '“아, 영수증은 안 받았어요.”', react: { face: '🙂', label: '도와주려 함', line: '“키오스크 아래에서 영수증을 뽑아 가방에 넣어 두세요.”' } },
            { t: '“주문번호는 안 봤어요.”', react: { face: '😕', label: '아쉬움', line: '“주문번호를 알아야 음식을 받을 수 있어요.”' } },
          ],
          repairGood: '“죄송해요. 영수증을 가방에 넣고, 주문번호를 들고 기다릴게요.”',
          repairBad: '“영수증은 필요 없어요.”' },
      ],
      doneFlash: '결제 완료! 이제 오른쪽 도움 요청 & 감사 보드가 열려요!',
      doneLine: '“결제가 됐어요. 감사합니다!”',
    },
  },
  events: [
    { id: 'ev1', when: s => !!s.doneTalks.main,
      scene: 'tense', ribbon: '돌발 · 결제가 안 돼요! 카드 방향을 확인해요',
      flash: '돌발! 카드를 넣었는데 결제 화면에 빨간 불이 켜졌어요. 무대의 키오스크 화면과 카드 결제 안내를 눌러 확인해 보세요!',
      face: '😰', label: '당황', line: '“어? 카드를 넣었는데 왜 빨간 불이지…”', tone: 'bad' },
  ],
  board: {
    who: '주방 이모 김옥분', role: '분식집', pt: 'img/p-gen-l07.jpg', face: '🙂',
    status: '카운터 옆에서 이쪽을 보고 있어요. 지금 말 걸어도 괜찮아 보여요.',
    look: [
      { t: '🙋 눈이 마주쳤어요 → 바로 결제를 부탁해요', ok: true },
      { t: '👀 카드를 혼자 마음대로 바꿔 끼워요', ok: false, fb: '카드가 더 망가질 수 있어요. 직원분께 다시 부탁해요.' },
    ],
    lookOk: { face: '😊', label: '미소', line: '“네, 결제가 안 되시나요?”' },
    lookBad: { face: '😥', label: '놀람', line: '“어? 카드는 제가 봐 드릴게요.”' },
    bub: [
      [0, 1, '실례합니다, 잠시 괜찮으신가요?'],
      [1, 1, '기계로 주문하는 것 좀 도와주시겠어요? 결제 버튼을 눌러도 화면이 넘어가지 않아요.'],
      [2, 1, '와서 도와주셔서 감사합니다!'],
      [0, 0, '이거 왜 이래요?', '따지는 말로 들려요. “실례합니다, 잠시 괜찮으신가요?”로 부드럽게 불러요.'],
      [1, 0, '도와주세요.', '어디가 안 되는지 알 수 없어요. 결제 버튼이 안 눌린다고 정확히 말해요.'],
      [2, 0, '아, 네…', '도와주신 직원분께 감사 인사를 해요.'],
    ],
    reply: '아, 카드를 반대로 넣으셔서 그랬어요. 칩이 위로 가게 다시 넣어 드릴게요.',
    doneMsg: '부르기 → 어디가 안 되는지 정확히 말하기 → 감사 인사까지 잘했어요!',
  },
  finalTalk: {
    who: '주방 이모 김옥분', role: '분식집', pt: 'img/p-gen-l07.jpg',
    face: '😊', startLabel: '결제 완료', startLine: '“결제 완료! 주문번호 27번 나왔어요.”',
    turns: [
      { say: '“결제 완료! 주문번호 27번 나왔어요.”',
        prompt: '도움을 받은 뒤 — 감사 인사를 전해요.',
        choices: [
          { t: '“와서 도와주셔서 정말 감사합니다. 이제 음식을 기다리면 되죠?”', ok: true, reply: '“네, 27번 불러 드릴게요. 잠시만 기다려 주세요.”', replyFace: '🥳', replyLabel: '환하게 웃음' },
          { t: '“네. (영수증만 챙겨요.)”', react: { face: '😞', label: '아쉬움', line: '“도와드린 걸 기억해 주면 좋겠는데.”' } },
          { t: '“당연히 도와주셔야죠.”', react: { face: '😟', label: '서운함', line: '“바쁜 중에 도와드린 거예요.”' } },
        ],
        repairGood: '“죄송해요, 인사를 못 했어요. 와서 도와주셔서 정말 감사합니다.”',
        repairBad: '“이 정도는 기본이잖아요.”' },
      { say: '“영수증과 주문번호는 챙겼어요?”',
        prompt: '후속 마무리 — 주문 완료를 확인해요.',
        choices: [
          { t: '“네, 영수증을 가방에 넣고 27번 들고 기다릴게요.”', ok: true, reply: '“좋아요! 음식 나오면 27번 불러 드릴게요.”', replyFace: '🥳', replyLabel: '주문 완료!' },
          { t: '“아, 영수증을 아직 안 챙겼어요.”', react: { face: '🙂', label: '도와주려 함', line: '“키오스크 아래에서 영수증을 뽑아 챙기세요.”' } },
          { t: '“주문번호를 잊어버렸어요.”', react: { face: '😕', label: '아쉬움', line: '“영수증에 주문번호가 적혀 있어요. 확인해 보세요.”' } },
        ],
        repairGood: '“죄송해요. 영수증을 가방에 넣고 27번 들고 기다릴게요.”',
        repairBad: '“그냥 알아서 주시겠죠.”' },
    ],
    doneFlash: '🎉 키오스크 주문과 감사 인사까지 마쳤어요! 이제 맛있게 먹기만 하면 돼요!',
    doneLine: '“감사합니다. 27번 들고 기다릴게요!”',
  },
  goals(s) {
    return [
      { t: '🔍 오늘의 점심 메뉴 카드 · 키오스크 화면 확인', done: s.doneClues.menu && s.doneClues.screen },
      { t: '💬 주방 이모 김옥분과 대화 (4턴)', done: !!s.doneTalks.main },
      { t: '⚡ 돌발 · 결제 실패(카드 방향 안내) 확인', done: !!s.doneClues.cardsign },
      { t: '🤝 결제 조율 대화 (3턴)', done: !!s.doneTalks.ask2 },
      { t: '🙏 도움 요청 & 감사 보드 완성', done: !!s.boardDone },
      { t: '💛 감사 인사 · 주문 완료 확인', done: !!s.finished },
    ];
  },
  summary: [
    '바쁜 직원분을 기다렸다가 “기계로 주문하는 것 좀 도와주시겠어요? 결제 버튼이 안 눌려요”라고 정확히 말했어요.',
    '돌발: 결제가 안 된 이유는 카드를 반대로 넣었기 때문! 카드는 칩이 위로 가게 넣어야 해요.',
    '결제 완료 후 “와서 도와주셔서 정말 감사합니다”라고 인사하고, 영수증과 주문번호(27번)까지 챙겼어요.',
  ],
  resultHeading: '키오스크 앞에서 당황하지 않은 주문 달인!',
  badgeTitle: '키오스크 주문 달인', badgeEmoji: '🍽️',
};
window.L07_SIM_CTRL = window.L07_SIM_CTRL || {};
window.L07_SIM_CTRL.F04 = F04;
