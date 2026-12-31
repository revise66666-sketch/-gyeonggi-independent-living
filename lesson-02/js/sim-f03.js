/* ============================================================
   실전 3 (F03) · 하교 계획이 바뀐 날
   1인칭 동선: 교실 창가 → (통학버스 유혹) → 교사와 변경 확인 → 조용한 상담실 → 정문 인계
   ============================================================ */
'use strict';

const F03 = {
  id: 'F03', badge: '실전 3', short: '하교 계획이 바뀐 날',
  title: '하교 계획이 바뀐 날',
  loc: '교실 · 강당 대기실 · 정문', time: '오후 4:50', world: 'img/w-f03.jpg',
  intro: {
    situation: '오늘은 통학버스가 아니라 보호자 인계예요. 그런데 창밖에 통학버스가 도착하고 친구들이 뛰어가요. 하교 확인증과 선생님 확인으로 내 하교 방법을 지켜요.',
    missions: ['하교 확인증으로 오늘 변경 내용 확인하기', '선생님과 변경된 하교 내용 확인하기 (보호자 인계)', '시끄러운 대기실에서 교사에게 말하고 조용한 곳으로 이동하기', '17시 정문에서 교사와 함께 보호자 인계 확인하기'],
  },
  scenes: {
    base: { z: 1, label: '교실 창가',
      hotIds: ['bus', 'notice', 'teacher', 'hall'],
      hotPos: { bus: [82, 50], notice: [22, 30], teacher: [58, 42], hall: [90, 84] } },
    quiet: { img: 'img/f03_quiet.jpg', label: '조용한 상담실',
      hotIds: ['rest', 'wait'],
      hotPos: { rest: [66, 80], wait: [60, 55] } },
    handover: { img: 'img/f03_handover.jpg', label: '17:00 정문 인계',
      hotIds: ['parent'],
      hotPos: { parent: [30, 52] } },
    cut_bus: { img: 'img/f03_bus.jpg', label: '창밖 통학버스 · 유혹' },
    cut_notice: { img: 'img/f03_notice.jpg', label: '하교 확인증 읽기' },
    cut_hall: { img: 'img/f03_hall.jpg', label: '시끄러운 강당 대기실' },
  },

  init(s) {
    s.safety = 70; s.manner = 70;
    s.bag = [{ icon: '📄', name: '하교 확인증', sub: '오늘 하교: 보호자 인계 · 17:00 정문 (통학버스 아님). 하교 방법이 바뀐 날에는 교사와 확인해요.' }];
    s.notice = false; s.checked = false; s.triedBus = false; s.quiet = false; s.rested = false; s.waited = false; s.handover = false;
    s.mistakes = []; s.route = [];
    this._fin = false;
  },
  hud(s) {
    return {
      time: this.time, safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.mistakes.length > 0 && !s.handover ? 'warn' : (s.handover ? 'happy' : 'ok'),
      goals: [
        { t: '하교 확인증으로 변경 내용 확인하기', done: s.notice },
        { t: '선생님과 변경 내용 확인하기 (보호자 인계)', done: s.checked },
        { t: '시끄러운 대기실 → 교사에게 말하고 조용한 곳으로', done: s.quiet && s.rested },
        { t: '17시 정문에서 보호자 인계 확인하기', done: s.handover },
      ],
    };
  },
  hots(s) {
    return [
      { id: 'bus', x: 82, y: 50, label: '창밖 통학버스', done: s.triedBus },
      { id: 'notice', x: 22, y: 30, label: '하교 확인증', done: s.notice, urgent: !s.notice },
      { id: 'teacher', x: 58, y: 42, label: '이선생님께 확인', done: s.checked, urgent: s.notice && !s.checked },
      { id: 'hall', x: 90, y: 84, label: '강당 대기실로', urgent: s.checked && !s.quiet, isNew: s.checked && !s.quiet },
      { id: 'rest', x: 66, y: 80, label: '헤드폰 쓰고 쉬기', done: s.rested, urgent: s.scene === 'quiet' && !s.rested },
      { id: 'wait', x: 60, y: 55, label: '17시 정문으로', urgent: s.scene === 'quiet' && s.rested, isNew: s.scene === 'quiet' && s.rested },
      { id: 'parent', x: 30, y: 52, label: '보호자님 · 인계 확인', done: s.handover, urgent: s.scene === 'handover' && !s.handover },
    ];
  },
  upd() { SIM.updHud(); SIM.updHot(); },
  onModalClose() {
    const s = SIM.s; if (!s) return;
    if (s._pendingCut) { const k = s._pendingCut; s._pendingCut = null; SIM.cut(k, 2400); }
  },
  allDone(s) { return s.notice && s.checked && s.quiet && s.rested && s.handover; },
  tryFinish() {
    const s = SIM.s;
    if (this.allDone(s) && !this._fin) { this._fin = true; setTimeout(() => { if (SIM.s === s && SIM.ctrl === F03) this.finish(); }, 700); }
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'notice') {
      if (!s.notice) { s.notice = true; s.safety = Math.min(100, s.safety + 6); s.route.push('하교 확인증으로 변경 내용 확인'); Snd.ok(); this.upd(); s._pendingCut = 'cut_notice'; }
      SIM.zoom('하교 확인증', s.checked ? '' : '확인증: 오늘 하교는 ‘보호자 인계 · 17:00 정문’이에요');
    } else if (id === 'bus') {
      SIM.cut('cut_bus', 2400);
      SIM.dlg({ face: '🚌', who: '창밖 통학버스', text: '통학버스가 도착했어요. 친구들이 “빨리 타!”라고 뛰어가요.', buttons: [
        { t: '친구를 따라 버스를 탄다', fn: () => {
          s.safety = Math.max(0, s.safety - 12); s.mistakes.push('오늘 하교를 확인하지 않고 통학버스를 타려 함'); this.upd();
          SIM.flash('앗! 오늘은 보호자 인계예요. 엉뚱한 버스를 타면 위험해요!', 'bad');
          SIM.dlg({ faceImg: 'img/p-fteacher.jpg', who: '이선생님', text: '잠깐! 오늘 <b>하교 방법이 바뀌었어요</b>. 교실의 <b>하교 확인증</b>을 먼저 확인해요.', buttons: [{ t: '확인증을 보러 간다', pri: true, fn: () => { this.upd(); SIM.flash('하교 확인증을 눌러 오늘 하교를 확인해요.', ''); } }] });
        } },
        { t: '오늘 하교 방법을 먼저 확인한다', pri: true, fn: () => { SIM.flash('맞아요! 하교 확인증과 선생님께 먼저 확인해요.', 'good'); } },
      ] });
    } else if (id === 'teacher') {
      if (!s.notice) { SIM.dlg({ face: '💡', who: '교실', text: '먼저 벽의 <b>하교 확인증</b>을 확인해요.', buttons: [{ t: '알겠어요', pri: true }] }); return; }
      TALK.start({
        who: '이선생님', avImg: 'img/p-fteacher.jpg', role: '2학년 3반 담임 · 하교 확인',
        steps: [
          { say: '오늘 하교가 평소와 다르다는 거 아니? 어떻게 확인했어?', choices: [
            { t: '하교 확인증에서 ‘보호자 인계 · 17시 정문’을 확인했어요.', after: '맞아요. 오늘 17시 정문에서 보호자님과 인계예요.' },
            { t: '친구가 버스 탄다고 해서요.', bad: '친구와 내 하교 방법은 달라요. 내 확인증을 봐요.' },
            { t: '그냥 평소처럼 버스를 탈게요.', bad: '오늘은 통학버스가 아니에요. 확인증을 확인해요.' },
          ] },
          { say: '그런데 지금 강당 대기실이 아주 시끄러워. 어떻게 할래?', choices: [
            { t: '소리가 너무 크면 말씀드리고 조용한 곳에서 쉬고 싶어요.', after: '좋아요. 말해 줘서 고마워요. 약속한 조용한 곳은 <b>상담실</b>이에요. 거기서 쉬었다가 17시에 정문으로 가요.' },
            { t: '참을 수 있어요.', bad: '힘들면 참지 말고 말해요.' },
            { t: '혼자 밖에 나가서 기다릴게요.', bad: '혼자 나가면 안 돼요. 선생님께 말하고 함께 움직여요.' },
          ] },
        ],
        closing: '자, 이제 강당 대기실로 가서 17시까지 기다려요.',
        endNote: '변경된 하교 내용은 확인증으로 보고, 교사에게 말해 확인해요.',
        onDone: () => {
          s.checked = true; s.manner = Math.min(100, s.manner + 8); s.route.push('선생님과 변경 하교 확인'); this.upd();
          SIM.flash('초록색 표시가 나타났어요. 강당 대기실로 가요!', 'good');
        },
      });
    } else if (id === 'hall') {
      if (!s.checked) { SIM.flash('먼저 선생님과 하교 변경을 확인해요.', ''); return; }
      SIM.cut('cut_hall', 2400);
      SIM.dlg({ face: '🔊', who: '강당 대기실', text: '강당 대기실에 도착했어요. 큰 소리와 사람들로 가득해요. <b>불편 게이지</b>가 올라가요.', buttons: [
        { t: '선생님께 말하고 조용한 상담실에서 쉰다', pri: true, fn: () => { s.quiet = true; SIM.scene('quiet'); this.upd(); SIM.flash('선생님과 함께 조용한 상담실로 왔어요.', 'good'); this.tryFinish(); } },
        { t: '참고 그대로 버틴다', fn: () => { s.safety = Math.max(0, s.safety - 8); s.mistakes.push('시끄러운 대기실에서 그냥 참음'); this.upd(); SIM.flash('힘들면 참지 말고 선생님께 말해요.', 'bad'); } },
      ] });
    } else if (id === 'rest') {
      if (s.rested) { SIM.flash('이미 조금 쉬었어요.', 'good'); return; }
      SIM.dlg({ face: '🎧', who: '상담실 소파', text: '테이블 위에 헤드폰이 있어요.', buttons: [
        { t: '헤드폰을 쓰고 조용히 쉰다', pri: true, fn: () => { s.rested = true; s.manner = Math.min(100, s.manner + 6); s.route.push('상담실에서 헤드폰 쓰고 쉼'); this.upd(); SIM.flash('불편한 느낌이 가라앉았어요.', 'good'); this.tryFinish(); } },
        { t: '휴대전화를 크게 본다', fn: () => { SIM.flash('쉴 때는 휴대전화를 잠시 내려놓아요.', ''); } },
      ] });
    } else if (id === 'wait') {
      if (!s.rested) { SIM.flash('조금 더 쉬고 나서 정문으로 가요.', ''); return; }
      s.waited = true; SIM.scene('handover'); this.upd(); SIM.flash('17시가 되었어요. 선생님과 함께 정문으로 갔어요.', 'good');
    } else if (id === 'parent') {
      SIM.dlg({ face: '👩', who: '정문', text: '정문에 보호자님이 오셨어요. 선생님도 함께 서 있어요.', buttons: [
        { t: '선생님과 함께 보호자님을 확인하고 인계받는다', pri: true, fn: () => { s.handover = true; s.manner = Math.min(100, s.manner + 10); s.route.push('교사와 보호자 인계 확인'); this.upd(); SIM.flash('선생님과 보호자님을 확인하고 안전하게 인계됐어요!', 'good'); this.tryFinish(); } },
        { t: '먼저 뛰어가 따라간다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('교사 확인 없이 따라감'); this.upd(); SIM.flash('약속한 보호자인지 선생님과 함께 확인해요.', 'bad'); } },
      ] });
    }
  },

  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '바뀐 하교도 척척, 인계 달인' : n === 1 ? '고쳐서 해낸 인계 달인' : '끝까지 해낸 인계 도전자';
    const sum = [
      '하교 확인증으로 오늘 하교가 ‘보호자 인계 · 17시 정문’임을 확인했어요',
      '통학버스 유혹을 지나 선생님께 변경 내용을 직접 확인했어요',
      '시끄러운 강당 대기실에서 교사에게 말하고 조용한 상담실에서 쉬었어요',
      '17시 정문에서 교사와 함께 보호자님을 확인하고 인계됐어요',
      n === 0 ? '실수 없이 한 번에 안전하게 하교했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars, title, heading: '인계 완료!', sum });
  },
};
window.L02_SIM_CTRL = window.L02_SIM_CTRL || {};
window.L02_SIM_CTRL.F03 = F03;
