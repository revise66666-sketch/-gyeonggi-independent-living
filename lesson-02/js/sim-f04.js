/* ============================================================
   실전 4 (F04) · 과학관에서 대피 안내가 나왔어요
   1인칭 동선: 과학관 입구(대피도 확인) → 전시실 → 막힌 출구 A → 출구 B → 학급 합류
   ============================================================ */
'use strict';

const F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '과학관 대피 안내',
  title: '과학관에서 대피 안내가 나왔어요',
  loc: '한빛과학관 2층 전시실', time: '오후 3:40', world: 'img/gen/l02-f04.jpg',
  intro: {
    situation: '학급과 과학관에 왔어요. 처음 보는 넓은 2층 전시실에서 대피 안내 방송이 두 번 끊기며 나왔는데, 가까운 출구 A는 공사 가림막으로 막혀 있다고 해요. 비상구 대피도를 확인하고 안내를 따라 다른 비상구로 이동해요.',
    missions: ['입구에서 비상구 대피도 확인하기 (현재 위치 · 출구 A/B)', '막힌 출구 A를 확인하고 안내 담당 선생님께 알리기', '안내받은 다른 비상구 B로 차례로 이동하기', '나와서 학급 인원 합류 · 담임 선생님 확인 받기'],
  },
  scenes: {
    base: { z: 1, label: '과학관 입구',
      hotIds: ['map', 'enter'],
      hotPos: { map: [12, 46], enter: [52, 64] } },
    hall: { img: 'img/f04_hall.jpg', label: '전시실 · 대피 안내 방송',
      hotIds: ['exitA', 'exitB'],
      hotPos: { exitA: [15, 46], exitB: [76, 28] } },
    blocked: { img: 'img/f04_blocked.jpg', label: '막힌 출구 A',
      hotIds: ['staff', 'boxes'],
      hotPos: { staff: [56, 40], boxes: [72, 44] } },
    exit: { img: 'img/f04_exit.jpg', label: '출구 B · 학급 합류',
      hotIds: ['teacher'],
      hotPos: { teacher: [42, 44] } },
    cut_map: { img: 'img/f04_map.jpg', label: '비상구 대피도 확인' },
    cut_report: { img: 'img/f04_report.jpg', label: '막힌 출구 A를 담당 선생님께 알리기' },
    cut_line: { img: 'img/f04_line.jpg', label: '비상구 B로 차례로 이동' },
  },

  init(s) {
    s.safety = 70; s.manner = 70;
    s.bag = [{ icon: '🗺️', name: '비상구 대피도', sub: '현재 위치 전시실 B · 출구 A는 막힘 · 안전한 비상구는 출구 B' }];
    s.map = false; s.entered = false; s.seenBlocked = false; s.reported = false; s.moved = false; s.joined = false;
    s.mistakes = []; s.route = [];
    this._fin = false;
  },
  hud(s) {
    return {
      time: this.time, safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.mistakes.length > 0 && !s.joined ? 'warn' : (s.joined ? 'happy' : 'ok'),
      goals: [
        { t: '입구에서 비상구 대피도 확인하기', done: s.map },
        { t: '막힌 출구 A를 담당 선생님께 알리기', done: s.reported },
        { t: '다른 비상구 B로 차례로 이동하기', done: s.moved },
        { t: '학급 인원 합류 · 담임 확인 받기', done: s.joined },
      ],
    };
  },
  hots(s) {
    const hs = [
      { id: 'map', x: 12, y: 46, label: '비상구 대피도', done: s.map, urgent: !s.map },
      { id: 'enter', x: 52, y: 64, label: '전시실로 들어가기', urgent: s.map && !s.entered },
      { id: 'exitA', x: 15, y: 46, label: '가까운 출구 A', done: s.seenBlocked, urgent: s.scene === 'hall' && !s.seenBlocked && !s.reported },
      { id: 'exitB', x: 76, y: 28, label: '비상구 B', urgent: s.scene === 'hall' && s.reported, isNew: s.scene === 'hall' && s.reported },
      { id: 'staff', x: 56, y: 40, label: '담당 선생님께 알리기', done: s.reported, urgent: s.scene === 'blocked' && !s.reported },
      { id: 'boxes', x: 72, y: 44, label: '막힌 상자', done: false },
      { id: 'teacher', x: 42, y: 44, label: '학급 인원 합류', done: s.joined, urgent: s.scene === 'exit' && !s.joined },
    ];
    return hs;
  },
  upd() { SIM.updHud(); SIM.updHot(); },
  onModalClose() {
    const s = SIM.s; if (!s) return;
    if (s._pendingCut) { const k = s._pendingCut; s._pendingCut = null; SIM.cut(k, 2400); }
  },
  allDone(s) { return s.map && s.reported && s.moved && s.joined; },
  tryFinish() {
    const s = SIM.s;
    if (this.allDone(s) && !this._fin) { this._fin = true; setTimeout(() => { if (SIM.s === s && SIM.ctrl === F04) this.finish(); }, 700); }
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'map') {
      if (!s.map) { s.map = true; s.safety = Math.min(100, s.safety + 6); s.route.push('비상구 대피도 확인'); Snd.ok(); this.upd(); s._pendingCut = 'cut_map'; }
      SIM.zoom('비상구 대피도', s.entered ? '' : '현재 위치·출구 A(막힘)·출구 B(비상구)를 확인해요');
    } else if (id === 'enter') {
      if (!s.map) { SIM.dlg({ face: '💡', who: '과학관 입구', text: '처음 온 곳에서는 먼저 <b>비상구 대피도</b>를 확인해요.', buttons: [{ t: '알겠어요', pri: true }] }); return; }
      s.entered = true; s.manner = Math.min(100, s.manner + 4); SIM.scene('hall'); this.upd();
      SIM.dlg({ face: '📢', who: '과학관 안내 방송', text: '삐— “지금부터 대피합니다. <b>가까운 출구 A는 막혀 있으니</b> 안내를 따라 이동하세요.”', buttons: [
        { t: '주변과 출구를 살핀다', pri: true, fn: () => { SIM.flash('대피 안내가 나왔어요. 가까운 출구 A를 확인해 봐요.', ''); Snd.alarm(); } },
      ] });
    } else if (id === 'exitA') {
      if (s.reported) { SIM.flash('출구 A는 막혀 있어요. 비상구 B로 가요.', ''); return; }
      if (!s.seenBlocked) { s.seenBlocked = true; this.upd(); }
      SIM.scene('blocked'); this.upd(); SIM.flash('출구 A가 설비 상자와 펜스로 막혀 있어요!', 'bad'); Snd.err();
    } else if (id === 'boxes') {
      SIM.dlg({ face: '🚧', who: '출구 A', text: '설비 상자가 문을 막고 있고, 안전 펜스가 쳐져 있어요.', buttons: [
        { t: '상자를 밀어서 나간다', fn: () => { s.safety = Math.max(0, s.safety - 12); s.mistakes.push('막힌 출구를 무리하게 밀려 함'); this.upd(); SIM.flash('밀어도 열리지 않아요! 더 위험해질 수 있어요. 담당 선생님께 알려요.', 'bad'); } },
        { t: '담당 선생님께 알린다', pri: true, fn: () => { this.onHot('staff'); } },
      ] });
    } else if (id === 'staff') {
      if (s.reported) { SIM.flash('이미 알렸어요. 비상구 B로 이동해요.', 'good'); return; }
      TALK.start({
        who: '안전요원 박지훈', avImg: 'img/p-gen-l02.jpg', role: '과학관 안전요원',
        steps: [
          { say: '출구 A가 가림막으로 막혔어요. <b>대피도</b>에서 안전한 출구를 찾아 알려 줄래요?', choices: [
            { t: '대피도에 출구 B가 안전한 비상구로 표시되어 있어요.', after: '맞아요. 출구 B로 안내할게요.' },
            { t: '그냥 상자를 밀고 나가요.', bad: '막힌 출구를 억지로 밀면 더 위험해요.' },
            { t: '어디든 가까운 곳으로 가요.', bad: '대피도를 확인해 안전한 비상구를 찾아요.' },
          ] },
          { say: '출구 B로 갈 때는 어떻게 이동할까?', choices: [
            { t: '뛰지 않고 차례로 따라가요.', after: '좋아요. 차례로 안전하게 이동해요.' },
            { t: '먼저 뛰어서 나갈게요.', bad: '밀거나 뛰면 넘어질 수 있어요.' },
            { t: '가방을 가지러 전시실로 돌아갈게요.', bad: '물건을 가지러 되돌아가지 않아요.' },
          ] },
        ],
        closing: '이제 출구 B로 함께 이동해요.',
        endNote: '막힌 출구를 알리면 다른 안전한 비상구를 안내받아요.',
        onDone: () => {
          s.reported = true; s.safety = Math.min(100, s.safety + 8); s.manner = Math.min(100, s.manner + 4); s.route.push('막힌 출구 A를 담당 선생님께 알림'); this.upd();
          SIM.scene('hall'); this.upd(); SIM.flash('선생님이 비상구 B로 안내해요. 초록색 비상구 표시를 따라가요.', 'good'); SIM.cut('cut_report', 2400);
        },
      });
    } else if (id === 'exitB') {
      if (!s.reported) { SIM.dlg({ face: '💡', who: '전시실', text: '출구 A가 막혀 있어요. 먼저 <b>담당 선생님께</b> 알려요.', buttons: [{ t: '알겠어요', pri: true }] }); return; }
      SIM.dlg({ face: '🏃', who: '비상구 B', text: '초록색 비상구 표시등이 보여요. 문이 열려 있어요.', buttons: [
        { t: '차례로 따라 나간다', pri: true, fn: () => { s.moved = true; SIM.scene('exit'); this.upd(); SIM.flash('출구 B로 밖에 나왔어요. 학급이 모인 곳을 찾아요.', 'good'); SIM.cut('cut_line', 2400); this.tryFinish(); } },
        { t: '뛰어서 먼저 나간다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('대피 중 뛰어서 앞지르려 함'); this.upd(); SIM.flash('밀거나 뛰면 넘어질 수 있어요. 차례로 이동해요.', 'bad'); } },
      ] });
    } else if (id === 'teacher') {
      TALK.start({
        who: '이선생님', avImg: 'img/p-fteacher.jpg', role: '2학년 3반 담임 · 인원 확인',
        steps: [
          { say: '여기 있었구나! 우리 반은 이쪽에 모여 있어. 지금 인원을 셀게.', choices: [
            { t: '네, 선생님! 지금 도착했어요.', after: '좋아요. 이쪽에 서서 기다려요.' },
            { t: '저 먼저 갈게요.', bad: '인원 확인을 받고 함께 움직여요.' },
            { t: '친구를 데리고 다시 들어갈게요.', bad: '한 번 나온 뒤에는 다시 들어가지 않아요.' },
          ] },
          { say: '오늘 대피에서 가장 중요한 것을 다시 말해 볼까?', choices: [
            { t: '막힌 출구를 알리고 다른 비상구로 차례로 이동했어요.', after: '맞아요. 처음 온 곳에서도 대피도를 보면 길을 찾을 수 있어요.' },
            { t: '혼자 먼저 뛰어나왔어요.', bad: '혼자 움직이면 위험해요. 학급과 함께 이동해요.' },
            { t: '엘리베이터를 타고 내려왔어요.', bad: '대피할 때 엘리베이터는 절대 타지 않아요.' },
          ] },
        ],
        closing: '우리 반 모두 확인됐어요. 정말 잘했어요!',
        endNote: '영화관·스터디카페처럼 사람이 많은 곳에서도 같은 원칙이에요.',
        onDone: () => { s.joined = true; s.manner = Math.min(100, s.manner + 8); this.upd(); SIM.flash('학급 인원 확인 완료!', 'good'); this.tryFinish(); },
      });
    }
  },

  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '낯선 곳에서도 길을 찾은 대피 달인' : n === 1 ? '고쳐서 해낸 대피 달인' : '끝까지 해낸 대피 도전자';
    const sum = [
      '과학관 입구에서 비상구 대피도를 확인해 현재 위치와 출구 A·B를 파악했어요',
      '막힌 출구 A를 무리하게 밀지 않고 담당 선생님께 알렸어요',
      '안내받은 다른 비상구 B로 뛰지 않고 차례로 이동했어요',
      '밖으로 나와 학급 인원 합류·담임 선생님 확인을 받았어요',
      n === 0 ? '실수 없이 한 번에 안전하게 대피했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars, title, heading: '대피 완료!', sum });
  },
};
window.L02_SIM_CTRL = window.L02_SIM_CTRL || {};
window.L02_SIM_CTRL.F04 = F04;
