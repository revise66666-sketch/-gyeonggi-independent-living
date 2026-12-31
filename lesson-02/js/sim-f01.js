/* ============================================================
   실전 1 (F01) · 교실에 화재 경보가 울렸어요
   1인칭 동선: 교실 → 연기 낀 복도 → 계단 → 운동장 집결
   ============================================================ */
'use strict';

const F01 = {
  id: 'F01', badge: '실전 1', short: '교실 화재 경보',
  title: '교실에 화재 경보가 울렸어요',
  loc: '2학년 3반 교실', time: '오후 1:40', world: 'img/w-f01.jpg',
  intro: {
    situation: '수업 중 교실 천장의 화재 경보기가 울리고 빨간 불이 번쩍여요. 복도 쪽에서 “불이야!” 소리가 들려요. 가장 안전한 순서로 대피해요.',
    missions: ['비상벨을 누르고 “불이야!” 알리기', '손등으로 문 손잡이 온도 확인하기 (뜨거우면 열지 않기)', '젖은 수건으로 코·입을 막고 낮은 자세로 계단 대피하기', '엘리베이터를 피해 운동장에 집결하고, 다시 들어가지 않기'],
  },
  scenes: {
    base: { z: 1, label: '2학년 3반 교실',
      hotIds: ['poster', 'bell', 'door', 'backdoor'],
      hotPos: { poster: [73, 30], bell: [64, 17], door: [43, 42], backdoor: [12, 50] } },
    corridor: { img: 'img/f01_corridor.jpg', label: '연기가 낀 복도',
      hotIds: ['towel', 'crouch', 'elevator', 'stairs'],
      hotPos: { towel: [30, 56], crouch: [50, 68], elevator: [93, 46], stairs: [76, 32] } },
    stairs: { img: 'img/f01_stairs.jpg', label: '계단',
      hotIds: ['teacher', 'exit'],
      hotPos: { teacher: [56, 40], exit: [20, 70] } },
    field: { img: 'img/f01_field.jpg', label: '운동장 집결',
      hotIds: ['reenter', 'count'],
      hotPos: { reenter: [60, 48], count: [30, 44] } },
    cut_bell: { img: 'img/f01_bell.jpg', label: '비상벨 누르고 “불이야!” 알리기' },
    cut_handle: { img: 'img/f01_handle.jpg', label: '손등으로 문 손잡이 온도 확인' },
    cut_towel: { img: 'img/f01_towel.jpg', label: '젖은 수건으로 코·입 막고 낮게 이동' },
  },

  init(s) {
    s.safety = 70; s.manner = 70;
    s.bag = [{ icon: '📋', name: '화재 행동요령 포스터', sub: '비상벨 → 손등으로 문 손잡이 온도 확인 → 젖은 수건 + 낮은 자세 → 엘리베이터 금지 → 운동장 집결' }];
    s.poster = false; s.bell = false; s.handle = false; s.backOpen = false;
    s.towel = false; s.crouch = false; s.elevatorTried = false;
    s.talked = false; s.stairs = false; s.reenter = false; s.count = false;
    s.mistakes = []; s.route = [];
    this._fin = false;
  },

  hud(s) {
    return {
      time: this.time, safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.mistakes.length > 0 && !s.count ? 'warn' : (s.count ? 'happy' : 'ok'),
      goals: [
        { t: '비상벨을 누르고 “불이야!” 알리기', done: s.bell },
        { t: '손등으로 문 손잡이 온도 확인하기', done: s.handle },
        { t: '젖은 수건으로 코·입 막고 낮은 자세로 이동', done: s.towel && s.crouch },
        { t: '엘리베이터를 피해 계단으로 대피하기', done: s.stairs },
        { t: '운동장 집결 · 다시 들어가지 않기', done: s.count && s.reenter },
      ],
    };
  },
  hots(s) {
    return [
      { id: 'poster', x: 73, y: 30, label: '화재 행동요령 포스터', done: s.poster },
      { id: 'bell', x: 64, y: 17, label: s.bell ? '비상벨 (눌림)' : '비상벨', done: s.bell, urgent: !s.bell },
      { id: 'door', x: 43, y: 42, label: '교실 문 손잡이', done: s.handle },
      { id: 'backdoor', x: 12, y: 50, label: s.backOpen ? '뒤쪽 비상문 (열림)' : '뒤쪽 비상문', urgent: s.backOpen && !s.towel, isNew: s.backOpen && s.scene === 'base' },
      { id: 'towel', x: 30, y: 56, label: '젖은 수건', done: s.towel, urgent: s.scene === 'corridor' && !s.towel },
      { id: 'crouch', x: 50, y: 68, label: '낮은 자세로 이동', done: s.crouch },
      { id: 'elevator', x: 93, y: 46, label: '엘리베이터', done: s.elevatorTried },
      { id: 'stairs', x: 76, y: 32, label: '계단 비상구', urgent: s.scene === 'corridor' && s.towel && s.crouch, isNew: s.towel && s.crouch && s.scene === 'corridor' },
      { id: 'teacher', x: 56, y: 40, label: '박선생님께 확인', done: s.talked, urgent: s.scene === 'stairs' && !s.talked },
      { id: 'exit', x: 20, y: 70, label: '1층 출구로', urgent: s.scene === 'stairs' && s.talked, isNew: s.scene === 'stairs' && s.talked },
      { id: 'reenter', x: 60, y: 48, label: '가방 가지러 가려는 친구', done: s.reenter, urgent: s.scene === 'field' && !s.reenter },
      { id: 'count', x: 30, y: 44, label: '이선생님 인원 확인', done: s.count, urgent: s.scene === 'field' && s.reenter && !s.count },
    ];
  },
  upd() { SIM.updHud(); SIM.updHot(); },
  allDone(s) { return s.bell && s.handle && s.towel && s.crouch && s.stairs && s.reenter && s.count; },
  tryFinish() {
    const s = SIM.s;
    if (this.allDone(s) && !this._fin) { this._fin = true; setTimeout(() => { if (SIM.s === s && SIM.ctrl === F01) this.finish(); }, 700); }
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'poster') {
      if (!s.poster) { s.poster = true; Snd.ok(); this.upd(); }
      SIM.zoom('화재 행동요령 포스터', '게시판의 화재 행동요령 포스터를 읽어요');
    } else if (id === 'bell') {
      if (s.bell) { SIM.flash('이미 비상벨을 눌렀어요.', 'good'); return; }
      SIM.dlg({
        faceImg: 'img/p-fteacher.jpg', who: '이선생님',
        text: '화재 경보기가 울려요! 먼저 벽의 <b>비상벨</b>을 눌러 모두에게 알려요.',
        buttons: [
          { t: '비상벨을 누르고 “불이야!”라고 알린다', pri: true, fn: () => {
            s.bell = true; s.safety = Math.min(100, s.safety + 8); s.route.push('비상벨을 누르고 “불이야!” 알림');
            this.upd(); SIM.flash('비상벨을 눌렀어요. “불이야!”라고 크게 알렸어요!', 'good'); SIM.cut('cut_bell', 2400); this.tryFinish();
          } },
          { t: '그냥 문부터 연다', fn: () => {
            s.safety = Math.max(0, s.safety - 8); s.mistakes.push('비상벨 없이 문부터 열려 함');
            this.upd(); SIM.flash('먼저 비상벨로 알려요!', 'bad');
          } },
        ],
      });
    } else if (id === 'door') {
      if (!s.bell) { SIM.flash('먼저 비상벨을 눌러 주변에 화재를 알려요!', ''); return; }
      if (s.handle) { SIM.flash('문 손잡이가 뜨거웠어요. 문을 열지 않고 뒤쪽 비상문으로 가요.', 'bad'); return; }
      SIM.dlg({
        faceImg: 'img/p-fteacher.jpg', who: '이선생님',
        text: '문 너머에 연기가 조금 보여요. <b>문 손잡이 온도</b>는 어떻게 확인할까요?',
        buttons: [
          { t: '손등으로 살짝 대어 본다', pri: true, fn: () => {
            s.handle = true; s.backOpen = true; s.safety = Math.min(100, s.safety + 8); s.route.push('손등으로 문 손잡이 온도 확인');
            this.upd(); SIM.flash('뜨거워요! 손등으로 확인해서 화상을 피했어요. 문을 열지 않아요.', 'good'); SIM.cut('cut_handle', 2600);
            SIM.dlg({ face: '🔥', who: '교실 문 손잡이', text: '손잡이가 <b>뜨거워요</b>. 이 문은 열지 않아요. <b>뒤쪽 비상문</b>으로 나가요.', buttons: [{ t: '뒤쪽 비상문으로 간다', pri: true, fn: () => { this.upd(); SIM.flash('뒤쪽 비상문으로 이동해요.', 'good'); } }] });
            this.tryFinish();
          } },
          { t: '손바닥으로 꽉 잡고 돌린다', fn: () => {
            s.safety = Math.max(0, s.safety - 12); s.mistakes.push('뜨거운 손잡이를 손바닥으로 잡음');
            this.upd(); SIM.flash('앗, 뜨거워요! 손잡이는 손등으로 살짝 대어 봐요.', 'bad');
          } },
        ],
      });
    } else if (id === 'backdoor') {
      if (!s.backOpen) { SIM.flash('먼저 문 손잡이 온도를 확인해요.', ''); return; }
      SIM.dlg({ face: '🚪', who: '뒤쪽 비상문', text: '뒤쪽 비상문을 열었어요. 복도에 연기가 조금 깔려 있어요.', buttons: [{ t: '복도로 나간다', pri: true, fn: () => {
        SIM.scene('corridor'); s.manner = Math.min(100, s.manner + 4); this.upd(); SIM.flash('복도로 나왔어요. 연기 아래로 낮게 이동해요.', 'good');
      } }] });
    } else if (id === 'towel') {
      if (s.towel) { SIM.flash('이미 젖은 수건으로 코와 입을 막았어요.', 'good'); return; }
      SIM.dlg({ face: '🧻', who: '복도 급수대', text: '급수대 위에 <b>젖은 수건</b>이 있어요.', buttons: [
        { t: '수건을 적셔 코와 입에 댄다', pri: true, fn: () => { s.towel = true; s.safety = Math.min(100, s.safety + 8); s.route.push('젖은 수건으로 코·입 막기'); this.upd(); SIM.flash('젖은 수건으로 코와 입을 막았어요.', 'good'); SIM.cut('cut_towel', 2200); this.tryFinish(); } },
        { t: '그냥 뛰어간다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('수건 없이 연기 속을 지나감'); this.upd(); SIM.flash('연기를 마시면 위험해요. 젖은 수건으로 코와 입을 막아요.', 'bad'); } },
      ] });
    } else if (id === 'crouch') {
      if (s.crouch) { SIM.flash('이미 몸을 낮췄어요.', 'good'); return; }
      SIM.dlg({ face: '🧎', who: '연기 낀 복도', text: '연기가 위쪽에 깔려 있어요. 어떻게 이동할까요?', buttons: [
        { t: '몸을 낮추고 벽을 짚으며 이동한다', pri: true, fn: () => { s.crouch = true; s.safety = Math.min(100, s.safety + 8); s.route.push('낮은 자세로 연기 아래 이동'); this.upd(); SIM.flash('몸을 낮추니 연기가 덜 보여요. 계단 쪽으로 이동해요.', 'good'); this.tryFinish(); } },
        { t: '똑바로 서서 빨리 뛴다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('연기 속을 똑바로 서서 뛰어감'); this.upd(); SIM.flash('연기는 위로 올라가요. 몸을 낮춰 이동해요.', 'bad'); } },
      ] });
    } else if (id === 'elevator') {
      SIM.dlg({ face: '🛗', who: '엘리베이터', text: '엘리베이터 문이 열려 있어요. 타고 내려가면 빠를 것 같아요.', buttons: [
        { t: '엘리베이터를 탄다', fn: () => { s.safety = Math.max(0, s.safety - 14); s.mistakes.push('화재 때 엘리베이터를 타려 함'); this.upd(); SIM.flash('앗! 화재 때 엘리베이터는 멈춰 갇힐 수 있어요! 절대 금지!', 'bad'); } },
        { t: '계단으로 간다', pri: true, fn: () => { s.elevatorTried = true; this.upd(); SIM.flash('엘리베이터를 지나 계단 비상구로 가요.', 'good'); } },
      ] });
    } else if (id === 'stairs') {
      if (!s.towel || !s.crouch) { SIM.dlg({ face: '💡', who: '복도', text: '아직 복도에 연기가 있어요. <b>젖은 수건</b>으로 코·입을 막고 <b>몸을 낮춰</b>야 해요.', buttons: [{ t: '돌아가서 챙긴다', pri: true }] }); return; }
      s.stairs = true; SIM.scene('stairs'); this.upd(); SIM.flash('계단 입구에 도착했어요. 선생님 안내를 확인해요.', 'good');
    } else if (id === 'teacher') {
      TALK.start({
        who: '박선생님', avImg: 'img/p-mteacher.jpg', role: '2학년 담임 · 계단 안내',
        steps: [
          { say: '계단으로 내려가요. <b>앞사람을 밀지 않고 손잡이를 잡고</b> 천천히 내려가요. 알겠죠?', choices: [
            { t: '네, 손잡이를 잡고 차례로 내려갈게요.', after: '좋아요. 그렇게 내려가요.' },
            { t: '빨리 뛰어 내려갈게요.', bad: '계단에서 넘어지면 크게 다쳐요. 손잡이를 잡고 천천히!' },
            { t: '휴대전화를 보며 내려갈게요.', bad: '휴대전화를 보면 발밑이 안 보여요. 손잡이를 잡아요.' },
          ] },
          { say: '휠체어를 타는 민재도 함께 내려가야 해요. 어떻게 할까요?', choices: [
            { t: '한 사람은 앞에서, 한 사람은 뒤에서 살피며 함께 내려가요.', after: '맞아요. 선생님과 함께 천천히 내려가요.' },
            { t: '민재는 나중에 혼자 내려오면 돼요.', bad: '함께 이동해야 해요. 휠체어는 어른과 함께 내려가요.' },
            { t: '엘리베이터를 타고 내려가요.', bad: '화재 때 엘리베이터는 절대 타지 않아요.' },
          ] },
        ],
        closing: '이제 1층 출구로 나가 운동장으로 모여요.',
        endNote: '계단에서는 밀지 않고 손잡이를 잡아요.',
        onDone: () => { s.talked = true; s.manner = Math.min(100, s.manner + 8); this.upd(); SIM.flash('박선생님 안내를 확인했어요. 1층 출구로 이동해요.', 'good'); },
      });
    } else if (id === 'exit') {
      if (!s.talked) { SIM.flash('먼저 박선생님 안내를 확인해요.', ''); return; }
      SIM.scene('field'); this.upd(); SIM.flash('운동장에 도착했어요. 학급별로 모여요.', 'good');
    } else if (id === 'reenter') {
      SIM.dlg({ face: '🧑', who: ' 같은 반 친구', text: '“나 가방에 휴대전화 두고 왔어! 잠깐 다녀올게.”', buttons: [
        { t: '“안 돼! 대피한 뒤에는 다시 들어가면 안 돼. 선생님께 말하자.”', pri: true, fn: () => { s.reenter = true; s.manner = Math.min(100, s.manner + 10); s.route.push('다시 들어가려는 친구를 말림'); this.upd(); SIM.flash('맞아요! 한 번 대피한 뒤에는 절대 다시 들어가지 않아요.', 'good'); this.tryFinish(); } },
        { t: '“같이 다녀와 줄게.”', fn: () => { s.safety = Math.max(0, s.safety - 15); s.mistakes.push('대피 후 교실로 다시 들어가려 함'); this.upd(); SIM.flash('절대 안 돼요! 대피 후 다시 들어가면 목숨을 잃을 수 있어요.', 'bad'); } },
      ] });
    } else if (id === 'count') {
      TALK.start({
        who: '이선생님', avImg: 'img/p-fteacher.jpg', role: '2학년 3반 · 인원 확인',
        steps: [
          { say: '다 왔니? 우리 반은 이쪽에 모여요. 인원을 확인할게. <b>안전 카드</b>도 가지고 있니?', choices: [
            { t: '네, 이름·보호자 연락처·복용 약 정보를 확인했어요.', after: '좋아요. 안전 카드가 있으면 어디서든 도움을 받을 수 있어요.' },
            { t: '가방에 두고 왔어요.', bad: '안전 카드는 몸에 지니고 다녀요. 집에 가면 가방 앞주머니에 넣어 둬요.' },
            { t: '안전 카드가 뭐예요?', bad: '이름·보호자 연락처·복용 약이 적힌 내 카드예요. 선생님께 하나 더 받아요.' },
          ] },
          { say: '우리 반은 모두 여기 있네. 혹시 몸이 불편한 사람은 없니?', choices: [
            { t: '괜찮아요. 다치지 않았어요.', after: '다행이에요. 불편하면 꼭 선생님께 말해.' },
            { t: '조금 무서워요. 잠깐 옆에 있어도 될까요?', after: '그래요. 여기 옆에 앉아서 같이 기다려요.' },
            { t: '아무 말도 하지 않는다.', bad: '불편하면 말해도 돼요. 선생님이 도와줄게요.' },
          ] },
        ],
        closing: '모두 안전하게 대피했어요. 정말 잘했어요!',
        endNote: '대피 후에는 반드시 인원 확인을 받아요.',
        onDone: () => { s.count = true; s.manner = Math.min(100, s.manner + 8); this.upd(); SIM.flash('인원 확인 완료! 모두 안전해요.', 'good'); this.tryFinish(); },
      });
    }
  },

  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '불 속에서도 침착한 대피 달인' : n === 1 ? '고쳐서 해낸 대피 달인' : '끝까지 해낸 대피 도전자';
    const sum = [
      '비상벨을 누르고 “불이야!”라고 알렸어요',
      '손등으로 문 손잡이 온도를 확인해 뜨거우면 문을 열지 않았어요',
      '젖은 수건으로 코·입을 막고 낮은 자세로 복도를 지나 계단으로 대피했어요',
      '엘리베이터를 피하고, 계단에서 선생님 안내대로 손잡이를 잡고 내려왔어요',
      '운동장에 집결해 다시 들어가려는 친구를 말리고 인원 확인을 받았어요',
      n === 0 ? '실수 없이 한 번에 안전하게 대피했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars, title, heading: '대피 완료!', sum });
  },
};
window.L02_SIM_CTRL = window.L02_SIM_CTRL || {};
window.L02_SIM_CTRL.F01 = F01;
