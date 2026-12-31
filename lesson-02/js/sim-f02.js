/* ============================================================
   실전 2 (F02) · 수업 중 지진이 발생했어요
   1인칭 동선: 교실 → 책상 아래 → 계단 → 운동장 집결
   ============================================================ */
'use strict';

const F02 = {
  id: 'F02', badge: '실전 2', short: '수업 중 지진',
  title: '수업 중 지진이 발생했어요',
  loc: '2학년 3반 교실', time: '오전 10:20', world: 'img/w-f02.jpg',
  intro: {
    situation: '수업 중 교실이 흔들리고 지진 재난문자가 울려요. 가방으로 머리를 보호하고 책상 아래에서 버틴 뒤, 흔들림이 멈추면 창문을 피해 계단으로 이동해요.',
    missions: ['지진 재난문자(안전디딤돌) 확인하기', '가방으로 머리를 보호하고 책상 아래로 들어가기', '책상다리를 꽉 잡고 흔들림이 멈출 때까지 버티기', '창문을 피해 계단으로 이동해 운동장에 집결 · 안전 카드 확인'],
  },
  scenes: {
    base: { z: 1, label: '2학년 3반 교실',
      hotIds: ['poster', 'sms', 'bag', 'desk'],
      hotPos: { poster: [50, 30], sms: [52, 88], bag: [40, 62], desk: [20, 72] } },
    desk: { img: 'img/f02_desk.jpg', label: '책상 아래',
      hotIds: ['hold', 'window', 'out'],
      hotPos: { hold: [40, 62], window: [86, 20], out: [14, 38] } },
    stairs: { img: 'img/f02_stairs.jpg', label: '계단',
      hotIds: ['teacher', 'down'],
      hotPos: { teacher: [54, 48], down: [22, 70] } },
    field: { img: 'img/f02_field.jpg', label: '운동장 집결',
      hotIds: ['card'],
      hotPos: { card: [42, 44] } },
    cut_sms: { img: 'img/f02_sms.jpg', label: '지진 재난문자 확인' },
    cut_bag: { img: 'img/f02_bag.jpg', label: '가방으로 머리 보호하기' },
    cut_hold: { img: 'img/f02_hold.jpg', label: '책상다리 꽉 잡고 버티기' },
  },

  init(s) {
    s.safety = 70; s.manner = 70;
    s.bag = [{ icon: '📋', name: '지진 행동요령 포스터', sub: '머리 보호 → 책상 아래 책상다리 잡기 → 흔들림 멈추면 창문 피해 계단 → 운동장 집결 · 안전 카드' }];
    s.poster = false; s.sms = false; s.bagProtect = false; s.held = false; s.talked = false; s.stairs = false; s.card = false;
    s.mistakes = []; s.route = [];
    this._fin = false;
  },
  hud(s) {
    return {
      time: this.time, safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.mistakes.length > 0 && !s.card ? 'warn' : (s.card ? 'happy' : 'ok'),
      goals: [
        { t: '지진 재난문자(안전디딤돌) 확인하기', done: s.sms },
        { t: '가방으로 머리 보호하고 책상 아래로', done: s.bagProtect },
        { t: '책상다리 꽉 잡고 흔들림 멈출 때까지 버티기', done: s.held },
        { t: '창문 피해 계단으로 이동하기', done: s.stairs },
        { t: '운동장 집결 · 안전 카드 확인', done: s.card },
      ],
    };
  },
  hots(s) {
    return [
      { id: 'poster', x: 50, y: 30, label: '지진 행동요령 포스터', done: s.poster },
      { id: 'sms', x: 52, y: 88, label: '지진 재난문자', done: s.sms, urgent: !s.sms },
      { id: 'bag', x: 40, y: 62, label: '가방으로 머리 보호', done: s.bagProtect, urgent: s.sms && !s.bagProtect },
      { id: 'desk', x: 20, y: 72, label: '책상 아래로', done: s.scene !== 'base', urgent: s.bagProtect && !s.held },
      { id: 'hold', x: 40, y: 62, label: '책상다리 꽉 잡고 버티기', done: s.held, urgent: s.scene === 'desk' && !s.held },
      { id: 'window', x: 86, y: 20, label: '창문', done: false },
      { id: 'out', x: 14, y: 38, label: '계단으로 이동', urgent: s.scene === 'desk' && s.held, isNew: s.scene === 'desk' && s.held },
      { id: 'teacher', x: 54, y: 48, label: '이선생님 안내', done: s.talked, urgent: s.scene === 'stairs' && !s.talked },
      { id: 'down', x: 22, y: 70, label: '운동장으로', urgent: s.scene === 'stairs' && s.talked, isNew: s.scene === 'stairs' && s.talked },
      { id: 'card', x: 42, y: 44, label: '안전 카드 확인', done: s.card, urgent: s.scene === 'field' && !s.card },
    ];
  },
  upd() { SIM.updHud(); SIM.updHot(); },
  onModalClose() {
    const s = SIM.s; if (!s) return;
    if (s._pendingCut) { const k = s._pendingCut; s._pendingCut = null; SIM.cut(k, 2400); }
  },
  allDone(s) { return s.sms && s.bagProtect && s.held && s.stairs && s.card; },
  tryFinish() {
    const s = SIM.s;
    if (this.allDone(s) && !this._fin) { this._fin = true; setTimeout(() => { if (SIM.s === s && SIM.ctrl === F02) this.finish(); }, 700); }
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'poster') {
      if (!s.poster) { s.poster = true; Snd.ok(); this.upd(); }
      SIM.zoom('지진 행동요령 포스터', '게시판의 지진 행동요령 포스터를 읽어요');
    } else if (id === 'sms') {
      if (!s.sms) {
        s.sms = true; s.safety = Math.min(100, s.safety + 6); s.route.push('안전디딤돌 지진 재난문자 확인'); Snd.ok(); this.upd();
        s._pendingCut = 'cut_sms';
        SIM.zoom('지진 재난문자', '긴급재난문자 확인! 책상 아래로 대피하고, 흔들림이 멈추면 계단으로 이동해요');
      } else SIM.zoom('지진 재난문자', '');
    } else if (id === 'bag') {
      if (!s.sms) { SIM.flash('먼저 지진 재난문자를 확인해 상황을 파악해요!', ''); return; }
      if (s.bagProtect) { SIM.flash('이미 가방으로 머리를 보호했어요.', 'good'); return; }
      SIM.dlg({ faceImg: 'img/p-fteacher.jpg', who: '이선생님', text: '흔들려요! <b>머리부터</b> 보호해야 해요. 책상 옆에 가방이 있어요.', buttons: [
        { t: '가방을 머리 위로 올리고 책상 아래로 들어간다', pri: true, fn: () => { s.bagProtect = true; s.safety = Math.min(100, s.safety + 8); s.route.push('가방으로 머리 보호'); this.upd(); SIM.flash('가방으로 머리를 덮었어요. 이제 책상 아래로 들어가요.', 'good'); SIM.cut('cut_bag', 2200); this.tryFinish(); } },
        { t: '일단 창문 밖을 본다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('지진 중 창문 쪽을 봄'); this.upd(); SIM.flash('창문은 깨질 수 있어요! 머리부터 보호해요.', 'bad'); } },
      ] });
    } else if (id === 'desk') {
      if (!s.bagProtect) { SIM.dlg({ face: '💡', who: '교실', text: '먼저 <b>가방</b>으로 머리를 보호해요.', buttons: [{ t: '알겠어요', pri: true }] }); return; }
      SIM.scene('desk'); this.upd(); SIM.flash('책상 아래로 들어갔어요. 책상다리를 꽉 잡아요.', 'good');
    } else if (id === 'hold') {
      if (s.held) { SIM.flash('이미 흔들림이 멈췄어요.', 'good'); return; }
      SIM.dlg({ face: '✊', who: '책상 아래', text: '책상다리를 두 손으로 꽉 잡아요. 흔들림이 멈출 때까지 버텨요.', buttons: [
        { t: '꽉 잡고 버틴다', pri: true, fn: () => {
          SIM.flash('흔들림… 책상다리를 꽉 잡고 버텨요!', '');
          setTimeout(() => {
            if (SIM.s !== s) return;
            s.held = true; s.safety = Math.min(100, s.safety + 8); s.route.push('책상다리 잡고 버팀');
            this.upd(); SIM.flash('흔들림이 멈췄어요! 이제 창문을 피해 밖으로 나가요.', 'good'); SIM.cut('cut_hold', 2400); this.tryFinish();
          }, 2600);
        } },
        { t: '창문을 잡고 일어난다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('흔들리는 동안 창문을 잡으려 함'); this.upd(); SIM.flash('창문 유리가 깨질 수 있어요! 책상다리를 잡고 버텨요.', 'bad'); } },
      ] });
    } else if (id === 'window') {
      SIM.dlg({ face: '🪟', who: '교실 창문', text: '창문과 유리문은 흔들림에 깨질 수 있어요.', buttons: [
        { t: '창문을 열고 밖을 본다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('지진 중 창문을 열려 함'); this.upd(); SIM.flash('창문은 깨질 수 있어요. 창문에서 멀어져요.', 'bad'); } },
        { t: '창문에서 떨어진다', pri: true, fn: () => { SIM.flash('창문에서 멀어졌어요.', 'good'); } },
      ] });
    } else if (id === 'out') {
      if (!s.held) { SIM.flash('아직 흔들려요! 책상다리를 잡고 버텨요.', ''); return; }
      s.stairs = true; SIM.scene('stairs'); this.upd(); SIM.flash('계단으로 이동했어요. 창문에서 멀어졌어요.', 'good');
    } else if (id === 'teacher') {
      TALK.start({
        who: '이선생님', avImg: 'img/p-fteacher.jpg', role: '2학년 3반 · 계단 안내',
        steps: [
          { say: '흔들림이 멈췄어요. 창문에서 떨어져 계단으로 내려가요. <b>앞사람을 밀지 않고 손잡이를 잡고</b> 내려가요.', choices: [
            { t: '네, 손잡이를 잡고 차례로 내려갈게요.', after: '좋아요. 그렇게 내려가요.' },
            { t: '빨리 뛰어 내려갈게요.', bad: '계단에서 넘어지면 크게 다쳐요. 손잡이를 잡고 천천히!' },
            { t: '엘리베이터가 빠르니 그걸 타요.', bad: '지진 뒤에도 엘리베이터는 절대 타지 않아요.' },
          ] },
          { say: '밖에 나가면 어디로 모일까요?', choices: [
            { t: '운동장에 집결해 선생님께 도착을 알려요.', after: '맞아요. 운동장에 모여 인원 확인을 받아요.' },
            { t: '집으로 바로 가요.', bad: '선생님께 도착을 알리고 인원 확인을 받아야 해요.' },
            { t: '교실로 다시 돌아가요.', bad: '여진이 올 수 있어요. 운동장에 집결해요.' },
          ] },
        ],
        closing: '이제 운동장으로 내려가요.',
        endNote: '흔들림이 멈춘 뒤에도 계단은 손잡이를 잡고 천천히!',
        onDone: () => { s.talked = true; s.manner = Math.min(100, s.manner + 8); this.upd(); SIM.flash('선생님 안내를 확인했어요. 운동장으로 내려가요.', 'good'); },
      });
    } else if (id === 'down') {
      if (!s.talked) { SIM.flash('먼저 선생님 안내를 확인해요.', ''); return; }
      SIM.scene('field'); this.upd(); SIM.flash('운동장에 도착했어요. 우리 반을 찾아요.', 'good');
    } else if (id === 'card') {
      TALK.start({
        who: '이선생님', avImg: 'img/p-fteacher.jpg', role: '2학년 3반 · 인원 확인',
        steps: [
          { say: '다들 안전하니? <b>안전 카드</b>를 꺼내서 이름과 보호자 연락처를 확인해 볼까?', choices: [
            { t: '네, 이름·보호자 연락처·복용 약이 적혀 있어요.', after: '좋아요. 안전 카드는 몸에 지니고 다녀요.' },
            { t: '안전 카드를 안 챙겼어요.', bad: '안전 카드는 가방 앞주머니에 늘 넣어 둬요. 선생님께 하나 더 받아요.' },
            { t: '안전 카드는 필요 없어요.', bad: '연락이 안 될 때 안전 카드가 나를 도와줘요.' },
          ] },
          { say: '만약 길을 잃으면 안전 카드를 누구에게 보여 줄까?', choices: [
            { t: '경찰관이나 가게 직원에게 보여 드려요.', after: '맞아요. 도움이 필요하면 안전 카드를 보여 주세요.' },
            { t: '아무에게도 보여 주지 않아요.', bad: '도움이 필요할 때는 안전 카드를 보여 줘요.' },
            { t: 'SNS에 올려요.', bad: '개인 정보는 SNS에 올리면 안 돼요.' },
          ] },
        ],
        closing: '우리 반 모두 안전해요. 정말 잘했어요!',
        endNote: '운동장에 집결하면 인원 확인과 안전 카드 확인까지!',
        onDone: () => { s.card = true; s.manner = Math.min(100, s.manner + 8); this.upd(); SIM.flash('안전 카드 확인 완료!', 'good'); this.tryFinish(); },
      });
    }
  },

  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '흔들림 속에서도 침착한 지진 대피 달인' : n === 1 ? '고쳐서 해낸 지진 대피 달인' : '끝까지 해낸 지진 대피 도전자';
    const sum = [
      '안전디딤돌 긴급재난문자를 확인했어요',
      '가방으로 머리를 보호하고 책상 아래로 들어갔어요',
      '책상다리를 꽉 잡고 흔들림이 멈출 때까지 버텼어요',
      '창문을 피해 계단으로 이동하고 선생님 안내를 따랐어요',
      '운동장에 집결해 안전 카드의 이름·연락처·약 정보를 확인했어요',
      n === 0 ? '실수 없이 한 번에 안전하게 대피했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars, title, heading: '대피 완료!', sum });
  },
};
window.L02_SIM_CTRL = window.L02_SIM_CTRL || {};
window.L02_SIM_CTRL.F02 = F02;
